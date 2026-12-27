'use strict';
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Detalhes dos projetos ---------- */
  const PROJETOS = {
    synapse: {
      titulo: 'Synapse',
      video: { src: './assets/demos/home-credit.mp4', capa: './assets/demos/home-credit.jpg', w: 1284, h: 720, post: 'https://www.linkedin.com/feed/update/urn:li:activity:7493019795823476736/' },
      passos: [
        ['Chega a pergunta', 'O Concierge recebe a pergunta e o identificador do cliente.'],
        ['O Concierge delega', 'O Google ADK aciona Bureau, Pagamentos, Cartão ou Contratos, conforme o assunto.'],
        ['As ferramentas calculam', 'Funções em Python fazem os joins, as agregações e os indicadores com Pandas.'],
        ['A resposta volta estruturada', 'Schemas Pydantic validam o JSON antes da consolidação.']
      ],
      aprendi: ['Separar o cálculo dos indicadores da interpretação do modelo deixa o fluxo previsível.', 'Contratos de saída bem definidos evitam que um agente quebre o outro.', 'Agente com papel pequeno e claro é mais fácil de testar.']
    },
    pet: {
      titulo: 'Inspeção de garrafas PET',
      passos: [
        ['A câmera captura', 'Fixada na esteira, ela envia os quadros para o programa em Python.'],
        ['O modelo analisa', 'O YOLO, treinado com mais de 200 imagens anotadas no Roboflow, procura tampa e rótulo.'],
        ['O programa decide', 'Sem tampa ou sem rótulo, a garrafa é marcada como irregular.'],
        ['O CLP descarta', 'O CLP Omron recebe o sinal e aciona o mecanismo que tira a garrafa da linha.']
      ],
      aprendi: ['Acertar a detecção não basta: o descarte precisa acontecer no momento certo da esteira.', 'Mais de 50 testes foram necessários para sincronizar software e mecânica.', 'Dá para ligar um modelo em Python a um equipamento de chão de fábrica.']
    },
    exchange: {
      titulo: 'SENAI Exchange',
      video: { src: './assets/demos/senai-exchange.mp4', capa: './assets/demos/senai-exchange.jpg', w: 1572, h: 720, post: 'https://www.linkedin.com/feed/update/urn:li:activity:7473764030248120320/' },
      passos: [
        ['O aluno usa o site', 'Interface em HTML, CSS e JavaScript, que conversa com a API por Fetch.'],
        ['O Spring Boot responde', 'APIs REST organizadas em MVC, com autenticação e regras de troca.'],
        ['O JPA traduz', 'Spring Data JPA e Hibernate ligam as classes Java às tabelas.'],
        ['O PostgreSQL guarda', 'Anúncios, propostas e mensagens em um modelo relacional, com o banco rodando em Docker.']
      ],
      aprendi: ['Uma boa modelagem no começo economiza retrabalho na API.', 'Uma proposta de troca tem estados, e o banco precisa refletir cada um deles.', 'Docker Compose deixa a equipe inteira com o mesmo ambiente.']
    },
    jarvis: {
      titulo: 'J.A.R.V.I.S.',
      passos: [
        ['Ouve', 'O microfone calibra o ruído do ambiente e fica em escuta contínua.'],
        ['Entende', 'O texto reconhecido é comparado com palavras-chave para descobrir a ação.'],
        ['Fecha o microfone', 'Um threading.Event bloqueia a escuta enquanto ele fala, para evitar eco.'],
        ['Age e responde', 'Executa a ação no Windows e responde com voz neural do Edge TTS.']
      ],
      aprendi: ['Interface, áudio e automação precisam rodar em threads separadas para nada travar.', 'NumPy resolve bem a detecção de palmas, analisando os picos de amplitude.', 'Ter o teclado como alternativa salva quando o microfone falha.']
    },
    datamind: {
      titulo: 'DataMind AI',
      passos: [
        ['Entra a planilha', 'CSV, XLSX, Parquet ou JSON. Cada coluna ganha um perfil logo depois do envio.'],
        ['O orquestrador planeja', 'Um agente do Google ADK transforma a pergunta em um plano, que só pode usar ferramentas cadastradas.'],
        ['O Python calcula', 'Pandas, SciPy e scikit-learn executam cada etapa, e dá para acompanhar tudo ao vivo.'],
        ['Os agentes explicam', 'Cada especialista interpreta o resultado da sua área, e o relatório final sai em PDF.']
      ],
      aprendi: ['Separar quem calcula de quem explica deixa a resposta fácil de conferir.', 'Com um plano por regras como alternativa, a análise roda mesmo sem uma chave de LLM.', 'Salvar cada limpeza como uma nova versão mantém os dados originais intactos.']
    }
  };
  const dlg = $('#detalhe'), corpo = $('#detalhe-corpo');
  function abrir(id, ver) {
    const p = PROJETOS[id]; if (!p) return;
    $('#detalhe-titulo').textContent = p.titulo; corpo.replaceChildren();
    if (p.video) {
      const v = make('video', { controls: true, playsInline: true, preload: 'none', poster: p.video.capa, src: p.video.src, width: p.video.w, height: p.video.h });
      v.setAttribute('aria-label', `Demonstração do ${p.titulo}`);
      const aviso = make('p', { hidden: true }, 'O vídeo não abriu aqui. ', make('a', { href: p.video.post, target: '_blank', rel: 'noopener noreferrer', textContent: 'Assista no LinkedIn' }), '.');
      v.addEventListener('error', () => { if (v.hasAttribute('src')) aviso.hidden = false; });
      corpo.append(v, aviso);
    }
    corpo.append(make('h3', { textContent: 'Como funciona' }), make('ol', { className: 'passos' }, ...p.passos.map(([a, b]) => make('li', {}, make('strong', { textContent: a }), make('span', { textContent: b })))),
      make('h3', { textContent: 'O que aprendi' }), make('ul', { className: 'aprendi' }, ...p.aprendi.map(t => make('li', { textContent: t }))));
    dlg.showModal(); dlg.scrollTop = 0; document.documentElement.classList.add('travado');
    if (ver === 'demo') corpo.querySelector('video')?.play().catch(() => {});
  }
  $$('[data-projeto]').forEach(b => b.addEventListener('click', () => abrir(b.dataset.projeto, b.dataset.ver)));
  $('[data-fechar]').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { const v = corpo.querySelector('video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } document.documentElement.classList.remove('travado'); });

  /* ---------- Caminho do documento ---------- */
  const ETAPAS = [
    ['Projuris', 'Os documentos chegam', 'Contrato, proposta e aditivos anteriores são buscados na plataforma jurídica Projuris.', 'Implementei esta integração e a ingestão dos documentos.'],
    ['Leitura', 'O texto vira trechos', 'O conteúdo é extraído, dividido em partes e guardado com a referência do contrato de origem.', 'Implementei os testes e a avaliação da qualidade dos documentos processados.'],
    ['Busca', 'O contexto certo aparece', 'Uma busca vetorial no PostgreSQL com pgvector encontra as cláusulas que importam para aquele aditivo.', 'Participei da construção do mecanismo de RAG.'],
    ['Minuta', 'O rascunho é escrito', 'O agente monta uma minuta editável a partir dos trechos recuperados.', 'Atuei na geração das minutas junto com a equipe.'],
    ['Advogado', 'Uma pessoa decide', 'A revisão jurídica é obrigatória. O agente não aprova contrato nenhum e não substitui o parecer do advogado.', '']
  ];
  const lista = $('.etapas'), painel = $('#etapa-painel');
  function etapa(i, foco) {
    [...lista.children].forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; b.classList.toggle('feita', n < i); });
    const [, t, d, meu] = ETAPAS[i];
    painel.children[0].textContent = t; painel.children[1].textContent = d; painel.children[2].textContent = meu; painel.children[2].hidden = !meu;
    painel.setAttribute('aria-labelledby', `etapa-${i}`); lista.style.setProperty('--i', i);
    if (foco) lista.children[i].focus();
  }
  ETAPAS.forEach(([nome], i) => {
    const b = make('button', { type: 'button', id: `etapa-${i}` }, make('span', { textContent: nome }));
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'etapa-painel');
    b.addEventListener('click', () => { etapa(i); window.Som?.toque(400 + i * 90); });
    b.addEventListener('keydown', e => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ETAPAS.length - 1 }[e.key]; if (n !== undefined) { e.preventDefault(); etapa((n + ETAPAS.length) % ETAPAS.length, true); } });
    lista.append(b);
  });
  etapa(0);

  /* ---------- Ferramentas x lugares ---------- */
  const LUGARES = { rp: ['2RP Net', 'Agente para o jurídico do Digio'], syn: ['Synapse', 'Agentes para análise de crédito'], pet: ['Inspeção PET', 'TCC de Mecatrônica'], exc: ['SENAI Exchange', 'Projeto Integrador de ADS'], jar: ['J.A.R.V.I.S.', 'Assistente por voz'], cur: ['Cursos', 'Google Cloud e Hashtag'] };
  const GRUPOS = [
    ['Linguagens', { Python: 'rp syn pet jar', Java: 'exc', SQL: 'rp exc', JavaScript: 'exc', 'HTML e CSS': 'exc' }],
    ['IA e dados', { RAG: 'rp', pgvector: 'rp', 'Google ADK': 'syn', Pandas: 'syn', Pydantic: 'syn', YOLO: 'pet', Roboflow: 'pet', BigQuery: 'cur', n8n: 'cur' }],
    ['Back-end e bancos', { FastAPI: 'rp', PostgreSQL: 'rp exc', 'Spring Boot': 'exc', 'Spring Data JPA': 'exc', 'APIs REST': 'rp exc' }],
    ['Infra e automação', { Docker: 'rp exc', Kubernetes: 'rp', 'Google Cloud': 'cur', 'CLP Omron': 'pet', 'Edge TTS': 'jar', Git: 'syn exc jar' }]
  ];
  const ladoA = $('.mapa-ferramentas'), ladoB = $('.mapa-lugares'), chips = [], places = [];
  let fixo = null;
  const usa = (chip, id) => chip.dataset.em.split(' ').includes(id);
  function pinta(src) {
    const s = src || fixo; $('#mapa').classList.toggle('filtrado', !!s);
    chips.forEach(c => c.classList.toggle('on', !!s && (s === c || (s.dataset.id && usa(c, s.dataset.id)))));
    places.forEach(p => p.classList.toggle('on', !!s && (s === p || (s.dataset.em && usa(s, p.dataset.id)))));
  }
  function ligar(b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pinta(b); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pinta(); });
    b.addEventListener('click', () => {
      fixo = fixo === b ? null : b; [...chips, ...places].forEach(x => x.setAttribute('aria-pressed', x === fixo)); pinta(); window.Som?.toque(560);
      if (fixo?.dataset.em) window.Buddy?.say(`${b.textContent}: ${b.dataset.em.split(' ').map(i => LUGARES[i][0]).join(', ')}.`, 3200);
    });
    return b;
  }
  GRUPOS.forEach(([nome, itens]) => {
    const ul = make('ul');
    Object.entries(itens).forEach(([t, em]) => { const b = ligar(make('button', { type: 'button', textContent: t })); b.dataset.em = em; chips.push(b); ul.append(make('li', {}, b)); });
    ladoA.append(make('div', {}, make('h3', { textContent: nome }), ul));
  });
  Object.entries(LUGARES).forEach(([id, [n, d]]) => { const b = ligar(make('button', { type: 'button' }, make('strong', { textContent: n }), make('span', { textContent: d }))); b.dataset.id = id; places.push(b); ladoB.append(b); });

  /* ---------- Linha do tempo, de jan/2024 a dez/2027 ---------- */
  const hoje = new Date(), mes = Math.max(26, Math.min(48, (hoje.getFullYear() - 2024) * 12 + hoje.getMonth() + hoje.getDate() / 31));
  const pc = m => (m / 48 * 100).toFixed(2) + '%';
  const tempo = $('#linha-tempo');
  const faixa = (cls, nome, quando, a, b, prev) => {
    const barra = make('span', { className: `barra ${cls}` }); barra.style.left = pc(a); barra.style.width = pc(b - a);
    const t = make('span', { className: 'pista' }, barra);
    if (prev) { const p = make('span', { className: `barra prev ${cls}` }); p.style.left = pc(b); p.style.width = pc(prev - b); t.append(p); }
    return make('div', { className: 'faixa' }, make('p', {}, make('strong', { textContent: nome }), make('span', { textContent: quando })), t);
  };
  const marco = make('span', { className: 'hoje' }, make('span', { textContent: 'Hoje' })); marco.style.setProperty('--m', mes / 48);
  tempo.append(
    make('div', { className: 'anos' }, ...[2024, 2025, 2026, 2027].map(a => make('span', { textContent: a }))),
    faixa('meca', 'Técnico em Mecatrônica', 'SENAI Sorocaba, 2024 a 2025', 0, 24),
    faixa('ads', 'Tecnólogo em ADS', 'Faculdade SENAI Sorocaba, até dezembro de 2027', 24, mes, 48),
    faixa('rp', 'Estágio em Data & AI', '2RP Net, desde março de 2026', 26, mes), marco);

  /* ---------- Retrato que vira pixel ---------- */
  const ret = $('#retrato'), img = ret.querySelector('img'), rc = ret.querySelector('canvas'), rg = rc.getContext('2d');
  let passo = 0, alvo = 0, rodando = false;
  const RES = [0, 72, 48, 34, 24, 18];
  function mosaico() {
    const n = RES[passo];
    rc.style.opacity = n ? 1 : 0;
    if (n) { const h = Math.round(n * 520 / 432), t = document.createElement('canvas'); t.width = n; t.height = h; const tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(img, 0, 0, n, h); rg.imageSmoothingEnabled = false; rg.drawImage(t, 0, 0, 432, 520); }
  }
  function anda() { if (passo === alvo) { rodando = false; return; } passo += Math.sign(alvo - passo); if (calm.matches) passo = alvo; mosaico(); setTimeout(anda, 70); }
  function ir(a) { alvo = a; if (!rodando && img.complete && img.naturalWidth) { rodando = true; anda(); } }
  ret.addEventListener('click', () => { const on = ret.getAttribute('aria-pressed') !== 'true'; ret.setAttribute('aria-pressed', on); ir(on ? 4 : 0); window.Som?.toque(on ? 300 : 600); });
  const chega = () => { passo = 5; mosaico(); new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(() => ir(0), 250); } }, { threshold: .5 }).observe(ret); };
  if (!calm.matches) img.complete && img.naturalWidth ? chega() : img.addEventListener('load', chega, { once: true });

  /* ---------- Miudezas ---------- */
  $('#copiar').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText('afaria2612@gmail.com'); b.textContent = 'E-mail copiado'; window.Buddy?.say('Copiado! Vou esperar sua mensagem.', 3000); }
    catch { b.textContent = 'Selecione o e-mail acima'; }
    setTimeout(() => { b.textContent = 'Copiar e-mail'; }, 2400);
  });
  $('#som').addEventListener('click', e => { const s = window.Som; s.on = !s.on; e.currentTarget.setAttribute('aria-pressed', s.on); e.currentTarget.textContent = s.on ? 'Desligar som' : 'Ligar som'; s.toque(520, 880, .14); });
})();
