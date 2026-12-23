'use strict';
/*
  Personagem do site, desenhado pixel a pixel.
  Cada letra é um pixel; a paleta fica em PAL. Cabeça e corpo são grades
  separadas, combinadas nos quadros de animação em FRAMES.
*/
(() => {
  const PAL = {
    K: '#0a0a10', // contorno
    H: '#2b1c1d', // cabelo
    h: '#52362f', // brilho do cabelo
    f: '#5d4238', // lateral raspada
    S: '#e9ae7d', // pele
    s: '#cf8a58', // sombra da pele
    B: '#20140f', // sobrancelha
    W: '#ffffff',
    E: '#33190f', // íris
    e: '#7a4a2c', // brilho da íris
    R: '#df9670', // bochecha
    T: '#ffffff', // dentes
    M: '#7c2f2b', // boca
    L: '#d4766a', // lábio
    b: '#d39a69', // sombra leve do queixo
    P: '#1c1c24', // polo
    p: '#3b3b49', // gola, punho e vista da polo
    J: '#33568f', // jeans
    j: '#25416f', // sombra do jeans
    X: '#15151b', // sapatênis
    x: '#e9e7e2', // solado
    G: '#8d97a8', g: '#c9d1dc', // notebook
    C: '#ff6f7d', // detalhe goiaba
    D: '#fbfbff', d: '#a9b0c2' // papel
  };

  // Cabeça de frente, 21 x 22
  const HEAD = [
    '.......KKKKKKK.......',
    '.....KKHHHHHHHKK.....',
    '...KKHHHhhhHHHHHKK...',
    '..KHHHhhHHHhhhHHHHK..',
    '..KHhhHHHHHHHHhhHHK..',
    '.KHHhHHhhhhHHHHHhHHK.',
    '.KHHHHhSSSSShhHHHHHK.',
    '.KHHHSSSSSSSSSSSHHHK.',
    '.KHHSSSSSSSSSSSSSHHK.',
    '.KHSSBBBSSSSSBBBSSHK.',
    'KKHSBBBBSSSSSBBBBSHKK',
    'KSKSWEEWSSSSSWEEWSKSK',
    'KSKSWEEWSSSSSWEEWSKSK',
    'KsKSWeeWSSSSSWeeWSKsK',
    '.KKSSSSSSsssSSSSSSKK.',
    '..KSRRSSSSSSSSSRRSK..',
    '..KSSSMTTTTTTTMSSSK..',
    '...KSSSMTTTTTMSSSK...',
    '...KbSSSMLLLMSSSbK...',
    '....KbbSSSSSSSbbK....',
    '.....KKbbbbbbbKK.....',
    '.......KKKKKKK.......'
  ];
  const EYES = (t, b) => ({ 11: `KSKS${t}SSSSS${t}SKSK`, 12: `KSKS${t}SSSSS${t}SKSK`, 13: `KsKS${b}SSSSS${b}SKsK` });
  const BLINK = { 11: 'KSKSSSSSSSSSSSSSSSKSK', 12: 'KSKSSSSSSSSSSSSSSSKSK', 13: 'KsKSKKKKSSSSSKKKKSKsK' };
  const LOOK_L = EYES('EEWW', 'eeWW'), LOOK_R = EYES('WWEE', 'WWee');
  const DOWN = { 11: 'KSKSSSSSSSSSSSSSSSKSK', 12: 'KSKSWWWWSSSSSWWWWSKSK', 13: 'KsKSWEEWSSSSSWEEWSKsK' };
  const OPEN = { // boca aberta (pulo, susto)
    16: '..KSSSMMMMMMMMMSSSK..',
    17: '...KSSMTTTTTTTMSSK...',
    18: '...KbSSMMMMMMMSSbK...',
    19: '....KbbMLLLLLMbbK....'
  };

  // Cabeça em três quartos, virada para a direita, 21 x 22
  const SIDE = [
    '.......KKKKKKKK......',
    '.....KKHHHHHHHHKK....',
    '...KKHHHhhhHHHHHHK...',
    '..KHHHhhHHHhhhHHHHK..',
    '..KHhhHHHHHHHHhhHHHK.',
    '.KHHHHHhhhhHHHHHhHHK.',
    '.KHHHHHHHHSSSShhHHHK.',
    '.KHHHHHHSSSSSSSSSHHK.',
    '.KHHHHSSSSSSSSSSSSK..',
    '.KHHHHSSSBBBSSSBBSK..',
    '.KKKHHSSBBBBSSBBBSK..',
    '.KSSKSSSSWEEWSWEEK...',
    '.KSsKSSSSWEEWSWEEK...',
    '..KKSSSSSWeeWSWeeSK..',
    '...KSSSSSSSSSSSSSssK.',
    '...KSSRRSSSSSSSSSsK.',
    '...KSSSSSMTTTTTTMK...',
    '...KSSSSSSMTTTTMSK...',
    '....KbSSSSSMLLMSK....',
    '....KKbbSSSSSSSSK....',
    '......KKbbbbbbKK.....',
    '........KKKKKK.......'
  ];
  // Corpos de frente, 25 x 17 (a cabeça entra deslocada 2 colunas)
  const LEGS = [
    '......KJJJJJJJJJJJK......',
    '......KJJJJJjJJJJJK......',
    '......KJJJJjKjJJJJK......',
    '......KJJJjK.KjJJJK......',
    '.....KXXXXXK.KXXXXXK.....',
    '....KXXXXXXK.KXXXXXXK....',
    '....KxxxxxxK.KxxxxxxK....',
    '....KKKKKKKK.KKKKKKKK....'
  ];
  const TORSO = [
    '.....KKKpppSSSpppKKK.....',
    '...KKPPPPppsSsppPPPPKK...',
    '..KPPPPPPPppsppPPPPPPPK..',
    '..KPPKPPPPPpPpPPPPPKPPK..',
    '..KPPKPPPPPPpPPPPPPKPPK..',
    '..KppKPPPPPPpPPPPPPKppK..',
    '..KSSKPPPPPPPPPPPPPKSSK..',
    '..KSSKPPPPPPPPPPPPPKSSK..',
    '..KSSKPPPPPPPPPPPPPKSSK..'
  ];
  const STAND = [...TORSO.slice(0, 8), '...KKKKPPPPPPPPPPPKKKK...', ...LEGS];

  const FRONT_BODY = {
    stand: STAND,
    // o braço erguido é uma camada separada (ver ARM_UP)
    wave: [
      '.....KKKpppSSSpppKKK.....',
      '...KKPPPPppsSsppPPPPKK...',
      '..KPPPPPPPppsppPPPPPPPK..',
      '..KPPKPPPPPpPpPPPPPPPK...',
      '..KPPKPPPPPPpPPPPPPKK....',
      '..KppKPPPPPPpPPPPPK......',
      '..KSSKPPPPPPPPPPPPK......',
      '..KSSKPPPPPPPPPPPPK......',
      '...KKKPPPPPPPPPPPPK......', ...LEGS
    ],
    paper: [
      '.....KKKpppSSSpppKKK.....',
      '...KKPPPPppsSsppPPPPKK...',
      '..KPPPPPKKKKKKKKKPPPPPK..',
      '..KPPKPPKDDDDDDDKPPKPPK..',
      '..KPPKPPKDddddDDKPPKPPK..',
      '..KpppKKKDDDDDDDKKKpppK..',
      '...KSSSSSDdddddDSSSSSK...',
      '....KKSSSDDDDDDDSSSKK....',
      '......KKKDdddDDDKKK......',
      '......KJJKKKKKKKJJK......', ...LEGS.slice(1)
    ],
    // braços erguidos
    air: [
      '.....KKKpppSSSpppKKK.....',
      '...KKPPPPppsSsppPPPPKK...',
      '..KPPPPPPPppsppPPPPPPPK..',
      '...KPPPPPPPpPpPPPPPPPK...',
      '...KKPPPPPPPpPPPPPPPKK...',
      '.....KPPPPPPpPPPPPPK.....',
      '.....KPPPPPPPPPPPPPK.....',
      '.....KPPPPPPPPPPPPPK.....',
      '......KPPPPPPPPPPPK......',
      '......KJJJJJJJJJJJK......',
      '.....KJJJJJjJJJJJJJK.....',
      '....KJJJJjKKKKjJJJJK.....',
      '...KXJJjKK....KjJJXXK....',
      '..KxXXXK.......KXXXXxK...',
      '..KxxXK.........KXxxK....',
      '...KKK...........KKK.....',
      '.........................'
    ],
    // sentado com o notebook no colo
    laptop: [
      '.....KKKpppSSSpppKKK.....',
      '...KKPPPPppsSsppPPPPKK...',
      '..KPPPPPPPppsppPPPPPPPK..',
      '..KPPKKKKKKKKKKKKKKKPPK..',
      '..KPPKGGGGGGGGGGGGGKPPK..',
      '..KppKGGGGGGGGGGGGGKppK..',
      '..KSSKGGGGGCCCGGGGGKSSK..',
      '..KSSKGGGGGCCCGGGGGKSSK..',
      '...KSKGGGGGGGGGGGGGKSK...',
      '.KKKKKGGGGGGGGGGGGGKKKKK.',
      'KJJJKgggggggggggggggKJJJK',
      'KJJJKKKKKKKKKKKKKKKKKJJJK',
      'KXXXKjjjjjjjjjjjjjjjKXXXK',
      'KxxxKKKKKKKKKKKKKKKKKxxxK',
      'KKKKK...............KKKKK'
    ]
  };

  // Corpos andando para a direita
  const SIDE_TORSO = (arm) => ({
    back: [
      '.......KKppSSSppK........',
      '......KPPPPppspPPK.......',
      '.....KPPPPPPPpPPPPK......',
      '....KPPPPKPPPPpPPPKK.....',
      '...KPPPPKPPPPPpPPPKPK....',
      '..KpppPKPPPPPPPPPPKppK...',
      '..KSSKKPPPPPPPPPPPKSSK...',
      '..KSSK.KPPPPPPPPPK.KSK...',
      '...KK..KPPPPPPPPPK..K....'
    ],
    mid: [
      '.......KKppSSSppK........',
      '......KPPPPppspPPK.......',
      '.....KPPPPPPPpPPPPK......',
      '.....KPPKPPPKPpPPPK......',
      '.....KPPKPPPKPpPPPK......',
      '.....KPPKpppKPPPPPK......',
      '.....KPPKSSSKPPPPPK......',
      '......KPKSSSKPPPPK.......',
      '......KPPKKKPPPPPK.......'
    ],
    front: [
      '.......KKppSSSppK........',
      '......KPPPPppspPPK.......',
      '.....KPPPPPPPpPPPPK......',
      '....KPKPPPPKPPpPPPK......',
      '...KpPKPPPPPKPPPPPK......',
      '...KSKPPPPPPPKpppPK......',
      '...KKPPPPPPPPPKpSSSK.....',
      '......KPPPPPPPPKSSSK.....',
      '......KPPPPPPPPPKKK......'
    ]
  }[arm]);
  const WALK_LEGS = {
    a: [ // passada aberta
      '......KJJJJJJJJJJK.......',
      '......KJJJJJjJJJJK.......',
      '.....KjjjJKKKJJJJJK......',
      '....KjjjjK...KJJJJK......',
      '...KXXjjK....KXXXXXKK....',
      '...KxXXK.....KXXXXXXXK...',
      '....KxXK.....KxxxxxxxK...',
      '.....KKK.....KKKKKKKKK...'
    ],
    b: [ // pernas juntas
      '......KJJJJJJJJJJK.......',
      '......KJJJJJJJJJK........',
      '......KjjJJJJJJJK........',
      '......KjjKJJJJJK.........',
      '.....KXXXKXXXXXKK........',
      '.....KXXXKXXXXXXXK.......',
      '......KKKKxxxxxxxK.......',
      '.........KKKKKKKKK.......'
    ],
    c: [ // passada aberta, perna trocada
      '......KJJJJJJJJJJK.......',
      '......KJJJJJJjjjjK.......',
      '.....KJJJJKKKjjjjjK......',
      '....KJJJJK...KjjjjK......',
      '...KXXJJK....KXXXXXKK....',
      '...KxXXK.....KXXXXXXXK...',
      '....KxXK.....KxxxxxxxK...',
      '.....KKK.....KKKKKKKKK...'
    ]
  };

  // Braço erguido, 9 x 15: manga, antebraço e mão aberta
  const ARM_UP = [
    '...K.K.K.',
    '..KSKSKSK',
    'KKKSKSKSK',
    'KSKSSSSSK',
    'KSSSSSSSK',
    '.KSSSSSK.',
    '..KSSSK..',
    '..KSSK...',
    '..KSSK...',
    '.KpppK...',
    '.KPPPK...',
    'KPPPK....',
    'PPPK.....',
    'PPK......'
  ];
  const ARM_TILT = [
    '.....K.K.K',
    '....KSKSKS',
    '..KKSKSKSK',
    '.KSKSSSSSK',
    '.KSSSSSSSK',
    '..KSSSSSK.',
    '...KSSSK..',
    '..KSSSK...',
    '..KSSK....',
    '.KpppK....',
    '.KPPPK....',
    'KPPPK.....',
    'PPPK......',
    'PPK.......'
  ];
  const mirror = grid => grid.map(r => [...r].reverse().join(''));

  const W = 39, H = 41;
  const patch = (grid, rows) => grid.map((r, i) => rows[i] || r);

  // Cada quadro é uma pilha de camadas [grade, x, y]
  const front = (body, face = HEAD, dy = 0) => [[body, 7, 22], [face, 9, dy]];
  const side = (legs, arm, dy) => [[WALK_LEGS[legs], 7, 31], [SIDE_TORSO(arm), 7, 22], [SIDE, 9, dy]];
  const FRAMES = {
    idle: front(STAND),
    breathe: front(STAND, HEAD, 1),
    blink: front(STAND, patch(HEAD, BLINK)),
    lookL: front(STAND, patch(HEAD, LOOK_L)),
    lookR: front(STAND, patch(HEAD, LOOK_R)),
    wave1: [...front(FRONT_BODY.wave), [ARM_UP, 28, 13]],
    wave2: [...front(FRONT_BODY.wave), [ARM_TILT, 28, 13]],
    paper: front(FRONT_BODY.paper),
    air: [[FRONT_BODY.air, 7, 21], [HEAD_OPEN(), 9, 0], [ARM_UP, 28, 12], [mirror(ARM_UP), 2, 12]],
    type1: [[FRONT_BODY.laptop, 7, 24], [patch(HEAD, DOWN), 9, 2]],
    type2: [[FRONT_BODY.laptop, 7, 24], [patch(HEAD, DOWN), 9, 3]],
    walk1: side('a', 'back', 0),
    walk2: side('b', 'mid', 1),
    walk3: side('c', 'front', 0),
    walk4: side('b', 'mid', 1)
  };
  function HEAD_OPEN() { return patch(HEAD, OPEN); }

  function paint(ctx, grid, ox, oy, pal = PAL) {
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const c = pal[row[x]];
        if (c) { ctx.fillStyle = c; ctx.fillRect(ox + x, oy + y, 1, 1); }
      }
    });
  }

  const cache = {};
  // Devolve um canvas com o quadro pronto. flip espelha; halo contorna em claro para fundos escuros.
  function frame(name, flip = false, halo = false) {
    const id = name + (flip ? '-f' : '') + (halo ? '-h' : '');
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas');
    c.width = W + 2; c.height = H + 2;
    const g = c.getContext('2d');
    if (flip) { g.translate(c.width, 0); g.scale(-1, 1); }
    FRAMES[name].forEach(([grid, x, y]) => paint(g, grid, x + 1, y + 1));
    if (halo) {
      const img = g.getImageData(0, 0, c.width, c.height), a = img.data, out = new Set();
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        if (a[(y * c.width + x) * 4 + 3]) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < c.width && ny < c.height && a[(ny * c.width + nx) * 4 + 3]) out.add(y * c.width + x);
        }
      }
      out.forEach(i => { a[i * 4] = 201; a[i * 4 + 1] = 196; a[i * 4 + 2] = 236; a[i * 4 + 3] = 255; });
      g.putImageData(img, 0, 0);
    }
    return (cache[id] = c);
  }

  // Outras pessoas: mesma base, outra paleta e camadas extras
  function person(name, colors, extra = []) {
    const c = document.createElement('canvas');
    c.width = W + 2; c.height = H + 2;
    const g = c.getContext('2d'), pal = { ...PAL, ...colors };
    [...FRAMES[name], ...extra].forEach(([grid, x, y]) => paint(g, grid, x + 1, y + 1, pal));
    return c;
  }

  window.Sprite = { W: W + 2, H: H + 2, FOOT: 40, PAL, frame, person, paint, names: Object.keys(FRAMES) };
})();
