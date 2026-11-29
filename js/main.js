// Arranque: rutas, menú lateral, chat de Brisa y todo lo que pasa al dar clic.
import { E, h, ic, usuario, vivo, contexto, perfil, abierto, personaHTML } from './base.js';
import * as ob from './onboarding.js';
import { MARCA_MY } from './onboarding.js';
import * as tr from './trabajo.js';
import * as vi from './vistas.js';
import { responder, sugerenciasPara, esMando, armarFicha, lead as leadPorId } from './cerebro.js';
import { responderConIA, esperaIA } from './ia.js';
import { respuestaChat } from './bloques.js';
import { crearAve } from './ave.js';
import { EMPRESA, MISIONES, FUENTES } from './datos.js';

const raiz = document.getElementById('app');
const LOGO = await fetch('assets/marca/alero-logo.svg').then((r) => r.text()).catch(() => `<b>${EMPRESA.nombre}</b>`);
let ave = null;
const B = (metodo, ...args) => { try { return ave?.[metodo]?.(...args); } catch { return undefined; } };
const LEAD = 'L-201';

// ---------- rutas ----------
const ruta = () => { const p = location.hash.replace(/^#\/?/, '').split('/'); return { nombre: p[0] || '', arg: p[1] || null }; };
const inicio = () => (E.s.sesion !== 'maria' ? 'gerencia' : E.s.ob.hecho ? 'dia' : E.s.ob.paso === 'listo' ? 'dia' : E.s.ob.paso);
function ir(r) { if (location.hash === '#/' + r) dibujar(); else location.hash = '#/' + r; }
function resolver() {
  const s = E.s; let r = ruta(); const maria = s.sesion === 'maria';
  const deOb = ['bienvenida', 'entrevista', 'alero', 'fuentes'];
  if (maria && !s.ob.hecho) {
    let n = deOb.includes(r.nombre) ? r.nombre : inicio();
    if (n === 'entrevista' && !s.ob.perfil) n = 'bienvenida';
    if ((n === 'fuentes' || n === 'alero') && s.ob.i < 6) n = s.ob.perfil ? 'entrevista' : 'bienvenida';
    return { nombre: n, arg: null, ob: true };
  }
  const validas = maria ? ['dia', 'mision', 'leads', 'inventario', 'casos', 'memoria'] : ['gerencia', 'leads', 'inventario', 'casos', 'memoria'];
  if (!validas.includes(r.nombre)) r = { nombre: inicio(), arg: null };
  return r;
}

// ---------- estructura ----------
function cascaron(contenido, r) {
  const u = usuario(); const s = E.s; const mando = esMando(u);
  const item = (rt, icono, texto, n) => { const cerr = n && !abierto(n); return `<a class="nav ${r.nombre === rt || (rt === 'dia' && r.nombre === 'mision') ? 'on' : ''} ${cerr ? 'cerrada' : ''}" href="#/${rt}">${icono}<span>${texto}</span>${cerr ? `<span class="fin" title="Se abre con la misión ${n}">${ic.candado}</span>` : ''}</a>`; };
  const nav = mando
    ? item('gerencia', ic.gerencia, u.rol === 'gerente' ? 'Gerencia' : 'Mi equipo') + item('leads', ic.leads, 'Leads') + item('inventario', ic.casa, 'Inventario') + item('casos', ic.casos, 'Casos') + item('memoria', ic.memoria, 'Cerebro')
    : item('dia', ic.dia, 'Mi día') + item('leads', ic.leads, 'Leads', 1) + item('casos', ic.casos, 'Casos', 2) + item('inventario', ic.casa, 'Inventario', 3) + item('memoria', ic.memoria, 'Cerebro');
  const cuentas = [['maria', 'Asesora en su primer día'], ['paola', 'Broker · Zona Norte'], ['hector', 'Gerente de ventas']];
  return `<div class="app">
    <aside class="lateral">
      <a class="logo" href="#/${inicio()}" aria-label="${h(EMPRESA.nombre)}">${LOGO}</a>
      <nav aria-label="Secciones">${nav}</nav>
      <button class="nav" data-a="abrir-panel" style="margin-top:8px;border:1px solid var(--linea)">${ic.chat}<span>Pregúntale a Brisa</span></button>
      <div class="pie">
        <a class="memoria-my" href="#/memoria" title="Ver conexiones y mapa">${MARCA_MY}<span><b>Cerebro en ${h(EMPRESA.memoria)}</b><span>${FUENTES.length} fuentes conectadas</span></span></a>
        ${mando ? '' : `<div class="modo"><p>Modo de trabajo</p><div class="pestanas"><button class="${s.modo === 'misiones' ? 'on' : ''}" data-a="modo" data-v="misiones">Misiones</button><button class="${s.modo === 'profesional' ? 'on' : ''}" data-a="modo" data-v="profesional">Profesional</button></div></div>`}
        <div class="cuenta">
          ${s.ui.menu ? `<div class="menu" role="menu"><p>Ver la demostración como</p>
            ${cuentas.map(([id, sub]) => `<button role="menuitem" data-a="entrar-como" data-id="${id}">${personaHTML({ id, nombre: { maria: 'Maria Torres', paola: 'Paola Reyes', hector: 'Héctor Ibarra' }[id] }, sub, 'ch')}</button>`).join('')}
            <hr><button role="menuitem" data-a="reiniciar">${ic.cambio}<span>Reiniciar la demostración</span></button></div>` : ''}
          <button data-a="menu-cuenta" aria-haspopup="menu" aria-expanded="${s.ui.menu}">${personaHTML(u, u.rol === 'asesor' ? perfil().corto : u.puesto)}</button>
        </div>
      </div>
    </aside>
    <div class="principal"><div class="pagina">${contenido}</div></div>
  </div>`;
}

// ---------- chat con Brisa ----------
let pensando = false;
function panelHTML() {
  const s = E.s; const u = usuario();
  const ultimas = [...s.chat].reverse().find((m) => m.de === 'brisa')?.sug;
  const sug = ultimas?.length ? ultimas : sugerenciasPara(u);
  return `<section class="panel ${s.ui.panel ? 'abierto' : ''}" id="panel" aria-label="Chat con Brisa" ${s.ui.panel ? '' : 'aria-hidden="true"'}>
    <header><div><b>Brisa</b><span>Agente de ventas de ${h(EMPRESA.corto)}, sobre el cerebro de ${h(EMPRESA.memoria)}</span></div><button class="icono" data-a="cerrar-panel" aria-label="Cerrar chat">${ic.x}</button></header>
    <div class="lista" id="panel-lista" aria-live="polite">
      ${s.chat.length ? '' : `<div class="resp"><p>Hola, ${h(u.nombre.split(' ')[0])}. Pregúntame lo que quieras de inventario, clientes, casos parecidos o a quién acudir. Leo el cerebro de ${h(EMPRESA.memoria)}, que sabe qué hay en el CRM, WhatsApp, correo y Drive, y te digo de dónde sale cada dato. Si algo no está, te lo digo en vez de inventarlo.</p></div>`}
      ${s.chat.map((m) => (m.de === 'yo' ? `<div class="burbuja yo">${h(m.texto)}</div>` : m.html)).join('')}
      ${pensando ? '<div class="escribiendo" aria-label="Brisa está buscando"><i></i><i></i><i></i><span>Brisa lee el cerebro y redacta</span></div>' : ''}
    </div>
    <div class="pie-panel">
      <div class="sugeridas">${sug.map((x) => `<button data-a="sugerencia" data-texto="${h(x)}">${h(x)}</button>`).join('')}</div>
      <form data-f="enviar-chat"><input class="campo" name="texto" placeholder="Pregúntale a Brisa" autocomplete="off" aria-label="Tu pregunta"><button class="btn" aria-label="Enviar">${ic.enviar}</button></form>
      <p class="nota-pie">IA en vivo: tu pregunta y datos de ejemplo (ficticios) van a un modelo de lenguaje público. Respeta tus permisos y nada sale sin tu sí.</p>
    </div>
  </section>`;
}
// Deja en el registro qué leyó Brisa y con qué permiso (en Mycelium, esa capa es Amanita).
const rolDe = (u) => ({ asesor: 'asesora', broker: 'broker', gerente: 'gerente' }[u?.rol] || 'equipo');
function registrarRespuesta(pregunta, r) {
  const u = usuario(); const corta = pregunta.length > 64 ? pregunta.slice(0, 62).trim() + '…' : pregunta;
  const negado = r.intencion === 'permiso' && !esMando(u);
  E.evento(`Brisa respondió: «${corta}»`, { permiso: negado ? 'Dato restringido: no se entregó' : `Lectura con permisos de ${rolDe(u)}`, aprobo: 'No requiere aprobación', motor: r.motor === 'ia' ? 'IA en vivo' : 'Memoria' });
}
async function preguntarBrisa(texto) {
  const t = String(texto || '').trim(); if (!t || pensando) return;
  pensando = true;
  const previo = E.s.chat.slice(-4).map((m) => ({ de: m.de, texto: m.texto }));
  E.set((s) => ({ chat: [...s.chat, { de: 'yo', texto: t }], ui: { ...s.ui, panel: true } }));
  B('pensar');
  // El modelo redacta con lo que la memoria le entrega; si no contesta, responde el buscador.
  const [r] = await Promise.all([responderConIA(t, { ...contexto(), lead: undefined }, previo), new Promise((ok) => setTimeout(ok, 750))]);
  pensando = false;
  E.set((s) => {
    const notas = [...s.notas]; let evitadas = s.evitadas;
    for (const e of r.efectos) { if (e.tipo === 'nota') notas.push({ texto: e.texto }); if (e.tipo === 'evitada' && s.sesion === 'maria') evitadas++; }
    return { chat: [...s.chat, { de: 'brisa', html: respuestaChat(r), sug: r.sugerencias, texto: r.texto }].slice(-30), notas, evitadas };
  });
  if (r.intencion !== 'general') registrarRespuesta(t, r);
  B('reposo'); if (r.gesto) B('gesto', r.gesto);
  setTimeout(() => document.querySelector('#panel input')?.focus({ preventScroll: true }), 30);
}

// ---------- Brisa: cuándo aparece y su llegada ----------
// En la parte de Mycelium (bienvenida y entrevista) Brisa no existe todavía.
const esMycelium = (r) => !!r.ob && (r.nombre === 'bienvenida' || r.nombre === 'entrevista');
let introActiva = false, introPendiente = false;
function ubicarAve(r) {
  if (!ave) return;
  if (esMycelium(r)) B('ocultar');
  else if (!ave.visible && !introActiva && !introPendiente) { B('entrar'); B('mostrar'); }
  B('anclar', document.querySelector('[data-brisa]'), null);
}
// Al terminar la entrevista: Brisa cruza toda la pantalla, se detiene al centro y da la bienvenida al CRM.
async function introAlero() {
  if (introActiva) return; introActiva = true;
  const chica = innerWidth < 720; const k = chica ? 0.62 : 1;
  const ruta = [[-0.16, 0.6, 150], [0.2, 0.3, 200], [0.74, 0.14, 180], [0.93, 0.56, 210], [0.6, 0.84, 250], [0.16, 0.66, 230], [0.24, 0.26, 250], [0.5, 0.33, 330]]
    .map(([x, y, tam]) => ({ x, y, tam: tam * k }));
  const capa = document.createElement('div'); capa.className = 'intro';
  capa.innerHTML = `<div class="intro-centro"><span class="intro-logo">${LOGO}</span><p class="intro-texto">Bienvenida a tu CRM, ${h(usuario().nombre.split(' ')[0])}.</p></div><button type="button" class="btn plano intro-saltar">Saltar</button>`;
  document.body.appendChild(capa);
  let saltada = false; let soltar;
  const fin = new Promise((ok) => { soltar = ok; });
  capa.querySelector('.intro-saltar').onclick = () => { saltada = true; soltar(); };
  const pausa = (ms) => Promise.race([new Promise((ok) => setTimeout(ok, ms)), fin]);
  B('ocultar');
  requestAnimationFrame(() => capa.classList.add('on'));
  await pausa(500);
  if (!saltada && ave && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    B('callar'); B('mostrar');
    setTimeout(() => capa.classList.add('logo'), 1500);
    await Promise.race([ave.volarRuta(ruta, 4800), fin]);
    if (!saltada) { capa.classList.add('logo', 'texto'); B('gesto', 'saludar'); await pausa(2300); }
  } else if (!saltada) { capa.classList.add('logo', 'texto'); await pausa(1800); }
  capa.classList.remove('on');
  B('mostrar');
  await B('aterrizar');
  setTimeout(() => capa.remove(), 600);
  introActiva = false;
  if (ruta && resolver().nombre === 'alero') setTimeout(() => B('decir', 'Soy Brisa, tu guía en Alero. Aquí empieza tu trabajo.', { gesto: 'asentir' }), 300);
}

// ---------- dibujar ----------
let ultimaRuta = '';
function dibujar() {
  const s = E.s; const r = resolver(); let html;
  const faseMy = esMycelium(r);
  document.body.classList.toggle('mycelium', faseMy);
  document.title = faseMy ? EMPRESA.memoria : `${EMPRESA.nombre} · Brisa`;
  if (r.ob) html = faseMy ? ob.marco(r.nombre, ob.pantallas[r.nombre]()) : ob.marcoAlero(r.nombre, ob.pantallas[r.nombre](), LOGO);
  else {
    const p = r.nombre === 'mision' ? tr.pantallas['mision' + (['1', '2', '3'].includes(r.arg) ? r.arg : '1')]()
      : r.nombre === 'dia' ? tr.pantallas.dia()
      : r.nombre === 'leads' ? (r.arg ? vi.pantallas.leadDetalle(r.arg) : vi.pantallas.leads())
      : r.nombre === 'memoria' ? ob.pantallas.memoria()
      : vi.pantallas[r.nombre]();
    html = cascaron(p, r) + panelHTML();
  }
  const foco = document.activeElement?.name === 'texto' && document.activeElement.closest('#panel');
  raiz.innerHTML = html + (s.ui.prop ? vi.modalPropiedad(s.ui.prop) : '');
  const clave = r.nombre + '/' + (r.arg || '');
  const cambio = clave !== ultimaRuta; ultimaRuta = clave;
  if (cambio) scrollTo(0, 0);
  for (const id of ['conv-lista', 'panel-lista']) { const el = document.getElementById(id); if (el) el.scrollTop = el.scrollHeight; }
  if (foco) document.querySelector('#panel input')?.focus({ preventScroll: true });
  ubicarAve(r);
  if (cambio) alCambiarRuta(r);
}
const vistos = new Set();
function alCambiarRuta(r) {
  B('callar'); B('mirarA', null);
  const una = (k, f) => { if (!vistos.has(k)) { vistos.add(k); setTimeout(f, 1100); } };
  if (r.nombre === 'alero' && introPendiente) { introPendiente = false; introAlero(); }
  if (r.nombre === 'dia' && E.s.sesion === 'maria' && !E.s.misiones[1]) una('dia', () => B('decir', E.s.modo === 'misiones' ? 'Empieza por la misión 1. Andrea espera respuesta desde las 9:10.' : 'Tu lead más urgente es Andrea: espera respuesta desde las 9:10.', { acciones: [{ texto: E.s.modo === 'misiones' ? 'Ir a la misión 1' : 'Buscar inventario', alHacerClic: () => ir('mision/1') }] }));
  if (r.nombre === 'gerencia') una('gerencia', () => B('decir', 'Aquí ves objetivos por asesor, no cada mensaje. Pídeme un resumen cuando quieras.'));
  if (r.nombre === 'mision' && r.arg === '3') B('mirarA', document.getElementById('wa-m3'));
}
function avisar(texto) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = texto;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3600);
}

