// Lo común a las dos cartas: nombre, sobre, aparición de textos y música.
(() => {
  const raiz = document.documentElement;

  // El nombre va al final del enlace: /carta/ross/#Ana  o  #Ana-Sofia
  // Lo que va después de # no se envía al servidor.
  function nombre() {
    let n = '';
    try { n = decodeURIComponent(location.hash.slice(1)); } catch { n = ''; }
    n = n.replace(/[-_+]+/g, ' ').replace(/[^\p{L}\p{M}'’. ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32);
    return n.replace(/(^|\s)\p{Ll}/gu, c => c.toUpperCase());
  }
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Separa un título en palabras para que entren una por una.
  function partir(h) {
    const t = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    t.forEach((p, i) => {
      const s = document.createElement('span');
      s.className = 'pal'; s.style.setProperty('--i', i); s.textContent = p;
      h.append(s, ' ');
    });
  }
  function poner() {
    const n = nombre() || document.body.dataset.muestra || '';
    // data-con="{n}, hola" se usa si hay nombre; si no, queda data-sin.
    document.querySelectorAll('[data-con]').forEach(e => {
      e.dataset.sin ??= e.textContent;
      e.textContent = n ? e.dataset.con.replace('{n}', n) : e.dataset.sin;
      e.classList.toggle('largo', n.length > 11);
    });
    document.querySelectorAll('h1,h2:not([aria-live])').forEach(partir);
    const h = document.querySelector('.hoja');
    if (h) h.textContent = (n || 'Hola') + ',';
  }
  // El sobre: se arma aquí con frente y dorso.
  const sobre = document.getElementById('sobre'), papel = sobre.querySelector('.papel');
  {
    const gira = document.createElement('span'), frente = document.createElement('span'), dorso = document.createElement('span');
    gira.className = 'gira'; frente.className = 'cara frente'; dorso.className = 'cara dorso';
    frente.append(...papel.childNodes);
    dorso.innerHTML = '<span class="hoja"></span><span class="bolsa"></span><span class="solapa"></span><span class="sello"><svg viewBox="0 0 40 40"><path d="M20 30C6 21 9 11 15 11q4 0 5 4 1-4 5-4c6 0 9 10-5 19z" fill="#fff"/></svg></span>';
    gira.append(frente, dorso); papel.append(gira);
  }
  // Pétalos y hojas que caen (portada y despedida).
  const C = window.CARTA, azar = (a, b) => a + Math.random() * (b - a);
  function lluvia(donde, cuantos) {
    if (quieto) return;
    for (let i = 0; i < cuantos; i++) {
      const s = document.createElement('span'), t = azar(9, 17);
      s.className = 'cae'; s.setAttribute('aria-hidden', 'true');
      s.style.cssText = `left:${azar(0, 100)}%;--x:${azar(-80, 80)}px;--r:${azar(200, 700)}deg;animation-duration:${t}s;animation-delay:${-azar(0, t)}s;background:${C.colores[i % C.colores.length]};border-radius:${C.petalo}`;
      donde.append(s);
    }
  }
  lluvia(sobre, 16);
  lluvia(document.getElementById('fin'), 12);
  // Confeti que sale de un elemento.
  C.fiesta = (el, cuantos = 22) => {
    if (quieto || !el.animate) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < cuantos; i++) {
      const s = document.createElement('span'), a = azar(0, 6.28), d = azar(60, 190);
      s.style.cssText = `position:fixed;z-index:7;left:${x}px;top:${y}px;width:13px;height:13px;pointer-events:none;background:${C.colores[i % C.colores.length]};border-radius:${C.petalo}`;
      document.body.append(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 50}px) rotate(${azar(90, 400)}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 130}px) rotate(${azar(300, 800)}deg)`, opacity: 0 }],
        { duration: azar(1100, 1900), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => s.remove();
    }
  };
  poner();
  // Ola arriba de cada sección, con el color de la anterior.
  const partes = [...document.querySelectorAll('main section')];
  partes.forEach((s, i) => {
    if (!i) return;
    const o = document.createElement('span'), antes = partes[i - 1];
    o.className = 'onda'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<svg viewBox="0 0 800 40" preserveAspectRatio="none"><path d="M0 0h800v20q-50 20-100 0t-100 0-100 0-100 0-100 0-100 0-100 0-100 0z"/></svg>';
    o.querySelector('path').style.fill = antes.dataset.pie || getComputedStyle(antes).backgroundColor;
    s.append(o);
  });
  // va: se está viendo (corre su animación). vio: ya se vio una vez.
  const vista = new IntersectionObserver(l => l.forEach(e => {
    e.target.classList.toggle('va', e.isIntersecting);
  }), { rootMargin: '10% 0px' });
  const centro = new IntersectionObserver(l => l.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vio'); centro.unobserve(e.target); }
  }), { rootMargin: '-28% 0px -28% 0px' });
  const titulos = new IntersectionObserver(l => l.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('dicho'); titulos.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  const avance = document.createElement('div');
  avance.id = 'avance'; document.body.append(avance);
  addEventListener('scroll', () => {
    avance.style.transform = `scaleX(${scrollY / Math.max(1, raiz.scrollHeight - innerHeight)})`;
  }, { passive: true });
  addEventListener('hashchange', poner);

  // Textos que aparecen al llegar
  const mira = new IntersectionObserver(l => l.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('ya'); mira.unobserve(e.target); }
  }), { threshold: .2 });

  // Música: se toca con el navegador, no hay archivo ni derechos de terceros.
  const T = window.CARTA.musica;
  let ctx, salida, reloj, paso = 0, sig = 0, suena = false;
  const boton = document.getElementById('musica');
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function nota(m, t, dur, vol, tipo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (tipo === 'sine' ? .5 : .012));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(salida); o.start(t); o.stop(t + dur + .05);
  }
  function agenda() {
    while (sig < ctx.currentTime + .4) {
      const n = T.patron.length, ac = T.acordes[Math.floor(paso / n) % T.acordes.length], i = paso % n;
      if (i === 0) { nota(ac[0] - 12, sig, T.pulso * n * 1.1, .13, 'sine'); nota(ac[1], sig, T.pulso * n * 1.1, .05, 'sine'); }
      const p = T.patron[i];
      if (p !== null) nota(ac[p % ac.length] + 12 * (1 + Math.floor(p / ac.length)), sig, 1.9, .085, 'triangle');
      sig += T.pulso; paso++;
    }
  }
  function musica(si) {
    suena = si;
    boton.setAttribute('aria-pressed', si);
    if (si && !ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ctx = new A(); salida = ctx.createGain(); salida.gain.value = .8;
      const eco = ctx.createDelay(1), vuelta = ctx.createGain(), filtro = ctx.createBiquadFilter();
      eco.delayTime.value = T.pulso * 1.5; vuelta.gain.value = .32; filtro.type = 'lowpass'; filtro.frequency.value = 2400;
      salida.connect(filtro).connect(ctx.destination); filtro.connect(eco).connect(vuelta).connect(eco); vuelta.connect(ctx.destination);
    }
    if (!ctx) return;
    clearInterval(reloj);
    if (si) { ctx.resume(); sig = ctx.currentTime + .1; reloj = setInterval(agenda, 120); }
    else ctx.suspend();
  }
  boton.onclick = () => musica(!suena);
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !suena) return;
    clearInterval(reloj);
    if (document.hidden) ctx.suspend(); else { ctx.resume(); sig = ctx.currentTime + .1; reloj = setInterval(agenda, 120); }
  });

  // Abrir el sobre
  const cuerpo = document.querySelector('main');
  cuerpo.inert = true;
  function abrir(conMusica) {
    if (raiz.classList.contains('abriendo')) return;
    scrollTo(0, 0);
    raiz.classList.add('abriendo');
    const t = quieto ? 0 : 2150;
    if (conMusica) musica(true);
    setTimeout(() => { raiz.classList.add('abierta'); cuerpo.inert = false; }, t);
    setTimeout(() => {
      partes.forEach(e => { vista.observe(e); centro.observe(e); });
      document.querySelectorAll('h1,h2').forEach(e => titulos.observe(e));
      document.querySelectorAll('.ver').forEach(e => mira.observe(e));
      document.querySelector('h1').focus({ preventScroll: true });
    }, t + 450);
  }
  document.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => abrir(b.dataset.abrir === 'musica'));
})();
