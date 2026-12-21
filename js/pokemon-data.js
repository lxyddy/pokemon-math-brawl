/* ==========================================================================
   宝可梦数学大乱斗 · 10 Iconic Pokémon Roster with Custom Memphis-Style SVGs
   ========================================================================== */

(function () {
  var INK = '#1C1B29';

  var TYPE_ADVANTAGE_MAP = {
    water: ['fire'],
    fire: ['grass'],
    grass: ['water'],
    electric: ['water'],
    ghost: ['psychic'],
    psychic: ['ghost'],
    fairy: ['ghost']
  };

  function hasTypeAdvantage(attackerType, defenderType) {
    var list = TYPE_ADVANTAGE_MAP[attackerType];
    return Array.isArray(list) && list.indexOf(defenderType) >= 0;
  }

  var SVGS = {
    pikachu: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Lightning tail
        '<polygon points="32,126 14,96 34,96 22,68 48,74 38,98 54,104 42,130" fill="#FFD43B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<polygon points="22,68 48,74 44,84 26,80" fill="#C97A2B" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
        // Left ear
        '<path d="M62 66 L36 16 L76 48 Z" fill="#FFD43B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M46 35 L36 16 L59 34 Z" fill="' + INK + '"/>' +
        // Right ear
        '<path d="M116 58 L148 20 L132 72 Z" fill="#FFD43B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M134 36 L148 20 L141 44 Z" fill="' + INK + '"/>' +
        // Body
        '<ellipse cx="92" cy="126" rx="44" ry="36" fill="#FFD43B" stroke="' + INK + '" stroke-width="5"/>' +
        // Feet
        '<ellipse cx="68" cy="158" rx="14" ry="8" fill="#FFD43B" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="116" cy="158" rx="14" ry="8" fill="#FFD43B" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Head
        '<ellipse cx="96" cy="80" rx="44" ry="36" fill="#FFD43B" stroke="' + INK + '" stroke-width="5"/>' +
        // Little arms
        '<ellipse cx="56" cy="120" rx="10" ry="15" transform="rotate(28 56 120)" fill="#FFD43B" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="132" cy="118" rx="10" ry="15" transform="rotate(-24 132 118)" fill="#FFD43B" stroke="' + INK + '" stroke-width="4"/>' +
        // Eyes
        '<circle cx="84" cy="76" r="8.5" fill="' + INK + '"/>' +
        '<circle cx="87" cy="73" r="3.2" fill="#FFFFFF"/>' +
        '<circle cx="118" cy="76" r="8.5" fill="' + INK + '"/>' +
        '<circle cx="121" cy="73" r="3.2" fill="#FFFFFF"/>' +
        // Nose & mouth
        '<polygon points="102,83 106,83 104,87" fill="' + INK + '"/>' +
        '<path d="M92 92 Q98 98 104 91 Q110 98 116 92" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        // Iconic red cheeks with spark highlight
        '<circle cx="70" cy="92" r="10.5" fill="#FF3B30" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="128" cy="92" r="10" fill="#FF3B30" stroke="' + INK + '" stroke-width="3"/>' +
        // Cute lightning spark
        '<polygon points="150,74 162,56 156,74 168,72 152,96 156,78" fill="#00D2D3" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '</svg>';
    },

    charizard: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Left & right wings
        '<path d="M74 90 L16 40 L28 74 L14 94 L52 114 Z" fill="#FF7A00" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M68 92 L28 56 L36 78 L26 92 L54 106 Z" fill="#00A8A9" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M108 90 L162 42 L150 76 L166 96 L124 114 Z" fill="#FF7A00" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M114 92 L150 58 L142 78 L152 92 L122 106 Z" fill="#00A8A9" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
        // Tail with blazing flame
        '<path d="M58 134 Q30 144 26 116" fill="none" stroke="#FF7A00" stroke-width="14" stroke-linecap="round"/>' +
        '<path d="M58 134 Q30 144 26 116" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M26 118 C10 112 12 90 26 78 C32 92 44 92 38 112 Z" fill="#FF3B30" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M26 112 C20 106 20 96 27 89 C32 98 36 100 32 110 Z" fill="#FFD43B"/>' +
        // Body
        '<ellipse cx="92" cy="126" rx="40" ry="34" fill="#FF7A00" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="96" cy="130" rx="25" ry="24" fill="#FFE6A8" stroke="' + INK + '" stroke-width="3.5"/>' +
        // Feet
        '<ellipse cx="72" cy="158" rx="15" ry="9" fill="#FF7A00" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="116" cy="158" rx="15" ry="9" fill="#FF7A00" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Arms
        '<path d="M58 114 Q46 124 58 136" fill="none" stroke="#FF7A00" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M124 114 Q142 120 132 136" fill="none" stroke="#FF7A00" stroke-width="12" stroke-linecap="round"/>' +
        // Horns
        '<polygon points="74,56 58,28 84,48" fill="#FF7A00" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<polygon points="104,50 116,24 118,56" fill="#FF7A00" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        // Head & snout
        '<ellipse cx="98" cy="74" rx="34" ry="28" fill="#FF7A00" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="122" cy="82" rx="22" ry="14" fill="#FF7A00" stroke="' + INK + '" stroke-width="4"/>' +
        // Fierce cute eyes
        '<path d="M84 68 L98 73 L85 78 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="91" cy="73" r="3" fill="' + INK + '"/>' +
        '<path d="M112 68 L124 72 L114 78 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="118" cy="73" r="3" fill="' + INK + '"/>' +
        // Grin + little fang
        '<path d="M104 88 Q122 94 134 86" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="116,90 120,96 124,90" fill="#FFFFFF" stroke="' + INK + '" stroke-width="1.8"/>' +
        '</svg>';
    },

    squirtle: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Curled blue tail
        '<path d="M56 130 C24 136 16 96 42 94 C54 94 54 112 42 112" fill="#5CCEFF" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' +
        // Shell behind
        '<ellipse cx="82" cy="122" rx="38" ry="34" fill="#B5653B" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="82" cy="122" rx="30" ry="26" fill="none" stroke="#8C431E" stroke-width="3"/>' +
        // Front body & belly plate
        '<ellipse cx="98" cy="126" rx="32" ry="30" fill="#FFE6A8" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M74 118 H122 M72 132 H124 M98 98 V152" stroke="#D1A666" stroke-width="3"/>' +
        // Feet
        '<ellipse cx="76" cy="158" rx="14" ry="9" fill="#5CCEFF" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="118" cy="158" rx="14" ry="9" fill="#5CCEFF" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Arms
        '<ellipse cx="64" cy="116" rx="11" ry="15" transform="rotate(35 64 116)" fill="#5CCEFF" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="134" cy="114" rx="11" ry="15" transform="rotate(-35 134 114)" fill="#5CCEFF" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Head
        '<circle cx="98" cy="72" r="36" fill="#5CCEFF" stroke="' + INK + '" stroke-width="5"/>' +
        // Cool shiny eyes
        '<ellipse cx="88" cy="70" rx="8" ry="10" fill="' + INK + '"/>' +
        '<circle cx="90" cy="66" r="3.4" fill="#FFFFFF"/>' +
        '<ellipse cx="118" cy="70" rx="8" ry="10" fill="' + INK + '"/>' +
        '<circle cx="120" cy="66" r="3.4" fill="#FFFFFF"/>' +
        // Rosy cheeks
        '<ellipse cx="76" cy="82" rx="6.5" ry="4" fill="#FF7AA2"/>' +
        '<ellipse cx="126" cy="82" rx="6" ry="4" fill="#FF7AA2"/>' +
        // Smile
        '<path d="M90 86 Q105 97 120 85" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        // Water droplet sparkle
        '<path d="M148 56 Q160 72 148 80 Q136 72 148 56 Z" fill="#00D2D3" stroke="' + INK + '" stroke-width="3"/>' +
        '</svg>';
    },

    bulbasaur: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Green bulb on back
        '<path d="M44 102 C36 62 66 28 96 42 C112 24 134 52 122 86 L62 114 Z" fill="#2EE59D" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M58 96 Q78 60 96 42" fill="none" stroke="#149A62" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M84 96 Q98 68 106 46" fill="none" stroke="#149A62" stroke-width="4" stroke-linecap="round"/>' +
        // Body
        '<ellipse cx="90" cy="124" rx="48" ry="32" fill="#63D9B9" stroke="' + INK + '" stroke-width="5"/>' +
        // Legs
        '<rect x="54" y="138" width="22" height="24" rx="9" fill="#63D9B9" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<rect x="108" y="138" width="22" height="24" rx="9" fill="#63D9B9" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Ears
        '<polygon points="78,72 70,50 96,64" fill="#63D9B9" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<polygon points="122,68 134,48 140,74" fill="#63D9B9" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        // Big head
        '<ellipse cx="106" cy="96" rx="40" ry="30" fill="#63D9B9" stroke="' + INK + '" stroke-width="5"/>' +
        // Spots
        '<polygon points="84,82 94,76 92,88" fill="#1F8A70"/>' +
        '<circle cx="122" cy="80" r="5" fill="#1F8A70"/>' +
        // Red eyes
        '<ellipse cx="92" cy="96" rx="8" ry="9" fill="#FF4D6D" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="94" cy="93" r="3" fill="#FFFFFF"/>' +
        '<ellipse cx="124" cy="96" rx="8" ry="9" fill="#FF4D6D" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="126" cy="93" r="3" fill="#FFFFFF"/>' +
        // Wide happy mouth
        '<path d="M88 112 Q108 124 128 110" fill="#FF8FA3" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        // Floating razor leaf
        '<path d="M26 56 Q44 40 54 58 Q36 68 26 56 Z" fill="#2EE59D" stroke="' + INK + '" stroke-width="3"/>' +
        '</svg>';
    },

    eevee: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Fluffy bushy tail
        '<path d="M62 126 C20 124 14 78 44 68 C52 84 68 92 70 116 Z" fill="#C98A4B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M24 90 C22 76 32 68 44 68 C48 78 44 90 36 96 Z" fill="#FFF3D6" stroke="' + INK + '" stroke-width="3"/>' +
        // Tall fox ears
        '<path d="M74 68 L48 16 L90 52 Z" fill="#C98A4B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M70 58 L56 29 L82 50 Z" fill="#5A3921"/>' +
        '<path d="M116 64 L144 18 L134 72 Z" fill="#C98A4B" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M120 58 L136 30 L128 62 Z" fill="#5A3921"/>' +
        // Body
        '<ellipse cx="94" cy="130" rx="34" ry="30" fill="#C98A4B" stroke="' + INK + '" stroke-width="5"/>' +
        // Feet
        '<ellipse cx="76" cy="158" rx="12" ry="8" fill="#C98A4B" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="114" cy="158" rx="12" ry="8" fill="#C98A4B" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Fluffy cream collar
        '<path d="M58 106 Q62 128 78 124 Q94 140 112 124 Q130 128 134 106 Q116 96 96 102 Q76 96 58 106 Z" fill="#FFF3D6" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        // Head
        '<ellipse cx="98" cy="78" rx="36" ry="30" fill="#C98A4B" stroke="' + INK + '" stroke-width="5"/>' +
        // Tuft
        '<path d="M88 50 L98 38 L104 50" fill="#C98A4B" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        // Big warm eyes
        '<ellipse cx="86" cy="78" rx="8" ry="10" fill="' + INK + '"/>' +
        '<circle cx="89" cy="74" r="3.5" fill="#FFFFFF"/>' +
        '<ellipse cx="116" cy="78" rx="8" ry="10" fill="' + INK + '"/>' +
        '<circle cx="119" cy="74" r="3.5" fill="#FFFFFF"/>' +
        // Nose & cute mouth
        '<circle cx="102" cy="86" r="3.2" fill="' + INK + '"/>' +
        '<path d="M93 93 Q102 100 111 93" fill="none" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
        // Sparkle stars
        '<polygon points="150,74 154,82 162,84 154,88 150,96 146,88 138,84 146,82" fill="#FFD43B" stroke="' + INK + '" stroke-width="2"/>' +
        '</svg>';
    },

    jigglypuff: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Little ears
        '<polygon points="48,70 36,28 80,48" fill="#FF9EC2" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<polygon points="52,60 44,38 70,50" fill="#5E4B56"/>' +
        '<polygon points="130,70 144,28 102,48" fill="#FF9EC2" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<polygon points="126,60 136,38 112,50" fill="#5E4B56"/>' +
        // Round puff feet
        '<ellipse cx="66" cy="154" rx="18" ry="10" fill="#FF9EC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="116" cy="154" rx="18" ry="10" fill="#FF9EC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Round pink body
        '<circle cx="90" cy="96" r="58" fill="#FF9EC2" stroke="' + INK + '" stroke-width="5.5"/>' +
        // Arms
        '<ellipse cx="38" cy="108" rx="12" ry="16" transform="rotate(30 38 108)" fill="#FF9EC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="144" cy="106" rx="12" ry="16" transform="rotate(-30 144 106)" fill="#FF9EC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Iconic forehead swirl tuft
        '<path d="M90 38 C110 38 118 58 102 68 C88 76 74 64 84 54 C90 48 100 54 96 60" fill="#FF9EC2" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>' +
        // Giant sparkly teal eyes
        '<circle cx="70" cy="94" r="18" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="72" cy="94" r="12" fill="#00A8A9"/>' +
        '<circle cx="76" cy="88" r="5" fill="#FFFFFF"/>' +
        '<circle cx="114" cy="94" r="18" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="116" cy="94" r="12" fill="#00A8A9"/>' +
        '<circle cx="120" cy="88" r="5" fill="#FFFFFF"/>' +
        // Cute open singing smile
        '<path d="M84 118 Q92 132 100 118 Z" fill="#FF4D8D" stroke="' + INK + '" stroke-width="3"/>' +
        // Floating music note!
        '<path d="M150 56 V32 L166 28 V52" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="145" cy="57" r="6" fill="#3B5BFF" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<circle cx="161" cy="53" r="6" fill="#FFD43B" stroke="' + INK + '" stroke-width="2.5"/>' +
        '</svg>';
    },

    gengar: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Spiky tail
        '<polygon points="48,134 18,128 38,112 24,96 54,104" fill="#6F3FC2" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        // Chunky spiked round ghost silhouette
        '<path d="M40 132 C26 98 34 62 56 42 L44 18 L76 38 L90 22 L104 38 L138 18 L126 44 C150 64 156 102 142 134 C132 156 112 162 90 162 C68 162 48 156 40 132 Z" fill="#6F3FC2" stroke="' + INK + '" stroke-width="5.5" stroke-linejoin="round"/>' +
        // Stubby legs
        '<ellipse cx="64" cy="156" rx="15" ry="10" fill="#6F3FC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="118" cy="156" rx="15" ry="10" fill="#6F3FC2" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Glowing red eyes
        '<path d="M56 76 L86 90 L64 98 Z" fill="#FF3B30" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle cx="72" cy="89" r="3" fill="' + INK + '"/>' +
        '<path d="M124 76 L94 90 L116 98 Z" fill="#FF3B30" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<circle cx="108" cy="89" r="3" fill="' + INK + '"/>' +
        // Giant mischievous grin!
        '<path d="M48 110 Q90 144 132 110 Q90 120 48 110 Z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M68 115 V126 M84 118 V130 M100 118 V130 M116 114 V126" stroke="' + INK + '" stroke-width="3"/>' +
        // Shadow orb
        '<circle cx="154" cy="64" r="11" fill="#9B5DE5" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="150" cy="60" r="3.5" fill="#FF4D8D"/>' +
        '</svg>';
    },

    snorlax: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Big round feet
        '<ellipse cx="52" cy="154" rx="22" ry="13" fill="#FFF3D6" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="128" cy="154" rx="22" ry="13" fill="#FFF3D6" stroke="' + INK + '" stroke-width="5"/>' +
        '<circle cx="44" cy="150" r="5" fill="#C99A6B"/>' +
        '<circle cx="136" cy="150" r="5" fill="#C99A6B"/>' +
        // Huge chonky teal body
        '<ellipse cx="90" cy="112" rx="64" ry="54" fill="#2A7B88" stroke="' + INK + '" stroke-width="5.5"/>' +
        // Arms
        '<ellipse cx="30" cy="108" rx="14" ry="26" transform="rotate(24 30 108)" fill="#2A7B88" stroke="' + INK + '" stroke-width="5"/>' +
        '<ellipse cx="150" cy="108" rx="14" ry="26" transform="rotate(-24 150 108)" fill="#2A7B88" stroke="' + INK + '" stroke-width="5"/>' +
        // Big cream belly
        '<ellipse cx="90" cy="120" rx="46" ry="38" fill="#FFF3D6" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Ears
        '<polygon points="60,52 54,24 80,44" fill="#2A7B88" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<polygon points="120,52 126,24 100,44" fill="#2A7B88" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        // Head
        '<circle cx="90" cy="64" r="32" fill="#2A7B88" stroke="' + INK + '" stroke-width="5"/>' +
        // Cream face mask
        '<path d="M64 66 Q72 48 90 56 Q108 48 116 66 Q116 88 90 88 Q64 88 64 66 Z" fill="#FFF3D6" stroke="' + INK + '" stroke-width="3.5"/>' +
        // Peaceful happy squint eyes
        '<path d="M72 68 Q79 62 85 68" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M95 68 Q101 62 108 68" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        // Cozy smile + two tiny teeth
        '<path d="M78 79 H102" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="82,79 85,74 88,79" fill="#FFFFFF" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<polygon points="92,79 95,74 98,79" fill="#FFFFFF" stroke="' + INK + '" stroke-width="1.5"/>' +
        // Cute Zzz badge
        '<text x="134" y="42" font-size="18" font-weight="900" fill="#FFD43B" stroke="' + INK + '" stroke-width="1.5">Z</text>' +
        '<text x="148" y="28" font-size="14" font-weight="900" fill="#FF4D8D" stroke="' + INK + '" stroke-width="1.2">z</text>' +
        '</svg>';
    },

    mewtwo: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Psychic halo ring
        '<circle cx="94" cy="76" r="56" fill="none" stroke="#9B5DE5" stroke-width="4" stroke-dasharray="10 8" opacity="0.7"/>' +
        // Long curved purple tail
        '<path d="M84 128 C34 152 14 114 34 86 C44 74 56 84 48 96" fill="none" stroke="#9B5DE5" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M84 128 C34 152 14 114 34 86" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
        // Sleek legs
        '<ellipse cx="78" cy="146" rx="14" ry="20" fill="#E8DDF5" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="114" cy="146" rx="14" ry="20" fill="#E8DDF5" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Torso with purple chest armor vibe
        '<path d="M74 92 L114 92 L120 132 Q94 148 70 132 Z" fill="#E8DDF5" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M80 116 Q94 124 110 116 L112 132 Q94 140 78 132 Z" fill="#9B5DE5" stroke="' + INK + '" stroke-width="3"/>' +
        // Arms holding energy
        '<path d="M74 100 L50 112" stroke="#E8DDF5" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M114 100 L142 94" stroke="#E8DDF5" stroke-width="12" stroke-linecap="round"/>' +
        // Head neck tube + ears
        '<rect x="74" y="42" width="12" height="22" rx="6" fill="#E8DDF5" stroke="' + INK + '" stroke-width="4"/>' +
        '<rect x="102" y="42" width="12" height="22" rx="6" fill="#E8DDF5" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="94" cy="74" rx="28" ry="24" fill="#E8DDF5" stroke="' + INK + '" stroke-width="5"/>' +
        // Focused purple psychic eyes
        '<path d="M74 70 L90 75 L76 80 Z" fill="#9B5DE5" stroke="' + INK + '" stroke-width="3"/>' +
        '<path d="M114 70 L98 75 L112 80 Z" fill="#9B5DE5" stroke="' + INK + '" stroke-width="3"/>' +
        '<path d="M86 86 Q94 84 102 86" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        // Glowing psychic orb!
        '<circle cx="148" cy="88" r="15" fill="#FF4D8D" stroke="' + INK + '" stroke-width="3.5"/>' +
        '<circle cx="148" cy="88" r="8" fill="#FFD43B"/>' +
        '</svg>';
    },

    greninja: function () {
      return '<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">' +
        // Flowing pink ninja tongue scarf!
        '<path d="M68 96 Q36 90 14 114 Q36 122 52 108 Q64 106 72 104 Z" fill="#FF6B9D" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<path d="M72 96 Q44 68 24 72 Q36 90 66 96 Z" fill="#FF6B9D" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        // Sleek dark-blue body
        '<path d="M72 96 L116 96 L124 146 Q94 156 64 146 Z" fill="#2A4DB7" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<polygon points="94,102 108,136 80,136" fill="#FFE6A8" stroke="' + INK + '" stroke-width="3"/>' +
        // Feet
        '<ellipse cx="70" cy="158" rx="16" ry="8" fill="#2A4DB7" stroke="' + INK + '" stroke-width="4.5"/>' +
        '<ellipse cx="118" cy="158" rx="16" ry="8" fill="#2A4DB7" stroke="' + INK + '" stroke-width="4.5"/>' +
        // Arms
        '<path d="M72 108 L48 124" stroke="#2A4DB7" stroke-width="12" stroke-linecap="round"/>' +
        '<path d="M116 108 L138 118" stroke="#2A4DB7" stroke-width="12" stroke-linecap="round"/>' +
        // Frog head fin crest
        '<polygon points="56,56 76,22 92,50" fill="#2A4DB7" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<polygon points="96,48 118,18 130,54" fill="#2A4DB7" stroke="' + INK + '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<ellipse cx="94" cy="74" rx="34" ry="26" fill="#2A4DB7" stroke="' + INK + '" stroke-width="5"/>' +
        // Cream lower jaw & cheek plates
        '<path d="M64 78 Q94 102 124 78 Q122 102 94 102 Q66 102 64 78 Z" fill="#FFE6A8" stroke="' + INK + '" stroke-width="3.5"/>' +
        // Pink collar scarf wrapped across neck
        '<rect x="64" y="92" width="60" height="14" rx="7" fill="#FF6B9D" stroke="' + INK + '" stroke-width="4"/>' +
        // Yellow fierce ninja eyes
        '<path d="M70 68 L90 73 L76 80 Z" fill="#FFD43B" stroke="' + INK + '" stroke-width="3"/>' +
        '<path d="M118 68 L98 73 L112 80 Z" fill="#FFD43B" stroke="' + INK + '" stroke-width="3"/>' +
        // Spinning water shuriken!
        '<g transform="translate(148,108)">' +
          '<polygon points="0,-20 6,-6 20,0 6,6 0,20 -6,6 -20,0 -6,-6" fill="#00D2D3" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="0" r="5" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.5"/>' +
        '</g>' +
        '</svg>';
    }
  };

  var POKEMON_ROSTER = [
    {
      id: 'pikachu',
      dexId: 25,
      modelPath: 'assets/models/25.glb',
      scaleBoost: 1.0,
      pitchOffset: -Math.PI / 2,
      isFloating: false,
      name: '皮卡丘',
      enName: 'Pikachu',
      type: 'electric',
      typeLabel: '电',
      color: '#FFD43B',
      accentColor: '#FF4D8D',
      cryPitch: 520,
      hpBase: 170,
      tagline: '闪电小黄鼠',
      moves: {
        small: '电击',
        medium: '铁尾突袭',
        ultimate: '十万伏特·狂暴雷暴'
      },
      quips: {
        intro: '皮卡皮卡！我算术超快的！',
        ult: '接招吧！十万伏特满格！',
        hurtBig: '皮卡！好麻好痛啊！',
        lowHp: '快给我来一道闪电题！',
        taunt: '嘿嘿，慢了一步哦！',
        win: '皮卡皮卡~ 胜利属于闪电！'
      },
      renderSvg: SVGS.pikachu
    },
    {
      id: 'charizard',
      dexId: 6,
      modelPath: 'assets/models/6.glb',
      scaleBoost: 1.15,
      isFloating: true,
      name: '喷火龙',
      enName: 'Charizard',
      type: 'fire',
      typeLabel: '火',
      color: '#FF7A00',
      accentColor: '#FFD43B',
      cryPitch: 290,
      hpBase: 185,
      tagline: '烈焰霸王龙',
      moves: {
        small: '火花',
        medium: '喷射火焰',
        ultimate: '炼狱爆炎·大字火'
      },
      quips: {
        intro: '吼！准备被火焰算题烤焦吧！',
        ult: '燃烧吧！超级大字爆炎！',
        hurtBig: '呜哇！我的尾巴火苗差点灭了！',
        lowHp: '别小看炎龙的斗志！',
        taunt: '哈哈哈，算得太慢啦！',
        win: '吼——！烈焰数学之王！'
      },
      renderSvg: SVGS.charizard
    },
    {
      id: 'squirtle',
      dexId: 7,
      modelPath: 'assets/models/7.glb',
      scaleBoost: 0.96,
      isFloating: false,
      name: '杰尼龟',
      enName: 'Squirtle',
      type: 'water',
      typeLabel: '水',
      color: '#00D2D3',
      accentColor: '#3B5BFF',
      cryPitch: 430,
      hpBase: 175,
      tagline: '浪花小旋风',
      moves: {
        small: '水枪',
        medium: '泡沫光线',
        ultimate: '高压水炮·海啸连弹'
      },
      quips: {
        intro: '杰尼杰尼！冲浪算题开始！',
        ult: '超大高压水炮！轰飞你！',
        hurtBig: '哇啊啊！龟壳都在震！',
        lowHp: '缩壳...才怪！继续冲！',
        taunt: '哗啦啦~ 你反应慢半拍！',
        win: '杰尼杰尼！墨镜戴好庆祝！'
      },
      renderSvg: SVGS.squirtle
    },
    {
      id: 'bulbasaur',
      dexId: 1,
      modelPath: 'assets/models/1.glb',
      scaleBoost: 0.98,
      isFloating: false,
      name: '妙蛙种子',
      enName: 'Bulbasaur',
      type: 'grass',
      typeLabel: '草',
      color: '#2EE59D',
      accentColor: '#FFD43B',
      cryPitch: 360,
      hpBase: 180,
      tagline: '阳光草系宝',
      moves: {
        small: '藤鞭',
        medium: '飞叶快刀',
        ultimate: '阳光烈焰·满格炮'
      },
      quips: {
        intro: '种子种子！阳光能量充能中~',
        ult: '阳光烈焰！一发入魂！',
        hurtBig: '呜…我的小花苞好晕！',
        lowHp: '吸收阳光，坚持到底！',
        taunt: '飞叶快刀可不会等人哦！',
        win: '耶！种子发芽开大花啦！'
      },
      renderSvg: SVGS.bulbasaur
    },
    {
      id: 'eevee',
      dexId: 133,
      modelPath: 'assets/models/133.glb',
      scaleBoost: 0.98,
      isFloating: false,
      name: '伊布',
      enName: 'Eevee',
      type: 'normal',
      typeLabel: '一般',
      color: '#D89A58',
      accentColor: '#FF4D8D',
      cryPitch: 490,
      hpBase: 170,
      tagline: '彩虹百变星',
      moves: {
        small: '电光一闪',
        medium: '高速星星',
        ultimate: '九彩升华·齐聚顶峰'
      },
      quips: {
        intro: '布伊！今天也要闪闪发光！',
        ult: '九彩光芒！全速爆发！',
        hurtBig: '布伊伊！耳朵都要折啦！',
        lowHp: '还有无限进化的可能！',
        taunt: '嘻嘻，我跳得可快啦！',
        win: '布伊~ 今天是最棒的伙伴！'
      },
      renderSvg: SVGS.eevee
    },
    {
      id: 'jigglypuff',
      dexId: 39,
      modelPath: 'assets/models/39.glb',
      scaleBoost: 0.92,
      isFloating: false,
      name: '胖丁',
      enName: 'Jigglypuff',
      type: 'fairy',
      typeLabel: '妖精',
      color: '#FF9EC2',
      accentColor: '#3B5BFF',
      cryPitch: 590,
      hpBase: 165,
      tagline: '歌姬萌团子',
      moves: {
        small: '拍击',
        medium: '魔法闪耀',
        ultimate: '星光歌唱·催眠风暴'
      },
      quips: {
        intro: '啦啦啦~ 听我唱完算对题！',
        ult: '高音爆破！全员涂花脸！',
        hurtBig: '哼！再打我就要鼓成大气球！',
        lowHp: '胖丁才不认输呢！',
        taunt: '嘿嘿，打瞌睡了嘛？',
        win: '胖丁~ 给你脸上画个小星星！'
      },
      renderSvg: SVGS.jigglypuff
    },
    {
      id: 'gengar',
      dexId: 94,
      modelPath: 'assets/models/94.glb',
      scaleBoost: 1.02,
      isFloating: true,
      name: '耿鬼',
      enName: 'Gengar',
      type: 'ghost',
      typeLabel: '幽灵',
      color: '#7E4FD4',
      accentColor: '#FF4D8D',
      cryPitch: 250,
      hpBase: 175,
      tagline: '淘气影魔王',
      moves: {
        small: '舌舔',
        medium: '暗影球',
        ultimate: '暗夜狂笑·无限幻影'
      },
      quips: {
        intro: '嘻嘻嘻！准备好吓一跳了吗？',
        ult: '暗影球连发！无处可躲！',
        hurtBig: '哇哈哈哈…不对，真的好痛！',
        lowHp: '影子才不会轻易消失！',
        taunt: '嘻嘻，算慢了可会被吓到哦！',
        win: '嘎嘎嘎！恶作剧大成功！'
      },
      renderSvg: SVGS.gengar
    },
    {
      id: 'snorlax',
      dexId: 143,
      modelPath: 'assets/models/143.glb',
      scaleBoost: 1.12,
      isFloating: false,
      name: '卡比兽',
      enName: 'Snorlax',
      type: 'normal',
      typeLabel: '一般',
      color: '#2A7B88',
      accentColor: '#FFD43B',
      cryPitch: 195,
      hpBase: 195,
      tagline: '大胃王胖墩',
      moves: {
        small: '头槌',
        medium: '泰山压顶',
        ultimate: '终极睡神·地震翻身'
      },
      quips: {
        intro: '呼噜…答对题就能加餐吗？',
        ult: '翻个大身！大地都要抖三抖！',
        hurtBig: '呜哇！吵醒我午睡啦！',
        lowHp: '饿了…算快点赢了吃苹果！',
        taunt: '呼噜~ 慢慢来我不急~',
        win: '耶！可以继续睡大觉吃大餐啦！'
      },
      renderSvg: SVGS.snorlax
    },
    {
      id: 'mewtwo',
      dexId: 150,
      modelPath: 'assets/models/150.glb',
      scaleBoost: 1.12,
      isFloating: true,
      name: '超梦',
      enName: 'Mewtwo',
      type: 'psychic',
      typeLabel: '超能',
      color: '#9B5DE5',
      accentColor: '#00D2D3',
      cryPitch: 230,
      hpBase: 185,
      tagline: '超能传说王',
      moves: {
        small: '念力',
        medium: '精神强念',
        ultimate: '精神击破·星河裂变'
      },
      quips: {
        intro: '用你的大脑，释放最强念力！',
        ult: '精神击破！超越光速！',
        hurtBig: '竟能突破我的念力护盾…！',
        lowHp: '专注心神，逆转就在这一题！',
        taunt: '思考的速度，还可以更快。',
        win: '你的头脑，已达传说级！'
      },
      renderSvg: SVGS.mewtwo
    },
    {
      id: 'greninja',
      dexId: 658,
      modelPath: 'assets/models/658.glb',
      scaleBoost: 1.06,
      isFloating: false,
      name: '甲贺忍蛙',
      enName: 'Greninja',
      type: 'water',
      typeLabel: '水',
      color: '#2A4DB7',
      accentColor: '#00D2D3',
      cryPitch: 325,
      hpBase: 175,
      tagline: '水之忍者侠',
      moves: {
        small: '水里斩',
        medium: '燕返连击',
        ultimate: '黄金手里剑·疾风连斩'
      },
      quips: {
        intro: '忍法！极速心算之术！',
        ult: '巨大飞水手里剑！去吧！',
        hurtBig: '可恶…被看穿破绽了吗！',
        lowHp: '真正的忍者永不放弃！',
        taunt: '太慢了，我已经闪到身后！',
        win: '任务完成！帅气收刀！'
      },
      renderSvg: SVGS.greninja
    }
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

  window.POKEMON_ROSTER = POKEMON_ROSTER;
  window.getPokemonById = getPokemonById;
  window.hasTypeAdvantage = hasTypeAdvantage;
  window.pickRandomQuip = function (poke, key) {
    if (!poke || !poke.quips) return '';
    var val = poke.quips[key];
    return Array.isArray(val) ? pickRandom(val) : (val || '');
  };
})();