// ---------- acciones ----------
const parcheLead = (p) => E.set((s) => ({ leads: { ...s.leads, [LEAD]: { ...(s.leads[LEAD] || {}), ...p } } }));
function completar(n) {
  if (E.s.misiones[n]) return;
  E.set((s) => ({ misiones: { ...s.misiones, [n]: true } }));
  E.evento(E.s.modo === 'misiones' ? `Misión ${n} completada: ${MISIONES[n - 1].titulo.toLowerCase()}` : `${['Inventario', 'Casos parecidos', 'Ficha y mensaje'][n - 1]} listo para Andrea Duarte`);
  B('gesto', 'celebrar');
  if (E.s.modo === 'misiones') setTimeout(() => B('decir', `Misión ${n} completa. Se abrió: ${MISIONES[n - 1].abre.charAt(0).toLowerCase() + MISIONES[n - 1].abre.slice(1)}.`), 600);
}
const A = {
  'elegir-perfil': (el) => { E.rama('ob', { perfil: el.dataset.id, chat: [], resp: {}, i: 0 }); B('gesto', 'asentir'); },
  'ir-entrevista': () => { E.rama('ob', { paso: 'entrevista' }); ob.iniciarEntrevista(); ir('entrevista'); },
  'resp-entrevista': (el) => responderEntrevista(el.dataset.texto),
  'ir-alero': () => { introPendiente = true; E.rama('ob', { paso: 'alero' }); E.evento('Entrevista de Mycelium completada', { permiso: 'Su propio perfil', aprobo: usuario().nombre }); ir('alero'); },
  'ir-fuentes': () => { E.rama('ob', { paso: 'fuentes' }); ir('fuentes'); },
  'ver-intro': () => introAlero(),
  'ir-dia': () => { E.rama('ob', { paso: 'listo', hecho: true }); ir('dia'); },
  'entrar-como': (el) => { const id = el.dataset.id; E.set((s) => ({ sesion: id, chat: [], ui: { ...s.ui, menu: false, panel: false } })); vistos.delete('gerencia'); ir(id === 'maria' ? inicio() : 'gerencia'); },
  'menu-cuenta': () => E.ui({ menu: !E.s.ui.menu }),
  modo: (el) => { if (E.s.modo === el.dataset.v) return; E.set({ modo: el.dataset.v }); avisar(el.dataset.v === 'misiones' ? 'Modo misiones: tres pasos con barra de avance.' : 'Modo profesional: metas, leads activos y siguientes pasos.'); },
  reiniciar: () => { vistos.clear(); E.reiniciar(); avisar('La demostración volvió al inicio.'); ir('bienvenida'); },
  'conflicto-ok': (el) => { E.rama('m1', { conflictoOk: el.dataset.v === 'mensaje' ? 'mensaje' : true }); B('gesto', 'asentir'); },
  'completar-mision': (el) => { completar(+el.dataset.n); ir('dia'); },
  'ver-origen': (el) => resaltar(el.dataset.ids, true),
  'ver-prop': (el) => E.ui({ prop: el.dataset.id }),
  'cerrar-prop': () => E.ui({ prop: null }),
  'ver-nodo': (el) => E.ui({ nodo: el.dataset.id }),
  'filtro-inv': (el) => E.ui({ inv: { ...E.s.ui.inv, [el.dataset.k]: el.dataset.v } }),
  'tab-gerencia': (el) => E.ui({ gerencia: el.dataset.v }),
  'borrar-nota': (el) => E.set((s) => ({ notas: s.notas.filter((_, i) => i !== +el.dataset.i) })),
  'abrir-panel': () => { E.ui({ panel: true }); B('callar'); setTimeout(() => document.querySelector('#panel input')?.focus(), 60); },
  'cerrar-panel': () => E.ui({ panel: false }),
  sugerencia: (el) => preguntarBrisa(el.dataset.texto),
};
function responderEntrevista(texto) {
  const res = ob.responderEntrevista(texto); if (!res) return;
  B('gesto', res.fin ? 'celebrar' : 'asentir');
}
function resaltar(ids, desplazar) {
  document.querySelectorAll('.wa .msj.luz').forEach((m) => m.classList.remove('luz'));
  const els = String(ids || '').split(',').map((id) => document.querySelector(`.wa [data-msg="${id}"]`)).filter(Boolean);
  els.forEach((m) => m.classList.add('luz'));
  if (desplazar && els[0]) els[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
}
const F = {
  'resp-entrevista': (f) => responderEntrevista(f.texto.value),
  'enviar-chat': (f) => { const t = f.texto.value; f.texto.value = ''; preguntarBrisa(t); },
  'preguntar-mision': (f) => {
    const t = f.texto.value.trim(); if (!t) return; const n = +f.dataset.n; const b = f.querySelector('button');
    b.disabled = true; b.textContent = 'Buscando en las fuentes…'; B('pensar');
    const ctx = n === 2 ? { ...contexto(), lead: leadPorId(LEAD) } : contexto(); const t0 = Date.now();
    // Las tarjetas salen al momento, de los datos. El texto de Brisa lo redacta el modelo en cuanto contesta.
    setTimeout(() => {
      E.set((s) => ({ ['m' + n]: { ...s['m' + n], pregunta: t, conflictoOk: false, ia: { q: t, estado: 'pendiente', t: Date.now() } }, evitadas: s.evitadas + (s.sesion === 'maria' && s['m' + n].pregunta !== t ? 1 : 0) }));
      const r = responder(t, ctx); B('reposo'); if (r.gesto) B('gesto', r.gesto);
    }, 800);
    responderConIA(t, ctx).then((r) => {
      const vale = r.motor === 'ia' && r.intencion === responder(t, ctx).intencion;
      setTimeout(() => {
        if (E.s['m' + n].pregunta !== t) return;
        E.rama('m' + n, { ia: { q: t, estado: 'lista', texto: vale ? r.texto : null, motor: vale ? 'ia' : 'memoria', motivo: vale ? null : (r.motivoMotor || 'formato') } });
        registrarRespuesta(t, vale ? r : { ...r, motor: 'memoria' });
      }, Math.max(0, 950 - (Date.now() - t0)));
    });
  },
  'aprobar-ficha': (f) => {
    const campos = {}; new FormData(f).forEach((v, k) => { campos[k] = String(v).trim(); });
    E.set((s) => ({ m3: { ...s.m3, campos, fichaAprobada: true }, atendidos: Math.max(1, s.atendidos) }));
    parcheLead({ etapa: 'Contactado', respondido: true });
    E.evento('Ficha de Andrea Duarte aprobada y guardada en el CRM', { permiso: 'Escribir en el CRM', aprobo: usuario().nombre });
    avisar('Ficha guardada en el CRM.'); B('gesto', 'asentir');
  },
  'aprobar-mensaje': (f) => {
    const mensaje = f.mensaje.value.trim(); if (!mensaje) return;
    const conVisto = perfil().id === 'sin';
    E.set((s) => ({ m3: { ...s.m3, mensaje, mensajeAprobado: true } }));
    E.evento(conVisto ? 'Mensaje para Andrea aprobado, con visto bueno de Paola Reyes' : 'Mensaje para agendar la visita aprobado y enviado', { permiso: 'Enviar por WhatsApp', aprobo: conVisto ? `${usuario().nombre} y Paola Reyes` : usuario().nombre });
    avisar(conVisto ? 'Paola dio el visto bueno. Mensaje enviado por WhatsApp.' : 'Mensaje enviado por WhatsApp.'); B('gesto', 'asentir');
    setTimeout(() => {
      E.set((s) => ({ m3: { ...s.m3, visita: true } }));
      parcheLead({ etapa: 'Visita agendada', respondido: true });
      E.evento('Primera visita agendada: sábado 5 de diciembre, 11:00 am', { permiso: 'Actualizar la etapa del lead', aprobo: 'Sale del mensaje que aprobaste' });
      completar(3);
      if (E.s.modo !== 'misiones') B('decir', 'Andrea confirmó. Tu primera visita quedó agendada para el sábado a las 11:00.');
    }, 2800);
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]');
  if (!el) { if (E.s.ui.menu && !ev.target.closest('.cuenta')) E.ui({ menu: false }); return; }
  if (el.dataset.a === 'cerrar-prop' && !el.hasAttribute('data-forzar') && ev.target !== el) return; // clic dentro de la ficha
  A[el.dataset.a]?.(el, ev);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if (E.s.ui.prop) E.ui({ prop: null }); else if (E.s.ui.panel) E.ui({ panel: false }); else if (E.s.ui.menu) E.ui({ menu: false }); }
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches?.('g[data-a]')) { ev.preventDefault(); A[ev.target.dataset.a]?.(ev.target, ev); }
});
document.addEventListener('submit', (ev) => { const f = ev.target.closest('[data-f]'); if (!f) return; ev.preventDefault(); F[f.dataset.f]?.(f); });
document.addEventListener('change', (ev) => { const el = ev.target.closest('[data-c="filtro-casos"]'); if (el) E.ui({ casos: { ...E.s.ui.casos, [el.dataset.k]: el.value } }); });
document.addEventListener('mouseover', (ev) => { const el = ev.target.closest('[data-hover="origen"]'); if (el) resaltar(el.dataset.ids, false); });
document.addEventListener('mouseout', (ev) => { if (ev.target.closest('[data-hover="origen"]')) document.querySelectorAll('.wa .msj.luz').forEach((m) => m.classList.remove('luz')); });

addEventListener('hashchange', dibujar);
E.suscribir(dibujar);
if (!location.hash) history.replaceState(null, '', '#/' + inicio());
if (E.s.sesion === 'maria' && !E.s.ob.hecho && E.s.ob.paso === 'entrevista') ob.iniciarEntrevista();
dibujar();

crearAve({ alHacerClic: () => { if (resolver().ob) B('gesto', 'saludar'); else A['abrir-panel'](); } })
  .then((a) => { ave = a; ubicarAve(resolver()); alCambiarRuta(resolver()); })
  .catch((e) => console.warn('Brisa en 3D no pudo cargarse; la app sigue funcionando.', e));

// Para pruebas y para conectar otro agente: window.alero.preguntar('…')
window.alero = { estado: E, preguntar: (t) => responder(t, contexto()), preguntarIA: (t) => responderConIA(t, contexto()), esperaIA, ficha: () => armarFicha(LEAD, usuario()), ir };
