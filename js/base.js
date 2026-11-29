// Estado de la demo (se guarda en el navegador) y piezas de interfaz que usan todas las pantallas.
import { persona } from './cerebro.js';
import { PERFILES } from './datos.js';

// ---------- estado ----------
const CLAVE = 'alero_brisa_v1';
const inicial = () => ({
  sesion: 'maria',
  ob: { paso: 'bienvenida', perfil: null, i: 0, resp: {}, chat: [], hecho: false, nuevo: null },
  modo: 'misiones',
  misiones: { 1: false, 2: false, 3: false },
  m1: { pregunta: null, conflictoOk: false, ia: null },
  m2: { pregunta: null, aplicar: false, ia: null },
  m3: { campos: null, mensaje: null, fichaAprobada: false, mensajeAprobado: false, visita: false },
  notas: [], chat: [], evitadas: 0, atendidos: 0, leads: {}, eventos: [],
  ui: { menu: false, panel: false, gerencia: 'diario', nodo: 'lead', inv: { zona: 'Zona Norte', tipo: 'todas' }, prop: null, lead: null, casos: { tipo: 'casa', zona: 'Zona Norte', credito: 'Infonavit' } },
});
let estado = inicial();
try { const g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.ob) estado = { ...inicial(), ...g, ui: { ...inicial().ui, ...(g.ui || {}), menu: false, panel: false, prop: null } }; } catch { /* sin almacenamiento */ }
const oyentes = new Set();
let pendiente = false;
const avisar = () => {
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin almacenamiento */ }
  if (pendiente) return; pendiente = true;
  queueMicrotask(() => { pendiente = false; oyentes.forEach((f) => f(estado)); });
};
export const E = {
  get s() { return estado; },
  set(parche) { estado = { ...estado, ...(typeof parche === 'function' ? parche(estado) : parche) }; avisar(); },
  ui(parche) { estado = { ...estado, ui: { ...estado.ui, ...parche } }; avisar(); },
  rama(llave, parche) { estado = { ...estado, [llave]: { ...estado[llave], ...parche } }; avisar(); },
  // Registro de lo que pasa: qué se hizo, con qué permiso y quién lo aprobó.
  evento(texto, extra = {}) { estado = { ...estado, eventos: [{ texto, hora: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }), ...extra }, ...estado.eventos].slice(0, 24) }; avisar(); },
  reiniciar() { estado = inicial(); avisar(); },
  suscribir(f) { oyentes.add(f); },
};
export const usuario = () => persona(estado.sesion);
export const perfil = () => PERFILES.find((p) => p.id === estado.ob.perfil) || PERFILES[2];
// Lo que el cerebro necesita saber de lo que ha pasado en esta sesión.
export const vivo = () => ({ modo: estado.modo, misiones: estado.misiones, notas: estado.notas, fichaAprobada: estado.m3.fichaAprobada, mensajeAprobado: estado.m3.mensajeAprobado, visita: !!estado.m3.visita, atendidos: estado.atendidos, evitadas: estado.evitadas, leads: estado.leads });
export const contexto = () => ({ usuario: usuario(), vivo: vivo(), detalle: estado.sesion === 'maria' ? perfil().detalle : 'directo' });
export const abierto = (n) => estado.modo === 'profesional' || estado.sesion !== 'maria' || !!estado.misiones[n];

// ---------- piezas ----------
export const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const claseFuente = (f) => { const t = String(f).toLowerCase(); return t.includes('whats') ? 'whatsapp' : t.includes('correo') ? 'correo' : t.includes('drive') ? 'drive' : t.includes('crm') ? 'crm' : ''; };
export const sello = (fuente, fecha, detalle) => `<span class="sello ${claseFuente(fuente)}" title="Fuente del dato">${h(fuente)}${detalle ? ' · ' + h(detalle) : ''}${fecha ? ' · ' + h(fecha) : ''}</span>`;
const COLORES = ['#1b5e59', '#7a4a2b', '#2a5ca8', '#5b4a8a', '#8a5a12', '#3c5a5e', '#9a3f4f', '#3f6b3a'];
const colorDe = (t) => { let n = 0; for (const c of String(t)) n = (n * 31 + c.charCodeAt(0)) % 997; return COLORES[n % COLORES.length]; };
export const iniciales = (nombre) => { const w = String(nombre || '').trim().split(/\s+/); return ((w[0]?.[0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
export const avatar = (p, tam = '') => `<span class="av ${tam}" style="background:${colorDe(p?.id || p?.nombre || 'x')}" aria-hidden="true">${h(iniciales(p?.nombre))}</span>`;
export const personaHTML = (p, sub, tam = '') => `<span class="persona">${avatar(p, tam)}<span><b>${h(p?.nombre || 'Sin asignar')}</b><span>${h(sub ?? p?.puesto ?? '')}</span></span></span>`;
export const barra = (pct, clase = '') => `<div class="barra ${clase}" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;

const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const ic = {
  dia: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  leads: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.7 3 2.4 3.5 5.2"/>'),
  casa: svg('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
  casos: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h6"/>'),
  memoria: svg('<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><circle cx="12" cy="10" r="2.2"/><path d="M6.9 7.1l3.3 1.9M17.1 7.1l-3.3 1.9M12 12.2v3.6"/>'),
  gerencia: svg('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
  candado: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.2"'),
  alerta: svg('<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5M12 17.3v.2"/>'),
  flecha: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  atras: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  enviar: svg('<path d="M4 12l16-7-6 16-3-7z"/>'),
  cambio: svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  chat: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
};
