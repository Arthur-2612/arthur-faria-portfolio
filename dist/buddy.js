'use strict';
/*
  O letreiro ARTHUR (blocos que reagem ao ponteiro) e o personagem que anda
  sobre ele e, depois do topo, sobre a barra de navegação.
*/
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pointer = { x: -999, y: -999, seen: false };
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = e.pointerType === 'mouse'; }, { passive: true });

  /* Efeitos sonoros curtos, desligados por padrão */
  const Som = window.Som = {
    on: false, ctx: null,
    toque(f, f2 = f, d = .07) {
      if (!this.on) return;
      this.ctx ||= new AudioContext();
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), n = this.ctx.currentTime;
      o.type = 'square'; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + d);
      g.gain.setValueAtTime(.035, n); g.gain.exponentialRampToValueAtTime(.0001, n + d);
      o.connect(g).connect(this.ctx.destination); o.start(n); o.stop(n + d);
    }
  };

  /* ---------- Letreiro ---------- */
  const FONT = {
    A: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX'],
    R: ['XXXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XXXXXXX.', 'XXXXXXX.', 'XX...XX.', 'XX....XX', 'XX....XX'],
    T: ['XXXXXXXX', 'XXXXXXXX', '...XX...', '...XX...', '...XX...', '...XX...', '...XX...', '...XX...', '...XX...'],
    H: ['XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX'],
    U: ['XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.']
  };
  // Sobrenome: mesma grade de blocos, traço de um bloco só. Fecha as mesmas 53 colunas.
  const THIN = {
    F: ['XXXX', 'X...', 'XXX.', 'X...', 'X...'], A: ['.XX.', 'X..X', 'XXXX', 'X..X', 'X..X'], R: ['XXX.', 'X..X', 'XXX.', 'X.X.', 'X..X'],
    I: ['X', 'X', 'X', 'X', 'X'], E: ['XXXX', 'X...', 'XXX.', 'X...', 'XXXX'], S: ['.XXX', 'X...', '.XX.', '...X', 'XXX.'],
    L: ['X...', 'X...', 'X...', 'X...', 'XXXX'], V: ['X...X', 'X...X', 'X...X', '.X.X.', '..X..'], ' ': ['.', '.', '.', '.', '.']
  };
  const INK = [6, 41, 47], HOT = [[255, 111, 125], [31, 148, 104], [138, 127, 208], [245, 208, 111]];

  const sign = {
    el: document.querySelector('#letreiro'), cells: [], cols: 53, rows: 16, B: 20, awake: true, waves: [],
    init() {
      this.canvas = this.el.querySelector('canvas'); this.g = this.canvas.getContext('2d');
      [...'ARTHUR'].forEach((ch, i) => FONT[ch].forEach((row, y) => [...row].forEach((c, x) => {
        if (c === 'X') this.cells.push({ x: i * 9 + x, y, heat: 0, hot: HOT[(x * 7 + y * 3 + i * 5) % 4] });
      })));
      let at = 0;
      [...'FARIA E SILVA'].forEach(ch => {
        THIN[ch].forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') this.cells.push({ x: at + x, y: 11 + y, heat: 0, hot: HOT[(at + x * 3 + y) % 4] }); }));
        at += THIN[ch][0].length + 1;
      });
      this.press = new Float32Array(this.cols);
      const top = new Set(this.cells.filter(c => c.y === 0).map(c => c.x));
      this.tops = [];
      for (let x = 0; x < this.cols; x++) if (top.has(x)) { const l = this.tops.at(-1); if (l && l[1] === x) l[1] = x + 1; else this.tops.push([x, x + 1]); }
      new ResizeObserver(() => this.fit()).observe(this.el); addEventListener('resize', () => this.fit()); this.fit();
      const wake = () => { this.awake = true; };
      this.el.addEventListener('pointermove', wake); this.el.addEventListener('pointerleave', wake);
      this.el.addEventListener('pointerdown', e => { const r = this.rect(); this.waves.push({ x: (e.clientX - r.left) / this.B, y: (e.clientY - r.top) / this.B, t: 0 }); this.awake = true; Som.toque(300, 620, .12); });
    },
    fit() {
      const w = this.el.clientWidth, d = Math.min(3, devicePixelRatio || 1);
      const full = w / this.cols, room = (innerHeight - (innerHeight > 760 ? (innerWidth < 1240 ? 505 : 470) : 412)) / this.rows; // em tela baixa o letreiro encolhe
      this.B = Math.max(5, Math.floor((innerWidth > 1000 ? clamp(room, full * .6, full) : full) * d) / d); this.d = d;
      this.pad = this.B; // folga para os blocos afundarem
      this.canvas.width = Math.round((this.cols * this.B) * d); this.canvas.height = Math.round((this.rows * this.B + this.pad) * d);
      this.canvas.style.width = this.canvas.width / d + 'px'; this.canvas.style.height = this.canvas.height / d + 'px';
      this.awake = true;
    },
    rect() { return this.canvas.getBoundingClientRect(); },
    // trechos onde dá para pisar, em px relativos ao letreiro
    platforms(minGap) {
      const out = [];
      this.tops.forEach(([a, b]) => { const l = out.at(-1); a *= this.B; b *= this.B; if (l && a - l.b < minGap) l.b = b; else out.push({ a, b }); });
      return out;
    },
    stomp(x, force) { const c = Math.round(x / this.B); for (let i = c - 2; i <= c + 2; i++) if (i >= 0 && i < this.cols) this.press[i] = Math.max(this.press[i], force * (1 - Math.abs(i - c) * .25)); this.awake = true; },
    draw(dt) {
      if (!this.awake) return;
      const r = this.rect(); if (r.bottom < 0) return;
      const px = pointer.seen ? (pointer.x - r.left) / this.B : -99, py = pointer.seen ? (pointer.y - r.top) / this.B : -99;
      let busy = this.waves.length > 0;
      for (let i = 0; i < this.cols; i++) { this.press[i] *= Math.pow(.004, dt); if (this.press[i] < .01) this.press[i] = 0; else busy = true; }
      this.waves.forEach(w => { w.t += dt * 26; }); this.waves = this.waves.filter(w => w.t < 60);
      const g = this.g, B = this.B * this.d; g.clearRect(0, 0, this.canvas.width, this.canvas.height);
      for (const c of this.cells) {
        let want = clamp(1.25 - Math.hypot(c.x + .5 - px, c.y + .5 - py) / 3.4, 0, 1);
        for (const w of this.waves) want = Math.max(want, clamp(1 - Math.abs(Math.hypot(c.x + .5 - w.x, c.y + .5 - w.y) - w.t) / 2.4, 0, 1));
        c.heat += (want - c.heat) * Math.min(1, dt * (want > c.heat ? 22 : 5));
        if (c.heat < .01) c.heat = 0; else busy = true;
        const h = c.heat, k = h > .38 ? 1 : 0, inset = Math.round(h * B * .13);
        g.fillStyle = `rgb(${INK.map((v, i) => Math.round(lerp(v, c.hot[i], k))).join()})`;
        g.fillRect(Math.round(c.x * B) + inset, Math.round((c.y + (c.y < 9 ? this.press[c.x] * .8 : 0)) * B) + inset, Math.round((c.x + 1) * B) - Math.round(c.x * B) - inset * 2, Math.round((c.y + 1) * B) - Math.round(c.y * B) - inset * 2);
      }
      this.awake = busy;
    }
  };
  sign.init();

  /* ---------- Chão: navegação e progresso ---------- */
  const strip = document.querySelector('#chao'), links = [...strip.querySelectorAll('a')], walked = strip.querySelector('.trilha-feita');
  const stops = links.map(a => ({ a, el: document.querySelector(a.hash), name: a.hash.slice(1) }));
  let layout = [];
  function measure() {
    layout = stops.map(s => { const r = s.a.getBoundingClientRect(); return { ...s, top: s.name === 'inicio' ? 0 : s.el.getBoundingClientRect().top + scrollY - innerHeight * .45, cx: r.width ? r.left + r.width / 2 : 26 }; });
    const end = document.documentElement.scrollHeight - innerHeight;
    layout.at(-1).top = Math.min(layout.at(-1).top, end - 4);
  }
  let here = null;
  function progress() {
    let i = 0; while (i < layout.length - 1 && scrollY >= layout[i + 1].top) i++;
    const a = layout[i], b = layout[i + 1];
    if (a.name !== here) {
      here = a.name;
      stops.forEach(s => s.name === here ? s.a.setAttribute('aria-current', 'true') : s.a.removeAttribute('aria-current'));
      buddy.arrive(here);
    }
    return b ? lerp(a.cx, b.cx, clamp((scrollY - a.top) / (b.top - a.top), 0, 1)) : a.cx;
  }

  /* ---------- Personagem ---------- */
  const LINES = {
    inicio: 'Oi! Eu sou o Arthur. Que bom que você veio.',
    projetos: 'Pode mexer nas cenas. Todas funcionam!',
    trabalho: 'É aqui que eu trabalho hoje.',
    ferramentas: 'Toque numa ferramenta para ver onde usei.',
    trajetoria: 'Da bancada de mecatrônica para o código.',
    contato: 'Valeu pela visita! Leva meu currículo?'
  };
  const POKES = ['Opa!', 'Dá para me arrastar, sabia?', 'Comecei programando CLP.', 'Hoje o assunto é RAG e agentes.', 'Faz cócegas!', 'Quer ver um projeto rodando? Tem vídeo.'];

  const el = document.querySelector('#boneco'), cv = el.querySelector('canvas'), g = cv.getContext('2d'), say = document.querySelector('#fala');
  cv.width = Sprite.W; cv.height = Sprite.H;
  const darks = [...document.querySelectorAll('[data-dark]')];

  let ctl = null;
  const controls = () => (ctl ||= [...document.querySelectorAll('main a, main button, footer a, footer button')]);

  const buddy = {
    zone: 'letras', x: 0, y: 0, dir: 1, scale: 3, dist: 0, pose: 'idle', poseT: 0, idleT: 0, nextWander: 0, target: null,
    jump: null, vy: 0, carry: false, shown: '', told: new Set(), pokes: 0, resting: false, ready: false,
    sizes() { const w = innerWidth; const h = innerHeight; return { letras: w >= 1000 && h > 720 ? 4 : 3, chao: w >= 1000 && h > 720 ? 3 : 2 }; },
    base() { if (this.zone === 'letras') { const r = sign.rect(); return { x: r.left, y: r.top }; } return { x: 0, y: strip.getBoundingClientRect().top }; },
    foot() { return 10 * this.scale; },
    platforms() { return sign.platforms(this.foot() * 1.6); },
    speak(text, ms = innerWidth < 640 ? 2800 : 4200) {
      say.textContent = text; say.classList.add('on'); clearTimeout(this.sayT);
      this.sayT = setTimeout(() => say.classList.remove('on'), ms);
    },
    act(pose, secs) { this.pose = pose; this.poseT = secs; },
    arrive(name) {
      if (!this.ready || this.told.has(name)) return;
      this.told.add(name); clearTimeout(this.arrT);
      this.arrT = setTimeout(() => { if (here === name) { this.speak(LINES[name]); if (!this.jump) this.act(name === 'contato' ? 'paper' : 'wave', 2.4); } else this.told.delete(name); }, 650);
    },
    start() {
      this.scale = this.sizes()[this.zone = scrollY > innerHeight * .35 ? 'chao' : 'letras'];
      if (this.zone === 'chao') { this.x = this.goal(); this.ready = true; return; }
      const p = this.platforms()[0];
      this.x = (p.a + p.b) / 2;
      if (calm.matches) { this.x = this.goalLetters(2); this.ready = true; this.hello(); return; }
      this.y = -(sign.rect().top + 200); this.vy = 200; this.falling = true; this.intro = true;
    },
    goalLetters(i) { const [a, b] = sign.tops[i]; return (a + b) / 2 * sign.B; }, // centro de cada topo; 2 é o T
    hello() { this.told.add('inicio'); this.zone === 'letras' ? this.speak(LINES.inicio, 5200) : this.speak('Oi! Eu sou o Arthur.', 2400); this.act('wave', 3.4); },
    goal() { return progress(); },
    leap(to, h, dur, done) { this.jump = { x0: this.x, y0: this.y, x1: to, h, dur, t: 0, done, s0: this.scale, s1: this.sizes()[this.zone] }; this.dir = to >= this.x ? 1 : -1; Som.toque(260, 560, .13); },
    move(zone) { // troca de chão com um salto
      say.classList.remove('on');
      const a = this.base(); const sx = a.x + this.x, sy = a.y + this.y;
      this.zone = zone; const b = this.base(); this.x = sx - b.x; this.y = sy - b.y; this.target = null; this.pose = 'idle'; this.poseT = 0;
      if (calm.matches) { this.y = 0; this.scale = this.sizes()[zone]; this.x = zone === 'chao' ? this.goal() : this.goalLetters(2); return; }
      const to = zone === 'chao' ? clamp(this.goal(), 40, innerWidth - 40) : this.goalLetters(2);
      this.leap(to, 90, .62, () => { if (zone === 'letras') sign.stomp(this.x, 1); });
    },
    step(dt) {
      const s = this.sizes();
      if (this.carry) return;
      const top = sign.rect().top, need = 43 * s.letras;
      if (!this.jump && !this.falling) {
        if (this.zone === 'letras' && top < need * .55) this.move('chao');
        else if (this.zone === 'chao' && top > need * .8 && this.ready) this.move('letras');
      }
      if (this.jump) {
        const j = this.jump; j.t = Math.min(1, j.t + dt / j.dur);
        this.x = lerp(j.x0, j.x1, j.t); this.y = lerp(j.y0, 0, j.t) - Math.sin(j.t * Math.PI) * j.h; this.scale = lerp(j.s0, j.s1, j.t);
        if (j.t === 1) { this.y = 0; this.scale = j.s1; this.jump = null; j.done?.(); Som.toque(150, 90, .06); }
        return;
      }
      if (this.falling) {
        this.vy += 2600 * dt; this.y += this.vy * dt;
        if (this.y >= 0) {
          this.y = 0; this.falling = false; Som.toque(150, 80, .08);
          if (this.zone === 'letras') {
            sign.stomp(this.x, 1.4);
            const p = this.platforms(), q = p.find(q => this.x >= q.a && this.x <= q.b) || p.reduce((m, q) => Math.abs((q.a + q.b) / 2 - this.x) < Math.abs((m.a + m.b) / 2 - this.x) ? q : m);
            const nx = clamp(this.x, q.a + 4, q.b - 4); if (Math.abs(nx - this.x) > 6) this.leap(nx, 30, .3, () => sign.stomp(nx, .8));
          }
          if (this.intro) { this.target = this.goalLetters(2); }
        }
        return;
      }
      this.scale = s[this.zone];
      if (this.resting) { this.pose = 'type'; this.poseT = 1; if (this.zone === 'chao') this.x = clamp(this.goal(), 40, innerWidth - 40); return; }

      let to = this.zone === 'chao' ? clamp(this.goal(), 24 * this.scale * .6, innerWidth - 24 * this.scale * .6) : this.target;
      if (calm.matches) { if (this.zone === 'chao') this.x = to; this.poseT = Math.max(0, this.poseT - dt); if (!this.poseT) this.pose = 'idle'; return; }
      const d = to == null ? 0 : to - this.x;
      if (Math.abs(d) > 3 && !(this.poseT > 0 && this.zone === 'letras')) {
        const v = this.zone === 'chao' ? clamp(Math.abs(d) * 3.2, 70, 900) : clamp(sign.B * 9, 60, 210);
        this.dir = Math.sign(d); this.pose = 'walk'; this.poseT = 0; this.idleT = 0;
        const stepX = Math.min(Math.abs(d), v * dt) * this.dir;
        if (this.zone === 'letras') {
          const p = this.platforms(), i = Math.max(0, p.findIndex(q => this.x >= q.a - 6 && this.x <= q.b + 6)), q = p[i], n = p[i + this.dir];
          const m = Math.min(10, (q.b - q.a) / 2 - 1), edge = this.dir > 0 ? q.b - m : q.a + m;
          if (n && (this.dir > 0 ? this.x + stepX >= edge && to > q.b : this.x + stepX <= edge && to < q.a)) {
            const m2 = Math.min(10, (n.b - n.a) / 2 - 1), land = this.dir > 0 ? n.a + m2 : n.b - m2;
            this.leap(land, 14 + Math.abs(land - this.x) * .28, .2 + Math.abs(land - this.x) / 620, () => sign.stomp(this.x, 1)); return;
          }
        }
        this.x += stepX; this.dist += Math.abs(stepX);
        if (this.zone === 'letras') { const c = Math.floor(this.dist / (11 * this.scale)); if (c !== this.lastStep) { this.lastStep = c; sign.stomp(this.x, .3); } }
      } else {
        if (this.pose === 'walk') this.pose = 'idle';
        if (this.intro) { this.intro = false; this.ready = true; this.target = null; this.hello(); this.nextWander = 7; }
        if (this.poseT > 0) { this.poseT -= dt; if (this.poseT <= 0) this.pose = 'idle'; }
        else {
          this.pose = 'idle'; this.idleT += dt;
          if (this.zone === 'letras') {
            this.target = null; this.nextWander -= dt;
            if (this.nextWander <= 0) {
              this.nextWander = 4 + Math.random() * 4;
              if (Math.random() < .3) this.act('type', 4.5); else this.target = this.goalLetters(Math.floor(Math.random() * sign.tops.length));
            }
          } else if (this.idleT > 6) { this.idleT = 0; Math.random() < .5 ? this.act('type', 5) : this.act('wave', 2); }
        }
      }
    },
    // Se há um botão atrás dele, o clique atravessa; com o mouse em cima, ele fica translúcido.
    avoid(now, cx, fy) {
      if (now - (this.checked || 0) < 120) return; this.checked = now;
      const w = 11 * this.scale, t = fy - Sprite.FOOT * this.scale; let hit = false, over = false;
      if (!this.carry) for (const c of controls()) {
        const r = c.getBoundingClientRect(); if (!r.width || r.bottom < t || r.top > fy || r.right < cx - w || r.left > cx + w) continue;
        hit = true; if (pointer.seen && pointer.x > r.left && pointer.x < r.right && pointer.y > r.top && pointer.y < r.bottom) over = true;
      }
      el.classList.toggle('atravessa', hit); el.classList.toggle('some', over);
    },
    frame(now) {
      if (this.carry || this.jump || this.falling) return 'air';
      const t = now / 1000;
      if (this.pose === 'walk') return 'walk' + (1 + Math.floor(this.dist / (6 * this.scale)) % 4);
      if (this.pose === 'wave') return calm.matches || Math.floor(t * 5) % 2 ? 'wave1' : 'wave2';
      if (this.pose === 'type') return calm.matches || Math.floor(t * 3) % 2 ? 'type1' : 'type2';
      if (this.pose === 'paper') return 'paper';
      if (!calm.matches && t % 3.9 < .13) return 'blink';
      if (pointer.seen) { const r = el.getBoundingClientRect(), dx = pointer.x - (r.left + r.width / 2); if (dx < -70) return 'lookL'; if (dx > 70) return 'lookR'; }
      return !calm.matches && t % 1.8 > 1.2 ? 'breathe' : 'idle';
    },
    render(now) {
      const b = this.base(), s = this.scale, w = Sprite.W * s, h = Sprite.H * s, cx = b.x + this.x, fy = b.y + this.y;
      const f = this.frame(now), flip = this.dir < 0 && f.startsWith('walk');
      const midY = fy - h * .5, dark = darks.some(d => { const r = d.getBoundingClientRect(); return midY > r.top && midY < r.bottom && cx > r.left && cx < r.right; });
      const id = f + flip + dark;
      if (id !== this.shown) { this.shown = id; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(Sprite.frame(f, flip, dark), 0, 0); }
      el.style.width = w + 'px'; el.style.height = h + 'px';
      el.style.transform = `translate(${Math.round(cx - w / 2)}px, ${Math.round(fy - Sprite.FOOT * s)}px)`;
      this.avoid(now, cx, fy);
      // Balão acima da cabeça; sem espaço ali (topo em tela baixa), vai para o lado.
      const head = fy - Sprite.FOOT * s, aside = this.zone === 'letras' && !this.carry && head - 86 < 66;
      say.classList.toggle('lado', aside);
      say.style.maxWidth = aside ? Math.min(300, innerWidth - cx - 21 * s - 12) + 'px' : '';
      if (aside) say.style.transform = `translate(${Math.round(cx + 21 * s)}px, ${Math.round(Math.max(66, head))}px)`;
      else {
        const half = say.offsetWidth / 2, bx = clamp(cx, half + 10, innerWidth - half - 10);
        say.style.transform = `translate(${Math.round(bx - half)}px, ${Math.round(Math.max(6, head - say.offsetHeight - 10))}px)`;
        say.style.setProperty('--bico', clamp(cx - bx + half, 16, half * 2 - 16) + 'px');
      }
      walked.style.width = (this.zone === 'chao' ? cx : 0) + 'px';
    }
  };

  // Clique, teclado e arrastar
  let grab = null;
  el.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, moved: false }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 7) { grab.moved = true; buddy.carry = true; buddy.jump = null; buddy.falling = false; buddy.intro = false; buddy.ready = true; buddy.speak('Ei! Me põe no chão!', 2200); }
    if (grab.moved) { const b = buddy.base(); buddy.x = e.clientX - b.x; buddy.y = Math.min(0, e.clientY - b.y + Sprite.H * buddy.scale * .5); }
  });
  const drop = () => { if (grab?.moved) { buddy.carry = false; buddy.falling = true; buddy.vy = 0; buddy.target = null; buddy.nextWander = 3; buddy.skip = true; } grab = null; };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
  el.addEventListener('click', () => {
    if (buddy.skip) { buddy.skip = false; return; }
    if (buddy.jump || buddy.falling) return;
    buddy.ready = true; buddy.speak(here === 'contato' && buddy.pokes % 2 ? 'Meu e-mail está logo ali!' : POKES[buddy.pokes % POKES.length], 2600); buddy.pokes++;
    if (!calm.matches && !buddy.resting) buddy.leap(buddy.x, 60, .5, () => { if (buddy.zone === 'letras') sign.stomp(buddy.x, 1.2); buddy.act('wave', 1.4); }); else if (!buddy.resting) buddy.act('wave', 1.6);
  });

  const restBtn = document.querySelector('#descanso');
  restBtn.addEventListener('click', () => {
    buddy.resting = !buddy.resting; restBtn.setAttribute('aria-pressed', buddy.resting);
    restBtn.textContent = buddy.resting ? 'Chamar o personagem de volta' : 'Deixar o personagem parado';
    if (!buddy.resting) buddy.act('wave', 1.5);
  });

  window.Buddy = { say: (t, ms) => buddy.speak(t, ms), pose: (p, s) => { if (!buddy.resting) buddy.act(p, s); } };

  addEventListener('resize', measure); addEventListener('load', measure);
  new ResizeObserver(measure).observe(document.body);
  measure(); buddy.start();
  let last = 0;
  requestAnimationFrame(function tick(now) {
    const dt = last ? Math.min(.04, (now - last) / 1000) : 0; last = now;
    if (buddy.zone === 'letras') progress();
    buddy.step(dt); buddy.render(now); sign.draw(dt);
    requestAnimationFrame(tick);
  });
  el.hidden = false;
})();
