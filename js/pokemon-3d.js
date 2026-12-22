/* ==========================================================================
   宝可梦数学大乱斗 · Real-Time Three.js 3D Pokémon Stage & Studio Thumbnails
   Loads authentic Draco/WebP .glb models offline via local vendor/three + vendor/draco
   ========================================================================== */

(function () {
  var hasThree = typeof THREE !== 'undefined' && typeof THREE.GLTFLoader === 'function';
  var dracoLoader = null;
  var gltfLoader = null;

  var bufferCache = {};     // dexId -> Promise<ArrayBuffer>
  var thumbnailCache = {};  // pokemon.id -> dataURL
  var isPreRendering = false;

  // Shared Lobby & Battle stage handles
  var lobby = null;
  var battleStage = null;

  function ensureLoaders() {
    if (!hasThree) return false;
    if (!gltfLoader) {
      gltfLoader = new THREE.GLTFLoader();
      if (typeof THREE.DRACOLoader === 'function') {
        dracoLoader = new THREE.DRACOLoader();
        dracoLoader.setDecoderPath('vendor/draco/');
        gltfLoader.setDRACOLoader(dracoLoader);
      }
    }
    return true;
  }

  function fetchGlbBuffer(pokemon) {
    var key = pokemon.dexId || pokemon.id;
    if (bufferCache[key]) return bufferCache[key];
    var p = fetch(pokemon.modelPath).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status + ' loading ' + pokemon.modelPath);
      return resp.arrayBuffer();
    });
    bufferCache[key] = p;
    return p;
  }

  function pickIdleClip(animations) {
    if (!animations || !animations.length) return null;
    var badRe = /dizzy|faint|dead|sleep|down|hurt|damage/i;
    var preferRes = [
      /battlewait0?1_loop/i,
      /defaultwait0?1_loop/i,
      /aidle/i,
      /idle.*loop/i,
      /wait.*loop/i,
      /idle/i,
      /wait/i,
      /stand/i
    ];
    for (var i = 0; i < preferRes.length; i++) {
      for (var j = 0; j < animations.length; j++) {
        var name = animations[j].name || '';
        if (badRe.test(name)) continue;
        if (preferRes[i].test(name)) return animations[j];
      }
    }
    // Fall back only if it isn't a dizzy/attack-only clip
    var first = animations[0];
    if (first && !badRe.test(first.name || '') && !/impactrueno|attack|fight|jump/i.test(first.name || '')) {
      return first;
    }
    return null;
  }

  function computeAccurateBounds(model) {
    model.updateMatrixWorld(true);
    var box = new THREE.Box3();
    var v = new THREE.Vector3();
    var hasVerts = false;
    model.traverse(function (obj) {
      if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes || !obj.geometry.attributes.position) return;
      if (obj.isSkinnedMesh && obj.skeleton) {
        obj.skeleton.update();
      }
      var pos = obj.geometry.attributes.position;
      var step = Math.max(1, Math.floor(pos.count / 900));
      for (var i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i);
        if (obj.isSkinnedMesh && typeof obj.boneTransform === 'function') {
          obj.boneTransform(i, v);
        }
        v.applyMatrix4(obj.matrixWorld);
        if (isFinite(v.x) && isFinite(v.y) && isFinite(v.z)) {
          box.expandByPoint(v);
          hasVerts = true;
        }
      }
    });
    return hasVerts ? box : new THREE.Box3().setFromObject(model);
  }

  function normalizeModel(gltf, pokemon) {
    var root = new THREE.Group();
    var model = gltf.scene;

    // Collect materials, disable broken frustum culling on SkinnedMeshes, preserve emissive
    var flashMats = [];
    model.traverse(function (obj) {
      if (obj.isMesh) {
        obj.frustumCulled = false;
        obj.castShadow = true;
        obj.receiveShadow = false;
        var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(function (mat) {
          if (!mat) return;
          if (/charizard|greninja|bulbasaur|eevee|mewtwo|pikachu/i.test(pokemon.id)) {
            mat.side = THREE.DoubleSide;
          }
          if (mat.map && typeof THREE.sRGBEncoding !== 'undefined') {
            mat.map.encoding = THREE.sRGBEncoding;
          }
          if (mat.emissive && flashMats.indexOf(mat) === -1) {
            mat.userData.__origEmissive = mat.emissive.clone();
            mat.userData.__origEmissiveIntensity = typeof mat.emissiveIntensity === 'number' ? mat.emissiveIntensity : 0;
            flashMats.push(mat);
          }
        });
      }
    });

    // Attach idle animation if available (BEFORE measuring posed vertex bounds)
    var mixer = null;
    var idleClip = pickIdleClip(gltf.animations);
    if (idleClip) {
      mixer = new THREE.AnimationMixer(model);
      var action = mixer.clipAction(idleClip);
      action.play();
      mixer.update(0.05);
    }

    // Apply per-model orientation fix BEFORE measuring posed vertex bounds
    var poseWrap = new THREE.Group();
    poseWrap.add(model);
    if (pokemon.pitchOffset) {
      poseWrap.rotation.x = pokemon.pitchOffset;
    }
    if (pokemon.yawOffset) {
      poseWrap.rotation.y = pokemon.yawOffset;
    }

    var box = computeAccurateBounds(poseWrap);
    var size = new THREE.Vector3();
    var center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    var safeH = Math.max(0.001, size.y);
    var safeMaxXZ = Math.max(0.001, size.x, size.z);
    var scaleH = 1.92 / safeH;
    var scaleXZ = 3.15 / safeMaxXZ;
    var finalScale = Math.min(scaleH, scaleXZ) * (pokemon.scaleBoost || 1.0);

    poseWrap.scale.setScalar(finalScale);
    poseWrap.position.set(
      -center.x * finalScale,
      -box.min.y * finalScale + (pokemon.isFloating ? 0.06 : 0),
      -center.z * finalScale
    );

    root.add(poseWrap);

    return {
      root: root,
      model: model,
      mixer: mixer,
      flashMats: flashMats,
      pokemon: pokemon,
      baseHeight: size.y * finalScale
    };
  }

  function loadModelInstance(pokemon) {
    if (!ensureLoaders()) return Promise.reject(new Error('Three.js not loaded'));
    return fetchGlbBuffer(pokemon).then(function (buf) {
      return new Promise(function (resolve, reject) {
        // Clone ArrayBuffer because parse can transfer/detach parts
        var copy = buf.slice(0);
        gltfLoader.parse(
          copy,
          '',
          function (gltf) {
            try {
              resolve(normalizeModel(gltf, pokemon));
            } catch (err) {
              reject(err);
            }
          },
          function (err) {
            reject(err);
          }
        );
      });
    });
  }

  /* ---------- Memphis 3D Studio Lighting & Striped Pedestals ---------- */
  function addStudioLighting(scene) {
    var hemi = new THREE.HemisphereLight(0xFFFDF5, 0xD8C7D6, 0.92);
    hemi.position.set(0, 10, 0);
    scene.add(hemi);

    var key = new THREE.DirectionalLight(0xFFFFFF, 0.95);
    key.position.set(4.5, 8.5, 6.5);
    scene.add(key);

    var rimCyan = new THREE.DirectionalLight(0x6DF4F5, 0.35);
    rimCyan.position.set(-6, 4, -4);
    scene.add(rimCyan);

    var rimPink = new THREE.DirectionalLight(0xFF9AC0, 0.32);
    rimPink.position.set(6, 3.5, -4);
    scene.add(rimPink);

    var frontFill = new THREE.DirectionalLight(0xFFF7E0, 0.22);
    frontFill.position.set(0, 2.2, 7.5);
    scene.add(frontFill);
  }

  function makeStripeTexture(c1, c2) {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    var g = c.getContext('2d');
    var stripes = 12;
    var w = c.width / stripes;
    for (var i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 === 0 ? c1 : c2;
      g.fillRect(i * w, 0, w + 1, c.height);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    if (typeof THREE.sRGBEncoding !== 'undefined') tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makePedestal(colorA, colorB, radius, height) {
    var group = new THREE.Group();
    var sideTex = makeStripeTexture(colorA, colorB);
    var sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.55, metalness: 0.05 });
    var topMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorB), roughness: 0.65 });
    var rimMat = new THREE.MeshBasicMaterial({ color: 0x1C1B29 });

    var cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.06, height, 36),
      [sideMat, topMat, rimMat]
    );
    cyl.position.y = -height * 0.5;
    group.add(cyl);

    // Chunky Memphis ink outline ring on top rim
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.055, 10, 44),
      rimMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    group.add(ring);

    // Soft contact shadow disc
    var shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.72, 28),
      new THREE.MeshBasicMaterial({ color: 0x1C1B29, transparent: true, opacity: 0.22, depthWrite: false })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.025;
    group.add(shadowDisc);

    return group;
  }

  function configureRenderer(renderer) {
    if (typeof THREE.sRGBEncoding !== 'undefined') {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
    }
  }

  function setEmissiveFlash(inst, flashColorHex, intensity) {
    if (!inst || !inst.flashMats) return;
    for (var i = 0; i < inst.flashMats.length; i++) {
      var m = inst.flashMats[i];
      if (!m.emissive) continue;
      if (intensity > 0) {
        m.emissive.setHex(flashColorHex);
        m.emissiveIntensity = intensity;
      } else if (m.userData.__origEmissive) {
        m.emissive.copy(m.userData.__origEmissive);
        m.emissiveIntensity = m.userData.__origEmissiveIntensity || 0;
      }
    }
  }

  /* ======================================================================
     1. OFF-SCREEN STUDIO THUMBNAIL RENDERER
     ====================================================================== */
  function preRenderThumbnails(roster, onEachReady) {
    if (!ensureLoaders() || isPreRendering || !Array.isArray(roster)) return Promise.resolve();
    isPreRendering = true;

    var size = 220;
    var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(size, size);
    configureRenderer(renderer);

    var scene = new THREE.Scene();
    addStudioLighting(scene);

    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 1.35, 5.25);
    camera.lookAt(0, 0.96, 0);

    var chain = Promise.resolve();
    roster.forEach(function (poke) {
      if (thumbnailCache[poke.id]) {
        if (onEachReady) onEachReady(poke.id, thumbnailCache[poke.id]);
        return;
      }
      chain = chain.then(function () {
        return loadModelInstance(poke).then(function (inst) {
          inst.root.rotation.y = 0.36;
          if (inst.mixer) inst.mixer.update(0.05);
          scene.add(inst.root);
          renderer.render(scene, camera);
          var dataUrl = renderer.domElement.toDataURL('image/png');
          thumbnailCache[poke.id] = dataUrl;
          scene.remove(inst.root);
          if (onEachReady) onEachReady(poke.id, dataUrl);
        }).catch(function (err) {
          console.warn('[Pokemon3D] Thumbnail fallback for ' + poke.id, err);
        });
      });
    });

    return chain.then(function () {
      renderer.dispose();
      isPreRendering = false;
    });
  }

  function getPortraitHtml(pokemon) {
    if (!pokemon) return '';
    var url = thumbnailCache[pokemon.id] || pokemon.thumbPath;
    if (url) {
      return '<img class="poke-3d-thumb" src="' + url + '" alt="' + pokemon.name + '" loading="lazy" draggable="false" />';
    }
    return pokemon.renderSvg();
  }

  /* ======================================================================
     2. INTERACTIVE LOBBY 3D VS SHOWCASE (with drag-to-rotate!)
     ====================================================================== */
  function mountLobby(containerEl) {
    if (!ensureLoaders() || !containerEl) return;
    if (lobby && lobby.container === containerEl) {
      resizeLobby();
      resumeLobby();
      return;
    }

    containerEl.innerHTML = '';
    var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    configureRenderer(renderer);
    renderer.domElement.className = 'lobby-3d-canvas';
    containerEl.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    addStudioLighting(scene);

    var camera = new THREE.PerspectiveCamera(32, 2, 0.1, 100);
    camera.position.set(0, 1.9, 8.2);
    camera.lookAt(0, 1.0, 0);

    var playerAnchor = new THREE.Group();
    playerAnchor.position.set(-1.68, 0, 0);
    playerAnchor.add(makePedestal('#00D2D3', '#8EF6F7', 1.05, 0.28));
    scene.add(playerAnchor);

    var enemyAnchor = new THREE.Group();
    enemyAnchor.position.set(1.68, 0, 0);
    enemyAnchor.add(makePedestal('#FF4D8D', '#FFA6C8', 1.05, 0.28));
    scene.add(enemyAnchor);

    lobby = {
      container: containerEl,
      renderer: renderer,
      scene: scene,
      camera: camera,
      playerAnchor: playerAnchor,
      enemyAnchor: enemyAnchor,
      playerInst: null,
      enemyInst: null,
      playerReqId: 0,
      enemyReqId: 0,
      playerYaw: 0.56,
      enemyYaw: -0.56,
      playerPop: 1,
      enemyPop: 1,
      draggingSide: null,
      lastX: 0,
      clock: new THREE.Clock(),
      paused: false,
      rafId: null
    };

    // Drag-to-rotate pointer events
    containerEl.addEventListener('pointerdown', function (e) {
      var rect = containerEl.getBoundingClientRect();
      var relX = e.clientX - rect.left;
      lobby.draggingSide = relX < rect.width * 0.5 ? 'player' : 'enemy';
      lobby.lastX = e.clientX;
      containerEl.setPointerCapture && containerEl.setPointerCapture(e.pointerId);
    });
    containerEl.addEventListener('pointermove', function (e) {
      if (!lobby || !lobby.draggingSide) return;
      var dx = e.clientX - lobby.lastX;
      lobby.lastX = e.clientX;
      if (lobby.draggingSide === 'player') {
        lobby.playerYaw += dx * 0.015;
      } else {
        lobby.enemyYaw += dx * 0.015;
      }
    });
    var endDrag = function () {
      if (lobby) lobby.draggingSide = null;
    };
    containerEl.addEventListener('pointerup', endDrag);
    containerEl.addEventListener('pointercancel', endDrag);

    window.addEventListener('resize', resizeLobby);
    resizeLobby();
    resumeLobby();
  }

  function resizeLobby() {
    if (!lobby || !lobby.container) return;
    var w = Math.max(200, lobby.container.clientWidth);
    var h = Math.max(140, lobby.container.clientHeight);
    lobby.renderer.setSize(w, h);
    lobby.camera.aspect = w / h;
    lobby.camera.updateProjectionMatrix();
  }

  var onLoadingChange = null;
  var pendingLoads = 0;

  function bumpLoading(delta) {
    pendingLoads = Math.max(0, pendingLoads + delta);
    if (typeof onLoadingChange === 'function') {
      onLoadingChange(pendingLoads > 0);
    }
  }

  function swapLobbySlot(side, pokemon) {
    if (!lobby || !pokemon) return;
    var reqKey = side === 'player' ? 'playerReqId' : 'enemyReqId';
    var instKey = side === 'player' ? 'playerInst' : 'enemyInst';
    var anchor = side === 'player' ? lobby.playerAnchor : lobby.enemyAnchor;
    var reqId = ++lobby[reqKey];

    bumpLoading(1);
    loadModelInstance(pokemon).then(function (inst) {
      bumpLoading(-1);
      if (!lobby || lobby[reqKey] !== reqId) return;
      if (lobby[instKey] && lobby[instKey].root.parent) {
        lobby[instKey].root.parent.remove(lobby[instKey].root);
      }
      lobby[instKey] = inst;
      anchor.add(inst.root);
      if (side === 'player') {
        lobby.playerPop = 0.01;
        lobby.playerYaw = 0.56;
      } else {
        lobby.enemyPop = 0.01;
        lobby.enemyYaw = -0.56;
      }
    }).catch(function (err) {
      bumpLoading(-1);
      console.warn('[Pokemon3D] Lobby model failed:', pokemon.id, err);
    });
  }

  function setLobbyFighters(playerPoke, enemyPoke) {
    if (!lobby) return;
    if (!lobby.playerInst || lobby.playerInst.pokemon.id !== playerPoke.id) {
      swapLobbySlot('player', playerPoke);
    }
    if (!lobby.enemyInst || lobby.enemyInst.pokemon.id !== enemyPoke.id) {
      swapLobbySlot('enemy', enemyPoke);
    }
  }

  function loopLobby() {
    if (!lobby || lobby.paused) {
      if (lobby) lobby.rafId = null;
      return;
    }
    var dt = Math.min(0.05, lobby.clock.getDelta());
    var t = lobby.clock.elapsedTime;

    if (lobby.playerInst) {
      lobby.playerPop += (1 - lobby.playerPop) * Math.min(1, dt * 11);
      var s1 = Math.max(0.01, lobby.playerPop);
      lobby.playerInst.root.scale.setScalar(s1);
      var sway1 = lobby.draggingSide === 'player' ? 0 : Math.sin(t * 1.4) * 0.1;
      lobby.playerInst.root.rotation.y = lobby.playerYaw + sway1;
      lobby.playerInst.root.position.y = lobby.playerInst.pokemon.isFloating ? Math.sin(t * 2.5) * 0.1 : Math.sin(t * 2.2) * 0.025;
      if (lobby.playerInst.mixer) lobby.playerInst.mixer.update(dt);
    }

    if (lobby.enemyInst) {
      lobby.enemyPop += (1 - lobby.enemyPop) * Math.min(1, dt * 11);
      var s2 = Math.max(0.01, lobby.enemyPop);
      lobby.enemyInst.root.scale.setScalar(s2);
      var sway2 = lobby.draggingSide === 'enemy' ? 0 : Math.sin(t * 1.3 + 1.2) * 0.1;
      lobby.enemyInst.root.rotation.y = lobby.enemyYaw + sway2;
      lobby.enemyInst.root.position.y = lobby.enemyInst.pokemon.isFloating ? Math.sin(t * 2.3 + 1.0) * 0.1 : Math.sin(t * 2.1 + 0.8) * 0.025;
      if (lobby.enemyInst.mixer) lobby.enemyInst.mixer.update(dt);
    }

    lobby.renderer.render(lobby.scene, lobby.camera);
    lobby.rafId = requestAnimationFrame(loopLobby);
  }

  function resumeLobby() {
    if (!lobby) return;
    lobby.paused = false;
    lobby.clock.getDelta();
    resizeLobby();
    if (lobby.rafId === null) {
      lobby.rafId = requestAnimationFrame(loopLobby);
    }
  }

  function pauseLobby() {
    if (!lobby) return;
    lobby.paused = true;
    if (lobby.rafId !== null) {
      cancelAnimationFrame(lobby.rafId);
      lobby.rafId = null;
    }
  }

  /* ======================================================================
     3. UNIFIED REAL-TIME 3D BATTLE ARENA
     ====================================================================== */
  function createSideState(baseX, baseYaw) {
    return {
      inst: null,
      anchor: null,
      baseX: baseX,
      baseYaw: baseYaw,
      reqId: 0,
      lungeTimer: 0,
      lungeDuration: 0.48,
      lungeTier: 'small',
      hurtActive: false,
      hurtPhase: 0,
      fainting: false,
      faintProg: 0,
      victory: false,
      victoryTime: 0
    };
  }

  function mountBattle(containerEl) {
    if (!ensureLoaders() || !containerEl) return;
    if (battleStage && battleStage.container === containerEl) {
      resizeBattle();
      resumeBattle();
      return;
    }

    containerEl.innerHTML = '';
    var renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    configureRenderer(renderer);
    renderer.domElement.className = 'battle-3d-canvas';
    containerEl.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    addStudioLighting(scene);

    var camera = new THREE.PerspectiveCamera(34, 3.2, 0.1, 100);
    camera.position.set(0, 2.55, 9.75);
    camera.lookAt(0, 1.48, 0);

    var pState = createSideState(-2.75, 0.78);
    pState.anchor = new THREE.Group();
    pState.anchor.position.set(pState.baseX, -0.35, 0.15);
    pState.anchor.add(makePedestal('#00D2D3', '#8EF6F7', 1.3, 0.34));
    scene.add(pState.anchor);

    // Golden rotating 3D energy aura ring under player when怒气=100%
    var auraRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.08, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xFFD43B, transparent: true, opacity: 0.92 })
    );
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = 0.08;
    auraRing.visible = false;
    pState.anchor.add(auraRing);

    var eState = createSideState(2.75, -0.78);
    eState.anchor = new THREE.Group();
    eState.anchor.position.set(eState.baseX, -0.35, 0.15);
    eState.anchor.add(makePedestal('#FF4D8D', '#FFA6C8', 1.3, 0.34));
    scene.add(eState.anchor);

    battleStage = {
      container: containerEl,
      renderer: renderer,
      scene: scene,
      camera: camera,
      player: pState,
      enemy: eState,
      auraRing: auraRing,
      camZoom: 0,
      camTargetX: 0,
      clock: new THREE.Clock(),
      paused: false,
      rafId: null
    };

    window.addEventListener('resize', resizeBattle);
    resizeBattle();
    resumeBattle();
  }

  function resizeBattle() {
    if (!battleStage || !battleStage.container) return;
    var w = Math.max(300, battleStage.container.clientWidth);
    var h = Math.max(180, battleStage.container.clientHeight);
    battleStage.renderer.setSize(w, h);
    battleStage.camera.aspect = w / h;
    battleStage.camera.updateProjectionMatrix();
  }

  function loadBattleSlot(side, pokemon) {
    if (!battleStage || !pokemon) return Promise.resolve();
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    var reqId = ++st.reqId;
    st.lungeTimer = 0;
    st.hurtActive = false;
    st.fainting = false;
    st.faintProg = 0;
    st.victory = false;
    st.victoryTime = 0;

    return loadModelInstance(pokemon).then(function (inst) {
      if (!battleStage || st.reqId !== reqId) return;
      if (st.inst && st.inst.root.parent) {
        st.inst.root.parent.remove(st.inst.root);
      }
      st.inst = inst;
      inst.root.rotation.y = st.baseYaw;
      st.anchor.add(inst.root);
    }).catch(function (err) {
      console.warn('[Pokemon3D] Battle model failed:', pokemon.id, err);
    });
  }

  function setBattleFighters(playerPoke, enemyPoke) {
    if (!battleStage) return;
    battleStage.camZoom = 0;
    battleStage.camTargetX = 0;
    loadBattleSlot('player', playerPoke);
    loadBattleSlot('enemy', enemyPoke);
  }

  function setBattleEnemy(enemyPoke) {
    if (!battleStage) return;
    loadBattleSlot('enemy', enemyPoke);
  }

  function playLunge(side, tier) {
    if (!battleStage) return;
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    st.lungeTier = tier || 'small';
    st.lungeDuration = tier === 'ultimate' ? 0.68 : (tier === 'medium' ? 0.5 : 0.42);
    st.lungeTimer = st.lungeDuration;

    if (tier === 'ultimate') {
      battleStage.camZoom = 1.0;
      battleStage.camTargetX = side === 'player' ? 0.85 : -0.85;
    }
  }

  function playHurt(side, active) {
    if (!battleStage) return;
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    st.hurtActive = !!active;
    if (!active && st.inst) {
      setEmissiveFlash(st.inst, 0x000000, 0);
    }
  }

  function playFaint(side) {
    if (!battleStage) return;
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    st.hurtActive = false;
    st.fainting = true;
    st.faintProg = 0;
    if (st.inst) setEmissiveFlash(st.inst, 0x000000, 0);
  }

  function playVictory(side) {
    if (!battleStage) return;
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    st.victory = true;
    st.victoryTime = 0;
  }

  function setPlayerAura(enabled) {
    if (!battleStage || !battleStage.auraRing) return;
    battleStage.auraRing.visible = !!enabled;
  }

  function updateBattleSide(st, isPlayer, dt, t) {
    if (!st.inst) return;
    var root = st.inst.root;
    var dir = isPlayer ? 1 : -1;

    if (st.inst.mixer && !st.fainting) {
      st.inst.mixer.update(dt);
    }

    var ox = 0;
    var oy = st.inst.pokemon.isFloating ? Math.sin(t * 2.8 + (isPlayer ? 0 : 1.5)) * 0.14 : Math.sin(t * 2.4 + (isPlayer ? 0 : 1.1)) * 0.03;
    var oz = 0;
    var rx = 0;
    var ry = st.baseYaw;
    var rz = 0;

    if (st.lungeTimer > 0) {
      st.lungeTimer = Math.max(0, st.lungeTimer - dt);
      var p = 1 - st.lungeTimer / st.lungeDuration;
      var dist = st.lungeTier === 'ultimate' ? 2.8 : (st.lungeTier === 'medium' ? 2.0 : 1.35);
      var forward = Math.sin(p * Math.PI);
      ox += dir * dist * forward;
      oy += Math.sin(p * Math.PI) * (st.lungeTier === 'ultimate' ? 0.65 : 0.35);
      if (st.lungeTier === 'ultimate') {
        ry += dir * p * Math.PI * 2;
      }
      rx = forward * 0.12;
    }

    if (st.hurtActive) {
      st.hurtPhase += dt * 42;
      ox += -dir * 0.28 + Math.sin(st.hurtPhase) * 0.18;
      oy += Math.abs(Math.cos(st.hurtPhase * 0.8)) * 0.12;
      rz = Math.sin(st.hurtPhase) * 0.14;
      var flashOn = Math.sin(st.hurtPhase * 0.9) > -0.15;
      setEmissiveFlash(st.inst, 0xFF5C8A, flashOn ? 0.85 : 0.25);
    }

    if (st.fainting) {
      st.faintProg = Math.min(1, st.faintProg + dt * 1.9);
      var fp = st.faintProg;
      oy = Math.sin(fp * Math.PI) * 0.35 - fp * 0.45;
      rz = dir * fp * 1.45;
      rx = -fp * 0.25;
      ox -= dir * fp * 0.35;
    }

    if (st.victory) {
      st.victoryTime += dt;
      oy += Math.abs(Math.sin(st.victoryTime * 5.2)) * 0.42;
      ry = st.baseYaw + Math.sin(st.victoryTime * 3.0) * 0.42;
    }

    root.position.set(ox, oy, oz);
    root.rotation.set(rx, ry, rz);
  }

  function loopBattle() {
    if (!battleStage || battleStage.paused) {
      if (battleStage) battleStage.rafId = null;
      return;
    }
    var dt = Math.min(0.05, battleStage.clock.getDelta());
    var t = battleStage.clock.elapsedTime;

    updateBattleSide(battleStage.player, true, dt, t);
    updateBattleSide(battleStage.enemy, false, dt, t);

    if (battleStage.auraRing && battleStage.auraRing.visible) {
      battleStage.auraRing.rotation.z = t * 2.2;
      var pulse = 1 + Math.sin(t * 7) * 0.08;
      battleStage.auraRing.scale.set(pulse, pulse, 1);
    }

    // Smooth camera return / ultimate zoom
    battleStage.camZoom = Math.max(0, battleStage.camZoom - dt * 1.05);
    battleStage.camTargetX += (0 - battleStage.camTargetX) * Math.min(1, dt * 3.2);
    var targetZ = 9.75 - battleStage.camZoom * 2.1;
    var targetY = 2.55 - battleStage.camZoom * 0.3;
    battleStage.camera.position.x += (battleStage.camTargetX - battleStage.camera.position.x) * Math.min(1, dt * 5);
    battleStage.camera.position.y += (targetY - battleStage.camera.position.y) * Math.min(1, dt * 5);
    battleStage.camera.position.z += (targetZ - battleStage.camera.position.z) * Math.min(1, dt * 5);
    battleStage.camera.lookAt(battleStage.camTargetX * 0.5, 1.48, 0);

    battleStage.renderer.render(battleStage.scene, battleStage.camera);
    battleStage.rafId = requestAnimationFrame(loopBattle);
  }

  function resumeBattle() {
    if (!battleStage) return;
    battleStage.paused = false;
    battleStage.clock.getDelta();
    resizeBattle();
    if (battleStage.rafId === null) {
      battleStage.rafId = requestAnimationFrame(loopBattle);
    }
  }

  function pauseBattle() {
    if (!battleStage) return;
    battleStage.paused = true;
    if (battleStage.rafId !== null) {
      cancelAnimationFrame(battleStage.rafId);
      battleStage.rafId = null;
    }
  }

  function getScreenAnchor(side) {
    if (!battleStage || !battleStage.container) return null;
    var st = side === 'player' ? battleStage.player : battleStage.enemy;
    var rect = battleStage.container.getBoundingClientRect();
    var worldPos = new THREE.Vector3(st.baseX, 0.72, 0.15);
    if (st.inst) {
      worldPos.x += st.inst.root.position.x;
      worldPos.y = -0.35 + Math.max(0.65, (st.inst.baseHeight || 1.9) * 0.52) + st.inst.root.position.y;
    }
    worldPos.project(battleStage.camera);
    return {
      x: rect.left + (worldPos.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-worldPos.y * 0.5 + 0.5) * rect.height
    };
  }

  window.Pokemon3D = {
    isAvailable: function () { return hasThree; },
    setLoadingListener: function (fn) { onLoadingChange = fn; },
    preRenderThumbnails: preRenderThumbnails,
    getPortraitHtml: getPortraitHtml,
    hasThumbnail: function (id) { return !!thumbnailCache[id]; },
    loadModelInstance: loadModelInstance,
    mountLobby: mountLobby,
    setLobbyFighters: setLobbyFighters,
    pauseLobby: pauseLobby,
    resumeLobby: resumeLobby,
    mountBattle: mountBattle,
    setBattleFighters: setBattleFighters,
    setBattleEnemy: setBattleEnemy,
    playLunge: playLunge,
    playHurt: playHurt,
    playFaint: playFaint,
    playVictory: playVictory,
    setPlayerAura: setPlayerAura,
    pauseBattle: pauseBattle,
    resumeBattle: resumeBattle,
    getScreenAnchor: getScreenAnchor
  };
})();
