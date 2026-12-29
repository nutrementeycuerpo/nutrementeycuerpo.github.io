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
  function poner() {
    const n = nombre() || document.body.dataset.muestra || '';
    // data-con="{n}, hola" se usa si hay nombre; si no, queda data-sin.
    document.querySelectorAll('[data-con]').forEach(e => {
      e.dataset.sin ??= e.textContent;
      e.textContent = n ? e.dataset.con.replace('{n}', n) : e.dataset.sin;
      e.classList.toggle('largo', n.length > 11);
    });
  }
  poner();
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
    if (raiz.classList.contains('abierta')) return;
    scrollTo(0, 0);
    raiz.classList.add('abierta');
    cuerpo.inert = false;
    if (conMusica) musica(true);
    setTimeout(() => {
      document.querySelectorAll('.ver').forEach(e => mira.observe(e));
      document.querySelector('h1').focus({ preventScroll: true });
    }, 900);
  }
  document.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => abrir(b.dataset.abrir === 'musica'));
})();
