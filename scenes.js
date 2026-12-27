'use strict';
/*
  Cenas interativas dos projetos. Cada uma é um palco em baixa resolução
  (108 px lógicos de altura) ampliado sem suavização.
*/
(() => {
  const H = 108, F = 94; // altura do palco e linha do chão
  const K = '#0a0a10';
  const C = {
    papel: '#f3f2fb', nevoa: '#dedcee', lilas: '#b7aee8', roxo: '#8a7fd0', petroleo: '#06292f',
    goiaba: '#ff6f7d', menta: '#9fdcc4', folha: '#1f9468', manteiga: '#f5d06f', ceu: '#a9d5f0', aco: '#8d97a8'
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function box(g, x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    R(g, x + 1, y, w - 2, h, K); R(g, x, y + 1, w, h - 2, K);
    R(g, x + 1, y + 1, w - 2, h - 2, c);
  }
  function ring(g, cx, cy, r, c, skip = 0, phase = 0) {
    const n = Math.max(12, Math.round(r * 7));
    for (let i = 0; i < n; i++) {
      if (skip && ((i / n + phase) * skip) % 1 > .62) continue;
      const a = i / n * Math.PI * 2;
      R(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, c);
    }
  }
  function ground(g, w, c, line) {
    R(g, 0, F, w, H - F, c); R(g, 0, F, w, 1, K);
    for (let x = 6; x < w; x += 22) R(g, x + (x % 3), F + 6, 5, 1, line);
  }
  const grid = (g, rows, x, y, pal) => window.Sprite.paint(g, rows, Math.round(x), Math.round(y), pal);

  class Stage {
    constructor(root, scene) {
      this.root = root; this.scene = scene;
      this.canvas = root.querySelector('canvas');
      this.g = this.canvas.getContext('2d');
      this.out = root.querySelector('[data-readout]');
      this.t = 0; this.last = 0; this.on = false;
      new ResizeObserver(() => this.fit()).observe(root);
      new IntersectionObserver(([e]) => {
        const was = this.on; this.on = e.isIntersecting;
        if (this.on && !was) { this.last = 0; requestAnimationFrame(n => this.loop(n)); }
      }, { rootMargin: '80px' }).observe(this.canvas);
      root.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => {
        window.Som?.toque(520); scene.act(b.dataset.do, this, b);
      }));
      this.fit();
      scene.init?.(this);
    }
    fit() {
      const w = this.canvas.parentElement.clientWidth;
      if (!w) return;
      const s = w < 620 ? 2 : w < 1000 ? 3 : 4;
      this.s = s; this.w = Math.ceil(w / s);
      this.canvas.width = this.w; this.canvas.height = H;
      this.canvas.style.width = this.w * s + 'px'; this.canvas.style.height = H * s + 'px';
      this.g.imageSmoothingEnabled = false;
      this.scene.draw(this.g, this.w, this.t, this);
    }
    say(text) { if (this.out) this.out.textContent = text; }
    loop(now) {
      if (!this.on) return;
      const dt = this.last ? Math.min(.05, (now - this.last) / 1000) : 0;
      this.last = now; this.t += dt;
      this.scene.step?.(dt, this);
      this.g.clearRect(0, 0, this.w, H);
      this.scene.draw(this.g, this.w, calm.matches ? 0 : this.t, this);
      requestAnimationFrame(n => this.loop(n));
    }
  }

  /* Synapse: o Concierge delega e consolida */
  const synapse = {
    names: {
      bureau: ['Bureau', 'histórico de crédito externo'],
      pagamentos: ['Pagamentos', 'parcelas pagas e em atraso'],
      cartao: ['Cartão', 'uso do limite e saldo'],
      contratos: ['Contratos', 'propostas anteriores e recusas']
    },
    at: { bureau: .1, pagamentos: .325, cartao: .675, contratos: .885 },
    tint: { bureau: C.goiaba, pagamentos: C.manteiga, cartao: C.menta, contratos: C.ceu },
    jobs: [], sheet: 0,
    act(key, st) {
      const keys = key === 'todos' ? Object.keys(this.names) : [key];
      if (this.jobs.length) return;
      this.sheet = 0; this.asked = keys;
      this.jobs = keys.map((k, i) => ({ k, t: -i * .22, phase: 'go' }));
      st.say(keys.length > 1 ? 'O Concierge acionou os quatro especialistas.' : `O Concierge acionou ${this.names[key][0]}: ${this.names[key][1]}.`);
    },
    step(dt, st) {
      if (this.sheet > 0 && this.sheet < 1) this.sheet = Math.min(1, this.sheet + dt * 2);
      if (!this.jobs.length) return;
      this.jobs.forEach(j => {
        j.t += dt;
        if (j.phase === 'go' && j.t > .9) { j.phase = 'work'; j.t = 0; }
        else if (j.phase === 'work' && j.t > .8) { j.phase = 'back'; j.t = 0; }
        else if (j.phase === 'back' && j.t > .9) j.phase = 'done';
      });
      if (this.jobs.every(j => j.phase === 'done')) {
        const n = this.jobs.length; this.jobs = []; this.sheet = .01;
        window.Som?.toque(780);
        st.say(n > 1 ? 'Quatro respostas consolidadas em um único relatório JSON.' : `Resposta de ${this.names[this.asked[0]][0]} entregue em JSON.`);
      }
    },
    draw(g, w, t) {
      R(g, 0, 0, w, H, C.lilas);
      for (let x = 0; x < w; x += 12) for (let y = 6; y < F; y += 12) R(g, x + 3, y, 1, 1, C.roxo);
      ground(g, w, C.roxo, C.lilas);
      const cx = Math.round(w / 2);
      const pos = k => Math.round(this.at[k] * w);
      const l = pos('bureau'), r = pos('contratos');
      R(g, l, F + 9, r - l, 1, K); // cabo no chão
      Object.keys(this.names).forEach(k => {
        const x = pos(k), job = this.jobs.find(j => j.k === k), busy = job?.phase === 'work';
        const bob = busy ? Math.round(Math.sin(job.t * 26)) : 0;
        R(g, x, F - 2, 1, 12, K);
        box(g, x - 11, F - 24, 22, 24, this.tint[k]);
        R(g, x - 3, F - 27, 6, 4, K);
        box(g, x - 10, F - 43 + bob, 20, 17, C.papel);
        R(g, x - 7, F - 40 + bob, 14, 10, C.petroleo);
        const ec = busy ? C.manteiga : C.menta, blink = !busy && (t + x) % 4 < .12;
        R(g, x - 5, F - 37 + bob, 3, blink ? 1 : 4, ec); R(g, x + 2, F - 37 + bob, 3, blink ? 1 : 4, ec);
        R(g, x, F - 47 + bob, 1, 4, K); R(g, x - 1, F - 49 + bob, 3, 2, busy ? C.manteiga : K);
        // símbolo de cada especialidade
        if (k === 'bureau') { box(g, x - 7, F - 19, 14, 7, C.papel); box(g, x - 7, F - 12, 14, 7, C.papel); R(g, x - 1, F - 16, 3, 1, K); R(g, x - 1, F - 9, 3, 1, K); }
        if (k === 'pagamentos') { box(g, x - 7, F - 19, 14, 14, C.papel); R(g, x - 6, F - 18, 12, 3, C.goiaba); [0, 1, 2].forEach(i => { R(g, x - 4 + i * 3, F - 13, 2, 2, K); R(g, x - 4 + i * 3, F - 10, 2, 2, i < 1 ? K : C.nevoa); }); }
        if (k === 'cartao') { box(g, x - 8, F - 17, 16, 11, C.papel); R(g, x - 7, F - 14, 14, 2, K); R(g, x - 5, F - 10, 4, 2, C.goiaba); }
        if (k === 'contratos') { box(g, x - 5, F - 20, 12, 14, C.nevoa); box(g, x - 7, F - 18, 12, 14, C.papel); [0, 1, 2].forEach(i => R(g, x - 5, F - 15 + i * 3, i === 2 ? 4 : 7, 1, K)); }
      });
      // Concierge
      const by = this.jobs.length ? Math.round(Math.sin(t * 10)) : 0;
      if (this.sheet) {
        const sy = Math.round(lerp(F - 52, F - 90, 1 - Math.pow(1 - this.sheet, 3)));
        box(g, cx - 9, sy, 18, 22, C.papel);
        R(g, cx - 6, sy + 3, 2, 3, C.goiaba); R(g, cx + 4, sy + 16, 2, 3, C.goiaba);
        (this.asked || []).forEach((k, i) => { R(g, cx - 3, sy + 4 + i * 4, 7, 2, k === 'pagamentos' ? '#d9a92e' : k === 'cartao' ? C.folha : k === 'contratos' ? '#4b93c4' : C.goiaba); });
      }
      box(g, cx - 10, F - 38, 20, 24, C.petroleo); R(g, cx - 2, F - 35, 4, 3, C.goiaba);
      box(g, cx - 14, F - 61 + by, 28, 22, C.papel); R(g, cx - 11, F - 58 + by, 22, 15, C.petroleo);
      const blink = t % 3.7 < .12;
      R(g, cx - 7, F - 54 + by, 4, blink ? 1 : 5, C.goiaba); R(g, cx + 3, F - 54 + by, 4, blink ? 1 : 5, C.goiaba);
      R(g, cx - 3, F - 46 + by, 6, 1, C.goiaba);
      const dk = w < 210 ? 17 : 22;
      box(g, cx - dk, F - 17, dk * 2, 17, C.papel); R(g, cx - dk + 1, F - 13, dk * 2 - 2, 2, C.nevoa); R(g, cx, F, 1, 10, K);
      // mensagens em trânsito
      this.jobs.forEach(j => {
        if (j.t < 0 || j.phase === 'work' || j.phase === 'done') return;
        const p = clamp(j.t / .9, 0, 1), a = j.phase === 'go' ? cx : pos(j.k), b = j.phase === 'go' ? pos(j.k) : cx;
        box(g, lerp(a, b, p) - 3, F + 6, 7, 7, j.phase === 'go' ? C.papel : this.tint[j.k]);
      });
    }
  };

  /* Inspeção de garrafas PET */
  const bottle = { K, c: C.roxo, B: '#cfeaf7', b: '#a6d3ea', w: '#ffffff', L: C.manteiga, l: '#d9a92e' };
  const BOTTLE = [
    '..KKKKKK..', '..KccccK..', '..KccccK..', '..KKKKKK..', '...KBBK...', '..KBBbBK..', '.KBwBBbBK.', 'KBwBBBBbBK',
    'KBwBBBBbBK', 'KKKKKKKKKK', 'KLLLLLLlLK', 'KLLLLLLlLK', 'KLLLLLLlLK', 'KLLLLLLlLK', 'KKKKKKKKKK',
    'KBwBBBBbBK', 'KBBBBBBbBK', '.KBwBBbBK.', 'KBwBBBBbBK', 'KBwBBBBbBK', 'KBBBBBBbBK', '.KKKKKKKK.'
  ];
  const bottles = {
    ok: BOTTLE,
    tampa: BOTTLE.map((r, i) => i < 3 ? '..........' : i === 3 ? '...KKKK...' : r),
    rotulo: BOTTLE.map((r, i) => i >= 9 && i <= 14 ? 'KBwBBBBbBK' : r)
  };
  const pet = {
    list: [], wait: 0, ok: 0, bad: 0, push: 0,
    label: { ok: 'aprovada', tampa: 'sem tampa, descartada', rotulo: 'sem rótulo, descartada' },
    init() { this.list = [{ k: 'ok', x: 30, y: 0 }]; },
    act(k) { this.queue = k; this.wait = 0; },
    step(dt, st) {
      const cam = this.cam(st.w), arm = this.arm(st.w);
      this.wait -= dt; this.push = Math.max(0, this.push - dt * 3);
      const clear = !this.list.some(b => b.x < 16);
      if (clear && (this.queue || (!calm.matches && this.wait <= 0))) {
        const k = this.queue || ['ok', 'tampa', 'ok', 'rotulo', 'ok'][Math.floor(Math.random() * 5)];
        this.list.push({ k, x: -8, y: 0 }); this.queue = null; this.wait = 2.3;
      }
      this.move = calm.matches && !this.list.some(b => b.x < st.w + 8) ? 0 : 1;
      this.list.forEach(b => {
        if (b.fall) { b.v += 260 * dt; b.y += b.v * dt; b.x += 10 * dt; return; }
        b.x += 30 * dt;
        if (!b.seen && b.x > cam) {
          b.seen = true; b.k === 'ok' ? this.ok++ : this.bad++;
          window.Som?.toque(b.k === 'ok' ? 700 : 240);
          st.say(`Última garrafa: ${this.label[b.k]}. Descartes até agora: ${this.bad} de ${this.ok + this.bad}.`);
        }
        if (b.k !== 'ok' && b.x > arm) { b.fall = true; b.v = -40; this.push = 1; }
      });
      this.list = this.list.filter(b => b.x < st.w + 14 && b.y < 60);
    },
    cam: w => Math.round(w * .42), arm: w => Math.round(w * .42) + Math.min(62, Math.round(w * .3)),
    draw(g, w, t) {
      const Y = 70, cam = this.cam(w), arm = this.arm(w);
      R(g, 0, 0, w, H, C.menta);
      for (let x = -4; x < w; x += 46) { R(g, x, 12, 34, 22, '#b9e7d4'); R(g, x + 16, 12, 2, 22, C.menta); }
      R(g, 0, 40, w, 2, '#83cbb0');
      ground(g, w, '#6fbd9f', C.menta);
      // pórtico da câmera
      box(g, cam - 30, 10, 6, F - 9, C.aco); box(g, cam - 30, 8, 42, 7, C.aco);
      box(g, cam - 9, 13, 18, 12, C.petroleo); R(g, cam - 7, 16, 3, 3, C.goiaba); box(g, cam - 3, 24, 7, 4, C.aco);
      const seen = this.list.find(b => Math.abs(b.x - cam) < 11 && !b.fall);
      if (seen) for (let y = 28; y < Y; y++) {
        const half = Math.round((y - 24) * .34);
        for (let x = -half; x <= half; x++) if ((x + y) % 2 === 0) R(g, cam + x, y, 1, 1, '#f3f2fb');
      }
      // braço de descarte
      const ext = Math.round(this.push * 10);
      box(g, arm - 7, 14, 16, 18, C.manteiga); R(g, arm - 4, 18, 10, 2, K); R(g, arm - 4, 22, 10, 2, K);
      box(g, arm - 1, 31, 5, 6 + ext, C.papel); box(g, arm - 6, 36 + ext, 15, 5, C.goiaba);
      // esteira
      const shift = this.move === 0 ? 0 : Math.floor(t * 30) % 8;
      for (let x = 14; x < w; x += 58) box(g, x, Y + 9, 6, F - Y - 8, C.aco);
      R(g, 0, Y, w, 10, K); R(g, 0, Y + 1, w, 8, '#3c4657');
      for (let x = -8; x < w; x += 8) R(g, x + shift, Y + 2, 3, 2, '#5b677c');
      R(g, 0, Y + 6, w, 1, C.goiaba);
      const paintB = b => grid(g, bottles[b.k], b.x - 5, Y - 22 + b.y, bottle);
      this.list.filter(b => !b.fall).forEach(b => {
        paintB(b);
        if (b.seen) {
          const c = b.k === 'ok' ? C.folha : C.goiaba, x = Math.round(b.x) - 9, y = Y - 25;
          [[0, 0], [15, 0], [0, 21], [15, 21]].forEach(([dx, dy]) => { R(g, x + dx, y + (dy ? 23 : 0), 4, 1, c); R(g, x + (dx ? 18 : 0), y + (dy ? 20 : 0), 1, 4, c); });
        }
      });
      this.list.filter(b => b.fall).forEach(paintB);
      box(g, arm - 13, F - 15, 32, 17, C.petroleo); R(g, arm - 12, F - 11, 30, 2, C.goiaba);
    }
  };

  /* SENAI Exchange */
  const it = { K, a: C.goiaba, A: '#c74a59', w: C.papel, g: C.folha, y: C.manteiga, c: C.ceu, m: C.aco, r: C.roxo };
  const ITEMS = [
    ['livro de Java', ['.KKKKKKKKKK.', 'KaaaaaaaaaaK', 'KaawwwwwwaaK', 'KaawKKKKwaaK', 'KaawwwwwwaaK', 'KaaaaaaaaaaK', 'KaaaaaaaaaaK', 'KaaaaaaaaaaK', 'KAAAAAAAAAAK', 'KwwwwwwwwwwK', 'KAAAAAAAAAAK', '.KKKKKKKKKK.']],
    ['calculadora', ['.KKKKKKKKKK.', 'KrrrrrrrrrrK', 'KrccccccccrK', 'KrcccccKKcrK', 'KrrrrrrrrrrK', 'KrwwrwwryyrK', 'KrwwrwwryyrK', 'KrrrrrrrrrrK', 'KrwwrwwraarK', 'KrwwrwwraarK', 'KrrrrrrrrrrK', '.KKKKKKKKKK.']],
    ['placa Arduino', ['............', 'KKKKKKKKKKKK', 'KgyyyyyyygmK', 'KggggggggmmK', 'KgKKKKgggmmK', 'KgKmmKggwggK', 'KgKmmKggwggK', 'KgKKKKggwggK', 'KgggggggaggK', 'KgyyyyyyyygK', 'KKKKKKKKKKKK', '............']],
    ['multímetro', ['..KKKKKKKK..', '.KyyyyyyyyK.', '.KywwwwwwyK.', '.KywKwKKwyK.', '.KywwwwwwyK.', '.KyyyyyyyyK.', '.KyyKKKKyyK.', '.KyyKaKKyyK.', '.KyyKKKKyyK.', '.KyyyyyyyyK.', '.KyKyyyyayK.', '..KKKKKKKK..']]
  ];
  const HAIR = [ // cabelo comprido da aluna
    ['KHHK', 'KHHK', 'KHHK', 'KHHK', 'KHhK', 'KHhK', 'KHhK', 'KHhK', 'KHhK', 'KHhK', 'KHHK', 'KHHK', '.KK.']
  ];
  const exchange = {
    left: 0, right: 1, run: 0, saved: 0, glow: 0, who: null,
    people() {
      if (this.who) return this.who;
      const ele = { H: '#17120f', h: '#3a2b22', f: '#17120f', B: '#17120f', S: '#a4683f', s: '#7d4a2a', b: '#94592f', e: '#4a2a18', R: '#a85c3c', P: '#1f9468', p: '#14694a', J: '#4a4560', j: '#37334a', L: '#8f4a40' };
      const ela = { H: '#7a3418', h: '#a8512a', f: '#7a3418', B: '#6b2d14', S: '#f3c7a4', s: '#dd9f76', b: '#e5af88', R: '#f0a08c', P: '#f5d06f', p: '#d9a92e', J: '#33568f', X: '#c74a59', L: '#e0596b' };
      const hair = [[HAIR[0], 7, 12], [HAIR[0], 28, 12]];
      const mk = (c, x) => ({ idle: Sprite.person('idle', c, x), blink: Sprite.person('blink', c, x), air: Sprite.person('air', c, x) });
      return (this.who = [mk(ele, []), mk(ela, hair)]);
    },
    init(st) { this.tell(st); },
    tell(st) { st.say(`Oferta na mesa: ${ITEMS[this.left][0]} por ${ITEMS[this.right][0]}.`); },
    act(k, st) {
      if (this.run) return;
      if (k === 'outro') { this.right = (this.right + 1) % ITEMS.length; if (this.right === this.left) this.right = (this.right + 1) % ITEMS.length; this.tell(st); return; }
      this.run = .001; st.say('Proposta enviada. Gravando a troca no banco.');
    },
    step(dt, st) {
      this.glow = Math.max(0, this.glow - dt * .7);
      if (!this.run) return;
      const before = this.run; this.run += dt / 1.5;
      if (before < .5 && this.run >= .5) { this.glow = 1; window.Som?.toque(420); }
      if (this.run >= 1) {
        [this.left, this.right] = [this.right, this.left]; this.run = 0; this.saved++; window.Som?.toque(880);
        st.say(`Troca aceita: ${ITEMS[this.right][0]} por ${ITEMS[this.left][0]}. ${this.saved} ${this.saved > 1 ? 'registros salvos' : 'registro salvo'} no PostgreSQL.`);
      }
    },
    draw(g, w, t) {
      R(g, 0, 0, w, H, '#ffc2c4');
      for (let x = 6; x < w; x += 26) { box(g, x, 26, 22, F - 25, '#ffa9ae'); [0, 1, 2].forEach(i => R(g, x + 6, 32 + i * 3, 10, 1, '#d9727c')); R(g, x + 16, 58, 2, 5, K); } // armários
      ground(g, w, '#e8808b', '#ffc2c4');
      const lx = Math.round(w * .24), rx = Math.round(w * .76), cx = Math.round(w / 2);
      const [a, b] = this.people(), happy = this.glow > .15;
      const pick = (p, o) => p[happy ? 'air' : (t + o) % 3.4 < .13 ? 'blink' : 'idle'];
      const hop = happy ? Math.round(Math.abs(Math.sin(t * 9)) * 3) : 0;
      g.drawImage(pick(a, 0), lx - 20, F - 40 - hop); g.drawImage(pick(b, 1.3), rx - 20, F - 40 - hop);
      // banco de dados
      const on = this.glow > 0;
      box(g, cx - 14, F - 30, 28, 30, on ? C.menta : C.ceu); box(g, cx - 14, F - 34, 28, 8, on ? '#d6f5e8' : '#d3ebf8');
      [0, 1].forEach(i => { R(g, cx - 13, F - 19 + i * 9, 26, 1, K); });
      [0, 1, 2].forEach(i => { R(g, cx + 6, F - 23 + i * 9, 4, 2, i < (this.saved % 4) || on ? C.folha : K); });
      // itens
      const p = this.run ? (1 - Math.cos(Math.min(1, this.run) * Math.PI)) / 2 : 0;
      const y0 = F - 66, bob = Math.round(Math.sin(t * 2.4));
      const put = (i, x, y) => { grid(g, ITEMS[i][1], x - 6, y, it); };
      if (!this.run) [[lx, 1], [rx, 1]].forEach(([x]) => { box(g, x - 10, y0 - 4, 20, 20, C.papel); R(g, x - 1, y0 + 16, 3, 1, K); R(g, x, y0 + 17, 1, 1, K); });
      const arc = Math.sin(p * Math.PI) * 16;
      put(this.left, lerp(lx, rx, p), y0 - arc + (this.run ? 0 : bob * 0));
      put(this.right, lerp(rx, lx, p), y0 + arc);
    }
  };

  /* JARVIS */
  const jarvis = {
    mode: 'ouvindo', until: 0, amp: .25, clap: 0, browser: 0,
    act(k, st) {
      if (k === 'palmas') {
        this.clap = .5;
        this.mode = this.mode === 'pausado' ? 'ouvindo' : 'pausado';
        st.say(this.mode === 'pausado' ? 'Escuta pausada. Bata palmas de novo para retomar.' : 'De volta. Pode falar.');
        return;
      }
      if (this.mode === 'pausado') { st.say('A escuta está pausada. Bata palmas para retomar.'); return; }
      this.mode = 'falando'; this.until = st.t + 2.4;
      if (k === 'horas') {
        const d = new Date();
        st.say(`“Agora são ${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}.”`);
      } else { this.browser = 2.4; st.say('“Abrindo o navegador.”'); }
    },
    step(dt, st) {
      this.clap = Math.max(0, this.clap - dt); this.browser = Math.max(0, this.browser - dt);
      if (this.mode === 'falando' && st.t > this.until) this.mode = 'ouvindo';
      const goal = { ouvindo: .28, falando: 1, pausado: 0 }[this.mode];
      this.amp += (goal - this.amp) * Math.min(1, dt * 7);
    },
    draw(g, w, t) {
      R(g, 0, 0, w, H, '#0b3a43');
      for (let i = 0; i < w / 9; i++) { const x = (i * i * 17 + i * 53) % w, y = (i * i * 7 + i * 31) % 61; R(g, x, y + 4, 1, 1, i % 4 ? '#2a6670' : C.menta); }
      ground(g, w, '#072a31', '#0b3a43');
      const cx = Math.round(w / 2), cy = 44, off = this.mode === 'pausado';
      // onda de voz
      const mid = cy;
      for (let x = 4; x < w - 4; x += 4) {
        const d = Math.abs(x - cx); if (d < 40) continue;
        const env = clamp(1 - (d - 40) / (w * .42), 0, 1);
        const h = Math.max(1, Math.round((Math.sin(x * .31 + t * 9) + Math.sin(x * .13 - t * 6) + 2) * 7 * this.amp * env));
        R(g, x, mid - h, 2, h * 2, off ? '#2a6670' : x % 12 === 0 ? C.goiaba : C.menta);
      }
      // mesa e monitor
      box(g, cx - 54, F - 12, 108, 6, C.lilas); box(g, cx - 48, F - 7, 6, 8, C.roxo); box(g, cx + 42, F - 7, 6, 8, C.roxo);
      box(g, cx - 6, F - 20, 12, 9, C.aco); box(g, cx - 14, F - 14, 28, 3, C.aco);
      box(g, cx - 37, 8, 74, 68, C.aco); R(g, cx - 34, 11, 68, 62, K); R(g, cx - 33, 12, 66, 60, '#051c21');
      const col = off ? '#2a6670' : C.menta, p = this.amp;
      ring(g, cx, cy - 2, 26, col, 9, off ? 0 : t * .05); ring(g, cx, cy - 2, 21, off ? col : C.goiaba, 4, off ? 0 : -t * .14);
      ring(g, cx, cy - 2, 16, col); 
      const r = Math.round(5 + p * 4 + (off ? 0 : Math.sin(t * 12) * p * 1.6));
      for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); R(g, cx - hw, cy - 2 + y, hw * 2 + 1, 1, off ? '#17505a' : y < -r / 3 ? '#e4fbf2' : C.menta); }
      if (this.browser) {
        const k = Math.min(1, (2.4 - this.browser) * 6, this.browser * 6), bw = Math.round(52 * k), bh = Math.round(38 * k);
        if (bw > 6) { box(g, cx - bw / 2, cy - bh / 2, bw, bh, C.papel); R(g, cx - bw / 2 + 1, cy - bh / 2 + 1, bw - 2, 6, C.manteiga); if (k === 1) { R(g, cx - 22, cy - 16, 3, 2, K); R(g, cx - 18, cy - 7, 36, 4, C.nevoa); R(g, cx - 18, cy + 1, 24, 2, C.lilas); R(g, cx - 18, cy + 6, 30, 2, C.lilas); } }
      }
      // Arthur ao lado da mesa
      const ax = Math.max(18, cx - Math.min(96, Math.round(w * .4)));
      g.drawImage(Sprite.frame(this.clap ? (this.clap % .2 > .1 ? 'air' : 'wave1') : t % 3.6 < .13 ? 'blink' : 'lookR', false, true), ax - 20, F - 40);
    }
  };

  /* DataMind AI: a planilha entra, o especialista certo trabalha e o painel mostra o resultado */
  const datamind = {
    // largura de cada valor na célula; 0 é célula vazia. As linhas 3 e 6 são iguais.
    rows: [[5, 3, 4, 2, 5, 3], [4, 0, 5, 3, 0, 4], [3, 5, 2, 4, 3, 5], [5, 4, 0, 5, 2, 2], [2, 3, 5, 0, 4, 3], [3, 5, 2, 4, 3, 5]],
    dots: [[.08, .3], [.14, .42], [.2, .34], [.25, .5], [.31, .44], [.36, .58], [.42, .48], [.47, .62], [.53, .55], [.58, .7], [.64, .6], [.7, .74], [.76, .66], [.83, .8], [.9, .74]],
    odd: [[.24, .9], [.8, .16]],
    shown: null, grow: 0,
    size(w) {
      const cell = clamp(Math.floor((w * .3 - 4) / 6), 9, 16), pw = cell * 6 + 3, gap = w < 210 ? 8 : 28, cx = Math.round(w / 2);
      return { cell, pw, cx, sheet: cx - gap - pw, chart: cx + gap, y: 5, ph: 48 };
    },
    drawSheet(g, { cell, pw, sheet: x, y, ph }) {
      box(g, x + 6, y + ph - 1, 4, F - y - ph + 2, C.aco); box(g, x + pw - 10, y + ph - 1, 4, F - y - ph + 2, C.aco);
      box(g, x, y, pw, ph, C.papel); R(g, x + 1, y + 1, pw - 2, 7, C.lilas);
      for (let c = 0; c < 6; c++) { R(g, x + 3 + c * cell, y + 3, cell - 4, 3, C.roxo); if (c) R(g, x + 1 + c * cell, y + 8, 1, ph - 9, C.nevoa); }
      this.rows.forEach((row, r) => {
        const ry = y + 9 + r * 6, k = this.shown, full = this.grow === 1;
        if (full && ((k === 'qualidade' && (r === 2 || r === 5)) || (k === 'anomalias' && (r === 0 || r === 3)))) R(g, x + 1, ry, pw - 2, 6, k === 'qualidade' ? C.manteiga : C.goiaba);
        else if (r) R(g, x + 1, ry - 1, pw - 2, 1, C.nevoa);
        row.forEach((v, c) => {
          const cx = x + 2 + c * cell;
          if (full && k === 'modelos' && c === 5) R(g, cx, ry, cell - 1, 6, C.menta);
          if (v) R(g, cx + 1, ry + 2, Math.round(v / 5 * (cell - 4)), 2, C.petroleo);
          else R(g, cx + 1, ry + 1, cell - 4, 4, full && k === 'qualidade' ? C.goiaba : C.nevoa);
        });
      });
    },
    drawChart(g, { pw, chart: x, y, ph }) {
      box(g, x + 6, y + ph - 1, 4, F - y - ph + 2, C.aco); box(g, x + pw - 10, y + ph - 1, 4, F - y - ph + 2, C.aco);
      box(g, x, y, pw, ph, C.aco); R(g, x + 3, y + 3, pw - 6, ph - 6, K); R(g, x + 4, y + 4, pw - 8, ph - 8, '#051c21');
      const l = x + 9, b = y + ph - 9, iw = pw - 18, ih = ph - 19, k = this.shown, p = 1 - Math.pow(1 - this.grow, 3);
      for (let i = 1; i < 4; i++) R(g, l, b - Math.round(ih * i / 3), iw, 1, '#0d333b');
      R(g, l - 1, y + 8, 1, ph - 16, C.aco); R(g, l - 1, b, iw + 2, 1, C.aco);
      if (k === 'qualidade') { // células vazias por coluna
        const step = iw / 6;
        this.rows[0].forEach((_, c) => {
          const n = this.rows.filter(r => !r[c]).length, h = n ? Math.round(ih * .72 * p) : 2;
          R(g, l + c * step + 1, b - h, Math.floor(step) - 2, h, n ? C.goiaba : C.menta);
        });
      } else if (k === 'modelos') { // linha de base, regressão e floresta
        const bw = Math.floor(iw / 3) - 4;
        [[.36, C.aco], [.62, C.lilas], [.84, C.menta]].forEach(([v, c], i) => {
          const h = Math.round(ih * v * p), bx = l + 2 + i * (bw + 4);
          R(g, bx, b - h, bw, h, c);
          if (i === 2 && p > .98) { const m = bx + Math.floor(bw / 2); R(g, m - 4, b - h - 4, 9, 3, C.manteiga); [-4, 0, 4].forEach(d => R(g, m + d, b - h - 6, 1, 2, C.manteiga)); }
        });
      } else {
        const at = ([a, v]) => [Math.round(l + 2 + a * (iw - 5)), Math.round(b - 2 - v * (ih - 3))];
        this.dots.forEach(d => { const [a, v] = at(d); R(g, a, v, 2, 2, C.menta); });
        this.odd.forEach(d => {
          const [a, v] = at(d), on = k === 'anomalias'; R(g, a, v, 2, 2, on ? C.goiaba : C.menta);
          if (on && p > .6) { R(g, a - 2, v - 3, 6, 1, C.manteiga); R(g, a - 2, v + 4, 6, 1, C.manteiga); R(g, a - 3, v - 2, 1, 6, C.manteiga); R(g, a + 4, v - 2, 1, 6, C.manteiga); }
        });
      }
    },
    team: {
      qualidade: ['Engenheiro de Dados', C.manteiga, '4 células vazias e 1 linha repetida neste exemplo.'],
      anomalias: ['Detector de Anomalias', C.goiaba, '2 linhas fora do padrão. Ele aponta o que conferir, sem afirmar que é erro.'],
      modelos: ['Engenheiro de ML', C.menta, 'neste exemplo, a floresta aleatória superou a linha de base.']
    },
    job: null, paper: 0,
    act(k, st) {
      if (this.job) return;
      this.job = { k, t: 0, phase: 'go' }; this.shown = null; this.grow = 0; this.paper = 0;
      st.say(`O orquestrador chamou o ${this.team[k][0]}.`);
    },
    step(dt, st) {
      if (this.shown && this.grow < 1) this.grow = Math.min(1, this.grow + dt * 1.8);
      if (this.shown && this.paper < 1) this.paper = Math.min(1, this.paper + dt * 1.4);
      const j = this.job; if (!j) return;
      j.t += dt;
      if (j.phase === 'go' && j.t > .9) { j.phase = 'work'; j.t = 0; }
      else if (j.phase === 'work' && j.t > .8) { j.phase = 'back'; j.t = 0; }
      else if (j.phase === 'back' && j.t > .8) {
        this.job = null; this.shown = j.k; window.Som?.toque(780);
        st.say(`${this.team[j.k][0]}: ${this.team[j.k][2]}`);
      }
    },
    draw(g, w, t) {
      R(g, 0, 0, w, H, '#0b3a43');
      for (let i = 0; i < w / 9; i++) { const x = (i * i * 17 + i * 53) % w, y = (i * i * 7 + i * 31) % 61; R(g, x, y + 4, 1, 1, i % 4 ? '#2a6670' : C.menta); }
      ground(g, w, '#072a31', '#0b3a43');
      const s = this.size(w);
      this.drawSheet(g, s); this.drawChart(g, s);
      // os três especialistas da cena
      const j = this.job, step = w < 210 ? 21 : 24, spot = {};
      Object.entries(this.team).forEach(([k, [, tint]], i) => {
        const x = spot[k] = s.cx + (i - 1) * step, on = j?.k === k, busy = on && j.phase === 'work', bob = busy ? Math.round(Math.sin(j.t * 26)) : 0;
        box(g, x - 8, F - 13, 16, 13, tint); R(g, x - 2, F - 15, 4, 3, K);
        box(g, x - 8, F - 27 + bob, 16, 13, C.papel); R(g, x - 6, F - 25 + bob, 12, 8, C.petroleo);
        const ec = on ? C.manteiga : C.menta, eh = !on && (t + i * 1.3) % 4 < .12 ? 1 : 3;
        R(g, x - 4, F - 23 + bob, 2, eh, ec); R(g, x + 2, F - 23 + bob, 2, eh, ec);
        R(g, x, F - 30 + bob, 1, 3, K); R(g, x - 1, F - 32 + bob, 3, 2, on ? C.manteiga : C.aco);
        if (i === 0) [0, 1].forEach(r => [0, 1, 2].forEach(c => R(g, x - 4 + c * 3, F - 9 + r * 3, 2, 2, r && c === 1 ? C.papel : K)));
        if (i === 1) { R(g, x - 3, F - 10, 5, 1, K); R(g, x - 3, F - 6, 5, 1, K); R(g, x - 4, F - 9, 1, 3, K); R(g, x + 2, F - 9, 1, 3, K); R(g, x + 3, F - 5, 2, 2, K); }
        if (i === 2) [3, 5, 7].forEach((h, n) => R(g, x - 4 + n * 3, F - 3 - h, 2, h, K));
      });
      // o relatório sai da impressora
      const px = s.chart + Math.round(s.pw * .62);
      if (this.paper) {
        const ph = Math.round(17 * this.paper); box(g, px - 7, F - 13 - ph, 14, ph + 4, C.papel);
        [0, 1, 2].forEach(i => { if (ph > 6 + i * 4) R(g, px - 4, F - 10 - ph + i * 4, i === 2 ? 5 : 8, 1, i ? K : this.team[this.shown][1]); });
      }
      box(g, px - 12, F - 13, 24, 13, C.lilas); R(g, px - 9, F - 11, 18, 2, K); R(g, px + 6, F - 5, 3, 2, j ? C.manteiga : C.folha);
      // dados em trânsito: planilha, especialista, painel
      if (j && j.phase !== 'work') for (let i = 0; i < 4; i++) {
        const p = clamp(j.t / .6 - i * .16, 0, 1); if (p <= 0 || p >= 1) continue;
        const go = j.phase === 'go', a = go ? s.sheet + s.pw - 6 : spot[j.k], b = go ? spot[j.k] : s.chart + 8;
        box(g, lerp(a, b, p) - 2, lerp(go ? 30 : F - 30, go ? F - 30 : 30, p) - Math.sin(p * Math.PI) * 14, 5, 5, go ? C.papel : this.team[j.k][1]);
      }
      // Arthur, na frente da planilha
      g.drawImage(Sprite.frame(j?.phase === 'go' && j.t < .5 ? 'wave1' : t % 3.6 < .13 ? 'blink' : 'lookR', false, true), s.sheet + Math.round(s.pw * .4) - 20, F - 40);
    }
  };

  const all = { synapse, pet, exchange, jarvis, datamind };
  document.querySelectorAll('[data-scene]').forEach(el => new Stage(el, all[el.dataset.scene]));
})();
