/* ==========================================================================
   宝可梦数学大乱斗 · 50 Iconic Pokémon Roster & 12 Elemental Types
   Pre-baked 3D PNG thumbnails in assets/thumbs/{dexId}.png + on-demand .glb
   ========================================================================== */

(function () {
  var INK = '#1C1B29';

  var POKEMON_TYPES = [
    { id: 'all',      label: '全部', icon: '🌟', color: '#FFD43B' },
    { id: 'electric', label: '电',   icon: '⚡', color: '#FFD43B' },
    { id: 'fire',     label: '火',   icon: '🔥', color: '#FF7A00' },
    { id: 'water',    label: '水',   icon: '💧', color: '#00D2D3' },
    { id: 'grass',    label: '草',   icon: '🌿', color: '#2EE59D' },
    { id: 'ice',      label: '冰',   icon: '❄️', color: '#74C0FC' },
    { id: 'dragon',   label: '龙',   icon: '🐉', color: '#4DABF7' },
    { id: 'fighting', label: '格斗', icon: '🥊', color: '#FF595E' },
    { id: 'psychic',  label: '超能', icon: '🔮', color: '#9B5DE5' },
    { id: 'ghost',    label: '幽灵', icon: '👻', color: '#7E4FD4' },
    { id: 'dark',     label: '恶',   icon: '🌙', color: '#495057' },
    { id: 'fairy',    label: '妖精', icon: '🌸', color: '#FF9EC2' },
    { id: 'normal',   label: '一般', icon: '⭐', color: '#E9C46A' }
  ];

  // Friendly no-nerf type advantage (+15% bonus only, never penalizes damage)
  var TYPE_ADVANTAGE_MAP = {
    water:    ['fire'],
    fire:     ['grass', 'ice'],
    grass:    ['water'],
    electric: ['water'],
    ice:      ['dragon', 'grass'],
    dragon:   ['dragon'],
    fighting: ['normal', 'ice', 'dark'],
    psychic:  ['fighting', 'ghost'],
    ghost:    ['psychic', 'ghost'],
    dark:     ['psychic', 'ghost'],
    fairy:    ['dragon', 'fighting', 'dark']
  };

  function hasTypeAdvantage(attackerType, defenderType) {
    var list = TYPE_ADVANTAGE_MAP[attackerType];
    return Array.isArray(list) && list.indexOf(defenderType) >= 0;
  }

  function makeBadgeSvg(label, color) {
    return function () {
      return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="60" cy="60" r="46" fill="' + (color || '#FFD43B') + '" stroke="' + INK + '" stroke-width="6"/>' +
        '<path d="M14 60 H106" stroke="' + INK + '" stroke-width="6"/>' +
        '<circle cx="60" cy="60" r="14" fill="#FFFFFF" stroke="' + INK + '" stroke-width="5"/>' +
        '<text x="60" y="96" text-anchor="middle" font-size="14" font-weight="900" fill="' + INK + '">' + label + '</text>' +
      '</svg>';
    };
  }

  function makePoke(cfg) {
    var typeObj = POKEMON_TYPES.find(function (t) { return t.id === cfg.type; }) || POKEMON_TYPES[12];
    var dex = cfg.dexId;
    var name = cfg.name;
    var ultShort = cfg.moves.ultimate.split('·')[0];
    return {
      id: cfg.id,
      dexId: dex,
      modelPath: 'assets/models/' + dex + '.glb',
      thumbPath: 'assets/thumbs/' + dex + '.png',
      scaleBoost: cfg.scaleBoost !== undefined ? cfg.scaleBoost : 1.0,
      pitchOffset: cfg.pitchOffset || 0,
      yawOffset: cfg.yawOffset || 0,
      isFloating: !!cfg.isFloating,
      name: name,
      enName: cfg.enName,
      type: cfg.type,
      typeLabel: typeObj.label,
      color: cfg.color || typeObj.color,
      accentColor: cfg.accentColor || '#FFD43B',
      cryPitch: cfg.cryPitch || 380,
      hpBase: cfg.hpBase || 175,
      tagline: cfg.tagline || (typeObj.label + '系伙伴'),
      moves: cfg.moves,
      quips: cfg.quips || {
        intro: name + '报到！算题对战开始！',
        ult: '接招吧！' + ultShort + '！',
        hurtBig: '哇啊啊！这招太猛啦！',
        lowHp: '坚持到底，下一题反击！',
        taunt: '嘿嘿，再快一点点哦！',
        win: '耶！' + name + '大获全胜！'
      },
      renderSvg: makeBadgeSvg(name.slice(0, 3), cfg.color || typeObj.color)
    };
  }

  var POKEMON_ROSTER = [
    // ==================== Original 10 Classics ====================
    makePoke({
      id: 'pikachu', dexId: 25, enName: 'Pikachu', name: '皮卡丘', type: 'electric',
      color: '#FFD43B', accentColor: '#FF4D8D', cryPitch: 520, hpBase: 170,
      pitchOffset: -Math.PI / 2, scaleBoost: 1.0, isFloating: false, tagline: '闪电小黄鼠',
      moves: { small: '电击', medium: '铁尾突袭', ultimate: '十万伏特·狂暴雷暴' },
      quips: {
        intro: '皮卡皮卡！我算术超快的！', ult: '接招吧！十万伏特满格！',
        hurtBig: '皮卡！好麻好痛啊！', lowHp: '快给我来一道闪电题！',
        taunt: '嘿嘿，慢了一步哦！', win: '皮卡皮卡~ 胜利属于闪电！'
      }
    }),
    makePoke({
      id: 'charizard', dexId: 6, enName: 'Charizard', name: '喷火龙', type: 'fire',
      color: '#FF7A00', accentColor: '#FFD43B', cryPitch: 290, hpBase: 185,
      scaleBoost: 1.15, isFloating: true, tagline: '烈焰霸王龙',
      moves: { small: '火花', medium: '喷射火焰', ultimate: '炼狱爆炎·大字火' },
      quips: {
        intro: '吼！准备被火焰算题烤焦吧！', ult: '燃烧吧！超级大字爆炎！',
        hurtBig: '呜哇！我的尾巴火苗差点灭了！', lowHp: '别小看炎龙的斗志！',
        taunt: '哈哈哈，算得太慢啦！', win: '吼——！烈焰数学之王！'
      }
    }),
    makePoke({
      id: 'squirtle', dexId: 7, enName: 'Squirtle', name: '杰尼龟', type: 'water',
      color: '#00D2D3', accentColor: '#3B5BFF', cryPitch: 430, hpBase: 175,
      scaleBoost: 0.96, isFloating: false, tagline: '浪花小旋风',
      moves: { small: '水枪', medium: '泡沫光线', ultimate: '高压水炮·海啸连弹' },
      quips: {
        intro: '杰尼杰尼！冲浪算题开始！', ult: '超大高压水炮！轰飞你！',
        hurtBig: '哇啊啊！龟壳都在震！', lowHp: '缩壳...才怪！继续冲！',
        taunt: '哗啦啦~ 你反应慢半拍！', win: '杰尼杰尼！墨镜戴好庆祝！'
      }
    }),
    makePoke({
      id: 'bulbasaur', dexId: 1, enName: 'Bulbasaur', name: '妙蛙种子', type: 'grass',
      color: '#2EE59D', accentColor: '#FFD43B', cryPitch: 360, hpBase: 180,
      scaleBoost: 0.98, isFloating: false, tagline: '阳光草系宝',
      moves: { small: '藤鞭', medium: '飞叶快刀', ultimate: '阳光烈焰·满格炮' },
      quips: {
        intro: '种子种子！阳光能量充能中~', ult: '阳光烈焰！一发入魂！',
        hurtBig: '呜…我的小花苞好晕！', lowHp: '吸收阳光，坚持到底！',
        taunt: '飞叶快刀可不会等人哦！', win: '耶！种子发芽开大花啦！'
      }
    }),
    makePoke({
      id: 'eevee', dexId: 133, enName: 'Eevee', name: '伊布', type: 'normal',
      color: '#D89A58', accentColor: '#FF4D8D', cryPitch: 490, hpBase: 170,
      scaleBoost: 0.98, isFloating: false, tagline: '彩虹百变星',
      moves: { small: '电光一闪', medium: '高速星星', ultimate: '九彩升华·齐聚顶峰' },
      quips: {
        intro: '布伊！今天也要闪闪发光！', ult: '九彩光芒！全速爆发！',
        hurtBig: '布伊伊！耳朵都要折啦！', lowHp: '还有无限进化的可能！',
        taunt: '嘻嘻，我跳得可快啦！', win: '布伊~ 今天是最棒的伙伴！'
      }
    }),
    makePoke({
      id: 'jigglypuff', dexId: 39, enName: 'Jigglypuff', name: '胖丁', type: 'fairy',
      color: '#FF9EC2', accentColor: '#3B5BFF', cryPitch: 590, hpBase: 165,
      scaleBoost: 0.92, isFloating: false, tagline: '歌姬萌团子',
      moves: { small: '拍击', medium: '魔法闪耀', ultimate: '星光歌唱·催眠风暴' },
      quips: {
        intro: '啦啦啦~ 听我唱完算对题！', ult: '高音爆破！全员涂花脸！',
        hurtBig: '哼！再打我就要鼓成大气球！', lowHp: '胖丁才不认输呢！',
        taunt: '嘿嘿，打瞌睡了嘛？', win: '胖丁~ 给你脸上画个小星星！'
      }
    }),
    makePoke({
      id: 'gengar', dexId: 94, enName: 'Gengar', name: '耿鬼', type: 'ghost',
      color: '#7E4FD4', accentColor: '#FF4D8D', cryPitch: 250, hpBase: 175,
      scaleBoost: 1.02, isFloating: true, tagline: '淘气影魔王',
      moves: { small: '舌舔', medium: '暗影球', ultimate: '暗夜狂笑·无限幻影' },
      quips: {
        intro: '嘻嘻嘻！准备好吓一跳了吗？', ult: '暗影球连发！无处可躲！',
        hurtBig: '哇哈哈哈…不对，真的好痛！', lowHp: '影子才不会轻易消失！',
        taunt: '嘻嘻，算慢了可会被吓到哦！', win: '嘎嘎嘎！恶作剧大成功！'
      }
    }),
    makePoke({
      id: 'snorlax', dexId: 143, enName: 'Snorlax', name: '卡比兽', type: 'normal',
      color: '#2A7B88', accentColor: '#FFD43B', cryPitch: 195, hpBase: 195,
      scaleBoost: 1.12, isFloating: false, tagline: '大胃王胖墩',
      moves: { small: '头槌', medium: '泰山压顶', ultimate: '终极睡神·地震翻身' },
      quips: {
        intro: '呼噜…答对题就能加餐吗？', ult: '翻个大身！大地都要抖三抖！',
        hurtBig: '呜哇！吵醒我午睡啦！', lowHp: '饿了…算快点赢了吃苹果！',
        taunt: '呼噜~ 慢慢来我不急~', win: '耶！可以继续睡大觉吃大餐啦！'
      }
    }),
    makePoke({
      id: 'mewtwo', dexId: 150, enName: 'Mewtwo', name: '超梦', type: 'psychic',
      color: '#9B5DE5', accentColor: '#00D2D3', cryPitch: 230, hpBase: 185,
      scaleBoost: 1.12, isFloating: true, tagline: '超能传说王',
      moves: { small: '念力', medium: '精神强念', ultimate: '精神击破·星河裂变' },
      quips: {
        intro: '用你的大脑，释放最强念力！', ult: '精神击破！超越光速！',
        hurtBig: '竟能突破我的念力护盾…！', lowHp: '专注心神，逆转就在这一题！',
        taunt: '思考的速度，还可以更快。', win: '你的头脑，已达传说级！'
      }
    }),
    makePoke({
      id: 'greninja', dexId: 658, enName: 'Greninja', name: '甲贺忍蛙', type: 'water',
      color: '#2A4DB7', accentColor: '#00D2D3', cryPitch: 325, hpBase: 175,
      scaleBoost: 1.06, isFloating: false, tagline: '水之忍者侠',
      moves: { small: '水里斩', medium: '燕返连击', ultimate: '黄金手里剑·疾风连斩' },
      quips: {
        intro: '忍法！极速心算之术！', ult: '巨大飞水手里剑！去吧！',
        hurtBig: '可恶…被看穿破绽了吗！', lowHp: '真正的忍者永不放弃！',
        taunt: '太慢了，我已经闪到身后！', win: '任务完成！帅气收刀！'
      }
    }),

    // ==================== 40 New Fan-Favorite 3D Pokémon ====================
    makePoke({
      id: 'venusaur', dexId: 3, enName: 'Venusaur', name: '妙蛙花', type: 'grass',
      color: '#20C997', cryPitch: 245, hpBase: 192, scaleBoost: 1.08,
      moves: { small: '飞叶风暴', medium: '疯狂植物', ultimate: '阳光巨花·大地轰鸣' }
    }),
    makePoke({
      id: 'charmander', dexId: 4, enName: 'Charmander', name: '小火龙', type: 'fire',
      color: '#FF8C42', cryPitch: 470, hpBase: 168, scaleBoost: 0.96,
      moves: { small: '火苗爪', medium: '喷射烈焰', ultimate: '小龙爆炎·火焰漩涡' }
    }),
    makePoke({
      id: 'blastoise', dexId: 9, enName: 'Blastoise', name: '水箭龟', type: 'water',
      color: '#339AF0', cryPitch: 225, hpBase: 192, scaleBoost: 1.08,
      moves: { small: '水压弹', medium: '加农水炮', ultimate: '双管重炮·怒涛海啸' }
    }),
    makePoke({
      id: 'raichu', dexId: 26, enName: 'Raichu', name: '雷丘', type: 'electric',
      color: '#FFA94D', cryPitch: 410, hpBase: 178, scaleBoost: 1.22,
      moves: { small: '伏特攻击', medium: '雷电拳', ultimate: '万钧雷霆·电磁狂飙' }
    }),
    makePoke({
      id: 'pichu', dexId: 172, enName: 'Pichu', name: '皮丘', type: 'electric',
      color: '#FFE066', cryPitch: 620, hpBase: 165, scaleBoost: 0.9,
      moves: { small: '小火花', medium: '电磁波', ultimate: '元气雷球·霹雳闪光' }
    }),
    makePoke({
      id: 'meowth', dexId: 52, enName: 'Meowth', name: '喵喵', type: 'normal',
      color: '#F3D5A5', cryPitch: 460, hpBase: 168, scaleBoost: 0.96,
      moves: { small: '乱抓', medium: '聚宝功', ultimate: '黄金金币·发财流星雨' }
    }),
    makePoke({
      id: 'psyduck', dexId: 54, enName: 'Psyduck', name: '可达鸭', type: 'water',
      color: '#FFD43B', cryPitch: 400, hpBase: 172, scaleBoost: 0.96,
      moves: { small: '水枪乱喷', medium: '念力头痛', ultimate: '鸭鸭觉醒·水波大爆发' },
      quips: {
        intro: '嘎…脑袋好晕，但算题没问题！', ult: '头痛爆表！超级水波来啦！',
        hurtBig: '嘎哇哇！更晕啦！', lowHp: '抱住脑袋…快觉醒了！',
        taunt: '嘎？你算得比我还迷糊吗？', win: '嘎~ 咦，我赢了吗？'
      }
    }),
    makePoke({
      id: 'arcanine', dexId: 59, enName: 'Arcanine', name: '风速狗', type: 'fire',
      color: '#FF6B35', cryPitch: 280, hpBase: 186, scaleBoost: 1.06,
      moves: { small: '火焰牙', medium: '闪焰冲锋', ultimate: '疾风圣火·爆炎奔袭' }
    }),
    makePoke({
      id: 'machamp', dexId: 68, enName: 'Machamp', name: '怪力', type: 'fighting',
      color: '#748CAB', cryPitch: 215, hpBase: 192, scaleBoost: 1.06,
      moves: { small: '空手劈', medium: '爆裂拳', ultimate: '四臂连拳·超能冲击' }
    }),
    makePoke({
      id: 'gyarados', dexId: 130, enName: 'Gyarados', name: '暴鲤龙', type: 'water',
      color: '#1C7ED6', cryPitch: 190, hpBase: 194, scaleBoost: 1.15, isFloating: true,
      moves: { small: '水流尾', medium: '破坏光线', ultimate: '怒海暴龙·灭世巨浪' }
    }),
    makePoke({
      id: 'lapras', dexId: 131, enName: 'Lapras', name: '拉普拉斯', type: 'ice',
      color: '#4DABF7', cryPitch: 300, hpBase: 194, scaleBoost: 1.08,
      moves: { small: '冰砾', medium: '冷冻光束', ultimate: '极光冰歌·绝对零度' }
    }),
    makePoke({
      id: 'ditto', dexId: 132, enName: 'Ditto', name: '百变怪', type: 'normal',
      color: '#DA77F2', cryPitch: 510, hpBase: 168, scaleBoost: 0.9,
      moves: { small: '弹跳', medium: '百变撞击', ultimate: '果冻彩虹·终极变形' }
    }),
    // Eeveelution Squad!
    makePoke({
      id: 'vaporeon', dexId: 134, enName: 'Vaporeon', name: '水伊布', type: 'water',
      color: '#22B8CF', cryPitch: 420, hpBase: 184, scaleBoost: 1.0,
      moves: { small: '酸液水枪', medium: '水之波动', ultimate: '碧海漩涡·水幕天华' }
    }),
    makePoke({
      id: 'jolteon', dexId: 135, enName: 'Jolteon', name: '雷伊布', type: 'electric',
      color: '#FCC419', cryPitch: 480, hpBase: 175, scaleBoost: 1.0,
      moves: { small: '电针', medium: '十万伏特', ultimate: '极速雷霆·闪电飞箭' }
    }),
    makePoke({
      id: 'flareon', dexId: 136, enName: 'Flareon', name: '火伊布', type: 'fire',
      color: '#F76707', cryPitch: 400, hpBase: 180, scaleBoost: 1.0,
      moves: { small: '火焰轮', medium: '热风', ultimate: '红莲爆焰·毛绒烈火' }
    }),
    makePoke({
      id: 'espeon', dexId: 196, enName: 'Espeon', name: '太阳伊布', type: 'psychic',
      color: '#CC5DE8', cryPitch: 470, hpBase: 176, scaleBoost: 1.0,
      moves: { small: '晨光', medium: '精神强念', ultimate: '耀阳念波·预知未来' }
    }),
    makePoke({
      id: 'umbreon', dexId: 197, enName: 'Umbreon', name: '月亮伊布', type: 'dark',
      color: '#343A40', cryPitch: 295, hpBase: 188, scaleBoost: 1.0,
      moves: { small: '暗袭要害', medium: '恶之波动', ultimate: '月影裁决·暗夜新月' }
    }),
    makePoke({
      id: 'leafeon', dexId: 470, enName: 'Leafeon', name: '叶伊布', type: 'grass',
      color: '#51CF66', cryPitch: 430, hpBase: 178, scaleBoost: 1.0,
      moves: { small: '叶刃', medium: '能量球', ultimate: '翠林剑舞·落叶风暴' }
    }),
    makePoke({
      id: 'glaceon', dexId: 471, enName: 'Glaceon', name: '冰伊布', type: 'ice',
      color: '#74C0FC', cryPitch: 460, hpBase: 178, scaleBoost: 1.32,
      moves: { small: '细雪', medium: '冰冻之风', ultimate: '水晶暴雪·冰星骤降' }
    }),
    makePoke({
      id: 'sylveon', dexId: 700, enName: 'Sylveon', name: '仙子伊布', type: 'fairy',
      color: '#FFA8C5', cryPitch: 550, hpBase: 182, scaleBoost: 1.04,
      moves: { small: '魅惑之声', medium: '月亮之力', ultimate: '缎带星光·梦幻圆舞' }
    }),
    // Legendary Birds & Mew
    makePoke({
      id: 'articuno', dexId: 144, enName: 'Articuno', name: '急冻鸟', type: 'ice',
      color: '#66D9E8', cryPitch: 390, hpBase: 186, scaleBoost: 1.15, isFloating: true,
      moves: { small: '冰翼拍', medium: '暴风雪', ultimate: '凛冬圣翼·万丈冰川' }
    }),
    makePoke({
      id: 'zapdos', dexId: 145, enName: 'Zapdos', name: '闪电鸟', type: 'electric',
      color: '#FFD43B', cryPitch: 360, hpBase: 186, scaleBoost: 1.15, isFloating: true,
      moves: { small: '啄击闪电', medium: '打雷', ultimate: '雷神降临·千道天雷' }
    }),
    makePoke({
      id: 'moltres', dexId: 146, enName: 'Moltres', name: '火焰鸟', type: 'fire',
      color: '#FF5722', cryPitch: 350, hpBase: 186, scaleBoost: 1.15, isFloating: true,
      moves: { small: '火焰羽', medium: '燃烧殆尽', ultimate: '不死凤炎·炽天火海' }
    }),
    makePoke({
      id: 'mew', dexId: 151, enName: 'Mew', name: '梦幻', type: 'psychic',
      color: '#FCC2D7', cryPitch: 640, hpBase: 180, scaleBoost: 1.28, isFloating: true,
      moves: { small: '星光拍', medium: '精神波动', ultimate: '始源星云·梦幻超新星' }
    }),
    makePoke({
      id: 'togepi', dexId: 175, enName: 'Togepi', name: '波克比', type: 'fairy',
      color: '#FFE3EC', cryPitch: 610, hpBase: 165, scaleBoost: 0.9,
      moves: { small: '摇手指', medium: '天使之吻', ultimate: '幸运星雨·魔法蛋爆' }
    }),
    makePoke({
      id: 'tyranitar', dexId: 248, enName: 'Tyranitar', name: '班基拉斯', type: 'dark',
      color: '#69DB7C', cryPitch: 185, hpBase: 196, scaleBoost: 1.08,
      moves: { small: '咬碎', medium: '尖石攻击', ultimate: '沙暴魔君·崩山裂地' }
    }),
    makePoke({
      id: 'hooh', dexId: 250, enName: 'Ho-Oh', name: '凤王', type: 'fire',
      color: '#FF6B6B', cryPitch: 310, hpBase: 195, scaleBoost: 1.32, isFloating: true,
      moves: { small: '圣之火种', medium: '神圣之火', ultimate: '虹羽焚天·七彩烈焰' }
    }),
    makePoke({
      id: 'blaziken', dexId: 257, enName: 'Blaziken', name: '火焰鸡', type: 'fighting',
      color: '#E8590C', cryPitch: 300, hpBase: 182, scaleBoost: 1.06,
      moves: { small: '火焰踢', medium: '上天拳', ultimate: '苍炎飞踢·炽烈连击' }
    }),
    makePoke({
      id: 'gardevoir', dexId: 282, enName: 'Gardevoir', name: '沙奈朵', type: 'psychic',
      color: '#63E6BE', cryPitch: 450, hpBase: 178, scaleBoost: 1.24,
      moves: { small: '念力波', medium: '月亮之力', ultimate: '星辰黑洞·心灵共振' }
    }),
    makePoke({
      id: 'salamence', dexId: 373, enName: 'Salamence', name: '暴飞龙', type: 'dragon',
      color: '#3B5BFF', cryPitch: 220, hpBase: 192, scaleBoost: 1.16, isFloating: true,
      moves: { small: '龙息', medium: '龙爪', ultimate: '苍穹龙陨·逆鳞俯冲' }
    }),
    makePoke({
      id: 'metagross', dexId: 376, enName: 'Metagross', name: '巨金怪', type: 'psychic',
      color: '#5C7CFA', cryPitch: 195, hpBase: 195, scaleBoost: 1.08, isFloating: true,
      moves: { small: '意念头槌', medium: '彗星拳', ultimate: '超算星爆·彗星坠落' }
    }),
    makePoke({
      id: 'kyogre', dexId: 382, enName: 'Kyogre', name: '盖欧卡', type: 'water',
      color: '#1971C2', cryPitch: 180, hpBase: 198, scaleBoost: 1.4, isFloating: true,
      moves: { small: '急冻浪', medium: '根源波动', ultimate: '创世狂澜·万洋巨啸' }
    }),
    makePoke({
      id: 'rayquaza', dexId: 384, enName: 'Rayquaza', name: '烈空坐', type: 'dragon',
      color: '#2B8A3E', cryPitch: 205, hpBase: 198, scaleBoost: 1.32, isFloating: true,
      moves: { small: '龙之波动', medium: '画龙点睛', ultimate: '画龙点睛·苍穹陨星' }
    }),
    makePoke({
      id: 'garchomp', dexId: 445, enName: 'Garchomp', name: '烈咬陆鲨', type: 'dragon',
      color: '#364FC7', cryPitch: 230, hpBase: 190, scaleBoost: 1.08,
      moves: { small: '劈开', medium: '地震龙爪', ultimate: '流星群·极速音爆' }
    }),
    makePoke({
      id: 'lucario', dexId: 448, enName: 'Lucario', name: '路卡利欧', type: 'fighting',
      color: '#228BE6', cryPitch: 315, hpBase: 184, scaleBoost: 1.18,
      moves: { small: '发劲', medium: '波导弹', ultimate: '极光波导·疾风连环拳' }
    }),
    makePoke({
      id: 'darkrai', dexId: 491, enName: 'Darkrai', name: '达克莱伊', type: 'dark',
      color: '#212529', cryPitch: 200, hpBase: 188, scaleBoost: 1.1, isFloating: true,
      moves: { small: '暗影爪', medium: '暗黑洞', ultimate: '永夜噩梦·深渊新月' }
    }),
    makePoke({
      id: 'arceus', dexId: 493, enName: 'Arceus', name: '阿尔宙斯', type: 'normal',
      color: '#FFD43B', cryPitch: 265, hpBase: 200, scaleBoost: 1.16,
      moves: { small: '神速', medium: '破坏光', ultimate: '制裁光砾·创世九彩' }
    }),
    makePoke({
      id: 'mimikyu', dexId: 778, enName: 'Mimikyu', name: '谜拟Q', type: 'ghost',
      color: '#E9C46A', cryPitch: 440, hpBase: 174, scaleBoost: 0.96,
      moves: { small: '暗影偷袭', medium: '嬉闹', ultimate: '亲密无间·幻影扑杀' }
    }),
    makePoke({
      id: 'zacian', dexId: 888, enName: 'Zacian', name: '苍响', type: 'fairy',
      color: '#3BC9DB', cryPitch: 320, hpBase: 196, scaleBoost: 1.12,
      moves: { small: '圣剑', medium: '月亮之力', ultimate: '巨兽斩·苍蓝星光' }
    }),
    makePoke({
      id: 'sprigatito', dexId: 906, enName: 'Sprigatito', name: '新叶喵', type: 'grass',
      color: '#69DB7C', cryPitch: 530, hpBase: 168, scaleBoost: 0.96,
      moves: { small: '树叶', medium: '魔法叶', ultimate: '喵喵花瓣·春风风暴' }
    })
  ];

  function getPokemonById(id) {
    for (var i = 0; i < POKEMON_ROSTER.length; i++) {
      if (POKEMON_ROSTER[i].id === id) return POKEMON_ROSTER[i];
    }
    return POKEMON_ROSTER[0];
  }

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  window.POKEMON_TYPES = POKEMON_TYPES;
  window.POKEMON_ROSTER = POKEMON_ROSTER;
  window.getPokemonById = getPokemonById;
  window.hasTypeAdvantage = hasTypeAdvantage;
  window.pickRandomQuip = function (poke, key) {
    if (!poke || !poke.quips) return '';
    var val = poke.quips[key];
    return Array.isArray(val) ? pickRandom(val) : (val || '');
  };
})();
