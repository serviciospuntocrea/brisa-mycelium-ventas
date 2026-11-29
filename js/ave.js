// Brisa en 3D: la golondrina que acompaña toda la app.
// Vive en una esquina de la ventana o se posa sobre un elemento de la página (anclar).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const GESTOS = ['saludar', 'celebrar', 'asentir', 'negar', 'avisar'];
const BASES = { reposo: 'reposo', pensando: 'pensar', hablando: 'hablar', volando: 'volar' };
const MIRADA = { reposo: 1, hablando: 0.55, pensando: 0.15, volando: 0 };
const GIRO_BASE = -0.2;
const LIENZO = 340; // resolución interna del dibujo; el tamaño en pantalla se ajusta con CSS

const ESTILOS = `
.ag{position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;will-change:transform}
.ag canvas{display:block;width:100%;height:100%;pointer-events:none}
.ag-toque{position:absolute;left:28%;top:20%;width:44%;height:60%;border:0;padding:0;background:transparent;cursor:pointer;pointer-events:auto;border-radius:45%}
.ag-toque:focus-visible{outline:2px solid var(--ag-acento,#1b5e59);outline-offset:2px}
.ag-globo{position:absolute;bottom:60%;width:max-content;max-width:300px;background:#fff;color:#15191b;border:1px solid #dfe5e4;border-radius:12px;box-shadow:0 10px 30px rgba(21,25,27,.14),0 2px 6px rgba(21,25,27,.06);padding:12px 34px 12px 14px;font:14.5px/1.45 var(--ag-fuente,inherit);pointer-events:auto;opacity:0;transform:translateY(6px) scale(.97);transition:opacity .18s ease,transform .18s ease;visibility:hidden}
.ag-globo.ag-visible{opacity:1;transform:none;visibility:visible}
.ag-globo.ag-izq{right:76%;transform-origin:100% 100%}
.ag-globo.ag-der{left:76%;transform-origin:0 100%}
.ag-globo.ag-arriba{bottom:92%}
.ag-globo.ag-arriba.ag-izq{right:6%}
.ag-globo.ag-arriba.ag-der{left:6%}
.ag-nombre{display:block;font-size:12px;font-weight:600;color:var(--ag-acento,#1b5e59);margin-bottom:2px}
.ag-texto{white-space:pre-line}
.ag-cerrar{position:absolute;top:6px;right:6px;width:24px;height:24px;border:0;background:transparent;color:#667270;font-size:18px;line-height:1;cursor:pointer;border-radius:6px}
.ag-cerrar:hover{background:#eef1f0;color:#15191b}
.ag-acciones{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.ag-acciones:empty{display:none}
.ag-accion{font:500 13.5px/1 var(--ag-fuente,inherit);padding:8px 12px;border-radius:8px;border:1px solid var(--ag-acento,#1b5e59);background:#fff;color:var(--ag-acento,#1b5e59);cursor:pointer}
.ag-accion:first-child{background:var(--ag-acento,#1b5e59);color:#fff}
`;

const suave = (t) => t * t * (3 - 2 * t);
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export async function crearAve(opciones = {}) {
  const op = { modelo: 'assets/brisa.glb', tamano: 150, margen: 18, nombre: 'Brisa', alHacerClic: null, ...opciones };
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.getElementById('ag-estilos')) {
    const s = document.createElement('style'); s.id = 'ag-estilos'; s.textContent = ESTILOS; document.head.appendChild(s);
  }

  const host = document.createElement('div');
  host.className = 'ag';
  const toque = document.createElement('button');
  toque.type = 'button'; toque.className = 'ag-toque'; toque.setAttribute('aria-label', `Hablar con ${op.nombre}`);
  const globo = document.createElement('div');
  globo.className = 'ag-globo ag-izq'; globo.setAttribute('role', 'status'); globo.setAttribute('aria-live', 'polite');
  globo.innerHTML = '<span class="ag-nombre"></span><div class="ag-texto"></div><div class="ag-acciones"></div><button type="button" class="ag-cerrar" aria-label="Cerrar mensaje">×</button>';
  globo.querySelector('.ag-nombre').textContent = op.nombre;
  const gTexto = globo.querySelector('.ag-texto'), gAcciones = globo.querySelector('.ag-acciones');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setSize(LIENZO, Math.round(LIENZO * 1.1), false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.append(renderer.domElement, toque, globo);
  document.body.appendChild(host);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const luz = new THREE.DirectionalLight(0xffffff, 1.4);
  luz.position.set(1.5, 3, 4);
  escena.add(luz, new THREE.HemisphereLight(0xffffff, 0xb8c4c2, 0.5));
  const camara = new THREE.PerspectiveCamera(28, 1 / 1.1, 0.1, 50);
  camara.position.set(0, 0.2, 5.6);
  camara.lookAt(0, 0.16, 0);

  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(op.modelo);
  const pivote = new THREE.Group();
  pivote.add(gltf.scene);
  escena.add(pivote);
  gltf.scene.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  const cabeza = gltf.scene.getObjectByName('cabeza');
  const mezclador = new THREE.AnimationMixer(gltf.scene);
  const acciones = {};
  for (const clip of gltf.animations) {
    const a = mezclador.clipAction(clip);
    if (GESTOS.includes(clip.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    acciones[clip.name] = a;
  }
  if (reducido) mezclador.timeScale = 0.7;

  // ---------- estados y gestos ----------
  let estado = 'reposo', actual = acciones.reposo, gestoActivo = null;
  actual.play();
  function cambiarA(nombre, fundido = 0.35) {
    const sig = acciones[nombre];
    if (!sig || sig === actual) return;
    sig.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fundido).play();
    actual.fadeOut(fundido);
    actual = sig;
  }
  function ponerEstado(nuevo) { estado = nuevo; if (!gestoActivo) cambiarA(BASES[nuevo]); }
  mezclador.addEventListener('finished', (e) => {
    if (gestoActivo && e.action === acciones[gestoActivo.nombre]) {
      const { resolver } = gestoActivo; gestoActivo = null; cambiarA(BASES[estado], 0.3); resolver();
    }
  });
  function gesto(nombre) {
    if (!acciones[nombre]) return Promise.resolve();
    if (gestoActivo) { gestoActivo.resolver(); gestoActivo = null; }
    return new Promise((resolver) => { gestoActivo = { nombre, resolver }; cambiarA(nombre, 0.2); });
  }

  // ---------- posición: esquina o ancla ----------
  let ancla = null, anclaTam = null, clave = 'esquina';
  let ancho = op.tamano, anchoObj = op.tamano;
  const pos = { x: innerWidth + 200, y: innerHeight * 0.4 };
  let vuelo = null, giroViaje = 0, visible = true, primera = true;
  let ocupada = false, sosten = null, tamForzado = null, cabeceo = 0, finVuelo = null;
  function casa() {
    if (ancla && ancla.isConnected) {
      const r = ancla.getBoundingClientRect();
      if (r.width > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2, tam: (anclaTam || Math.min(r.width, r.height / 1.1)) * parseFloat(ancla.dataset.escala || '1') };
    }
    const t = innerWidth < 720 ? Math.min(op.tamano, 108) : op.tamano; const m = innerWidth < 720 ? 8 : op.margen;
    return { x: innerWidth - m - t / 2, y: innerHeight - m - (t * 1.1) / 2, tam: t };
  }
  function despegar() {
    const desde = { ...pos }; const t0 = performance.now();
    const c = casa(); const dist = Math.hypot(c.x - desde.x, c.y - desde.y);
    if (dist < 8 || reducido) { vuelo = null; return; }
    const dur = limitar(dist / 0.85, 650, 1500), arco = Math.min(80, dist * 0.16);
    const previo = estado === 'volando' ? 'reposo' : estado;
    ponerEstado('volando');
    vuelo = { paso(ahora) {
      const u = limitar((ahora - t0) / dur, 0, 1), e = suave(u), d = casa();
      pos.x = desde.x + (d.x - desde.x) * e; pos.y = desde.y + (d.y - desde.y) * e - Math.sin(Math.PI * u) * arco;
      giroViaje = Math.sign(d.x - desde.x || 1) * 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.15));
      if (u >= 1) { vuelo = null; giroViaje = 0; ponerEstado(previo); ladoGlobo(); finVuelo?.(); finVuelo = null; }
    } };
  }
  /** Se posa sobre un elemento. tamano opcional en px; si no, se ajusta al elemento. */
  function anclar(el, tamano) {
    const nueva = el ? 'ancla:' + (el.dataset.brisa || el.id || 'x') : 'esquina';
    ancla = el || null; anclaTam = tamano || null;
    if (ocupada) { clave = nueva; primera = false; return; }
    anchoObj = casa().tam;
    if (nueva !== clave || primera) { clave = nueva; primera = false; despegar(); }
  }
  const soltar = () => anclar(null);
  const curva = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  /** Recorre la pantalla pasando por puntos {x, y, tam} (x, y de 0 a 1 de la ventana) y se queda flotando en el último. */
  function volarRuta(puntos, duracion = 4200) {
    if (reducido || puntos.length < 2) return Promise.resolve();
    return new Promise((resolver) => {
      const P = puntos.map((q) => ({ x: q.x * innerWidth, y: q.y * innerHeight, tam: q.tam || op.tamano }));
      const n = P.length - 1, t0 = performance.now();
      let px = P[0].x, py = P[0].y;
      ocupada = true; sosten = null; callar(); ponerEstado('volando');
      pos.x = px; pos.y = py; ancho = tamForzado = P[0].tam;
      vuelo = { paso(ahora) {
        const u = limitar((ahora - t0) / duracion, 0, 1);
        const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        const f = Math.min(e * n, n - 1e-6), i = Math.floor(f), t = f - i;
        const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
        pos.x = curva(a.x, b.x, c.x, d.x, t); pos.y = curva(a.y, b.y, c.y, d.y, t);
        ancho = tamForzado = b.tam + (c.tam - b.tam) * suave(t);
        const vx = pos.x - px, vy = pos.y - py; px = pos.x; py = pos.y;
        const frena = 1 - suave(limitar((u - 0.84) / 0.16, 0, 1)); // al final se endereza y queda de frente
        if (Math.hypot(vx, vy) > 0.25) { giroViaje = limitar(vx / 8, -1, 1) * 0.95 * frena; cabeceo = limitar(vy / 12, -1, 1) * 0.32 * frena; }
        if (u >= 1) { vuelo = null; giroViaje = 0; cabeceo = 0; sosten = { x: pos.x, y: pos.y }; ponerEstado('reposo'); resolver(); }
      } };
    });
  }
  /** Después de un recorrido: vuela a su lugar (ancla o esquina). */
  function aterrizar() {
    return new Promise((resolver) => { ocupada = false; sosten = null; tamForzado = null; cabeceo = 0; finVuelo = resolver; despegar(); if (!vuelo) { finVuelo = null; resolver(); } });
  }
  /** La deja fuera de la pantalla para que su siguiente vuelo sea una llegada. */
  function entrar() { pos.x = innerWidth + 220; pos.y = innerHeight * 0.3; clave = 'fuera'; }

  // ---------- globo ----------
  let turno = 0, temporizador = null;
  function ladoGlobo() {
    const izq = pos.x > innerWidth / 2;
    const espacio = izq ? pos.x - ancho * 0.28 - 12 : innerWidth - (pos.x + ancho * 0.28) - 12;
    const arriba = espacio < 220 || !!(ancla && ancla.isConnected); // posada sobre la página, el globo va arriba para no tapar el texto
    globo.classList.toggle('ag-arriba', arriba); globo.classList.toggle('ag-izq', izq); globo.classList.toggle('ag-der', !izq);
    globo.style.maxWidth = `${Math.min(300, arriba ? innerWidth - 32 : espacio)}px`;
  }
  function callar() { turno++; clearTimeout(temporizador); globo.classList.remove('ag-visible'); if (estado === 'hablando') ponerEstado('reposo'); }
  /** Escribe un mensaje corto en el globo. op: { acciones:[{texto, alHacerClic}], duracion, gesto } */
  async function decir(texto, o = {}) {
    const t = ++turno; clearTimeout(temporizador); ladoGlobo();
    gTexto.textContent = ''; gAcciones.innerHTML = ''; globo.classList.add('ag-visible');
    if (o.gesto) gesto(o.gesto);
    ponerEstado('hablando');
    const porSegundo = reducido ? 600 : 55, inicio = performance.now();
    while (gTexto.textContent.length < texto.length) {
      if (t !== turno) return;
      await esperar(30);
      gTexto.textContent = texto.slice(0, Math.min(texto.length, Math.ceil(((performance.now() - inicio) / 1000) * porSegundo)));
    }
    for (const ac of o.acciones || []) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ag-accion'; b.textContent = ac.texto;
      b.onclick = () => { callar(); ac.alHacerClic?.(); };
      gAcciones.appendChild(b);
    }
    if (estado === 'hablando') ponerEstado('reposo');
    const dur = o.duracion ?? (o.acciones?.length ? 0 : 4200 + texto.length * 45);
    if (dur > 0) temporizador = setTimeout(() => { if (t === turno) callar(); }, dur);
  }
  globo.querySelector('.ag-cerrar').onclick = callar;

  // ---------- mirada ----------
  const puntero = { x: 0, y: 0, t: -1e9 };
  const alMover = (e) => { puntero.x = e.clientX; puntero.y = e.clientY; puntero.t = performance.now(); };
  addEventListener('pointermove', alMover, { passive: true });
  let foco = null;
  const mirada = { yaw: 0, pitch: 0 }, objetivo = { yaw: 0, pitch: 0 };
  let proximaOjeada = 0, giro = GIRO_BASE;
  const q = new THREE.Quaternion(), eu = new THREE.Euler();

  // ---------- bucle ----------
  const reloj = new THREE.Clock();
  let raf = 0, corriendo = true;
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    const dt = Math.min(reloj.getDelta(), 0.1);
    const c = casa();
    anchoObj = tamForzado ?? c.tam;
    if (Math.abs(anchoObj - ancho) > 0.5) ancho += (anchoObj - ancho) * (1 - Math.exp(-dt * 7)); else ancho = anchoObj;
    if (vuelo) vuelo.paso(ahora); else if (sosten) { pos.x = sosten.x; pos.y = sosten.y; } else { pos.x = c.x; pos.y = c.y; }
    const alto = ancho * 1.1;
    host.style.width = `${ancho.toFixed(1)}px`; host.style.height = `${alto.toFixed(1)}px`;
    host.style.transform = `translate(${(pos.x - ancho / 2).toFixed(1)}px, ${(pos.y - alto / 2).toFixed(1)}px)`;
    mezclador.update(dt);

    const cx = pos.x, cy = pos.y - alto * 0.08;
    const f = foco && foco.isConnected ? foco.getBoundingClientRect() : null;
    if (f) {
      objetivo.yaw = limitar((f.left + f.width / 2 - cx) / 300, -1, 1) * 0.7; objetivo.pitch = limitar((f.top + Math.min(f.height / 2, 80) - cy) / 320, -1, 1) * 0.3;
    } else if (ahora - puntero.t < 4000) {
      objetivo.yaw = limitar((puntero.x - cx) / 520, -1, 1) * 0.65; objetivo.pitch = limitar((puntero.y - cy) / 420, -1, 1) * 0.36;
    } else if (ahora > proximaOjeada) {
      const alFrente = Math.random() < 0.45;
      objetivo.yaw = alFrente ? 0 : (Math.random() * 2 - 1) * 0.45; objetivo.pitch = alFrente ? 0 : (Math.random() * 2 - 1) * 0.18;
      proximaOjeada = ahora + 1800 + Math.random() * 3500;
    }
    const k = 1 - Math.exp(-dt * 6);
    mirada.yaw += (objetivo.yaw - mirada.yaw) * k; mirada.pitch += (objetivo.pitch - mirada.pitch) * k;
    let peso = gestoActivo ? (gestoActivo.nombre === 'celebrar' ? 0 : 0.4) : (MIRADA[estado] ?? 1);
    if (f && estado !== 'volando') peso = Math.max(peso, 0.85);
    eu.set(mirada.pitch * peso, (mirada.yaw - giro * 0.5) * peso, 0, 'YXZ');
    q.setFromEuler(eu);
    cabeza.quaternion.premultiply(q);
    const base = f ? limitar((f.left + f.width / 2 - cx) / 300, -1, 1) * 0.55 : (pos.x < innerWidth / 2 ? -GIRO_BASE : GIRO_BASE);
    const giroObj = giroViaje !== 0 ? giroViaje : base + mirada.yaw * 0.25 * peso;
    giro += (giroObj - giro) * (1 - Math.exp(-dt * 5));
    pivote.rotation.y = giro; pivote.rotation.z = -giroViaje * 0.12;
    pivote.rotation.x += (cabeceo - pivote.rotation.x) * (1 - Math.exp(-dt * 8));
    renderer.render(escena, camara);
  }
  raf = requestAnimationFrame(cuadro);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && corriendo) { cancelAnimationFrame(raf); corriendo = false; }
    else if (!document.hidden && !corriendo) { reloj.getDelta(); raf = requestAnimationFrame(cuadro); corriendo = true; }
  });
  addEventListener('resize', () => { if (globo.classList.contains('ag-visible')) ladoGlobo(); });
  toque.addEventListener('click', () => op.alHacerClic?.());

  anclar(null);
  return {
    elemento: host,
    get estado() { return estado; },
    anclar, soltar, decir, callar, gesto, volarRuta, aterrizar, entrar,
    reposo() { ponerEstado('reposo'); },
    pensar() { callar(); ponerEstado('pensando'); },
    hablar() { ponerEstado('hablando'); },
    mirarA(el) { foco = el || null; },
    mostrar() { visible = true; host.style.display = ''; },
    ocultar() { visible = false; callar(); host.style.display = 'none'; },
    get visible() { return visible; },
  };
}
