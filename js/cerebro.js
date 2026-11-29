// El cerebro de Brisa: lee todas las fuentes (datos.js), respeta los permisos de cada rol
// y contesta con la fuente y la fecha de cada dato. No toca la pantalla: recibe una pregunta
// y devuelve texto + bloques que la interfaz dibuja. Para conectar la memoria real (Mycelium)
// basta con reemplazar `responder` por una llamada al agente; el formato de respuesta es el mismo.
import {
  EMPRESA, HOY, METAS_EMPRESA, ZONAS, PERSONAS, SEGUIMIENTO, PROPIEDADES, LEADS, CHATS, CORREOS, DOCS,
  OPERACIONES, FACTORES, MOTIVOS, OBJECIONES, FUENTES,
} from './datos.js';

// ---------- utilidades ----------
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const dinero = (n) => '$' + Math.round(n).toLocaleString('en-US');
export const persona = (id) => PERSONAS.find((p) => p.id === id) || null;
export const propiedad = (id) => PROPIEDADES.find((p) => p.id === id) || null;
export const lead = (id) => LEADS.find((l) => l.id === id) || null;
export const nombreDe = (id) => persona(id)?.nombre || 'Sin asignar';
export const primerNombre = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const lista = (arr) => (arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' y ' + arr[arr.length - 1]);

// ---------- permisos (sección 7 del documento) ----------
export const esMando = (u) => !!u && (u.rol === 'broker' || u.rol === 'gerente');
export const equipoDe = (u) => {
  if (!u) return [];
  if (u.rol === 'gerente') return PERSONAS.filter((p) => p.rol === 'asesor');
  if (u.rol === 'broker') return PERSONAS.filter((p) => p.rol === 'asesor' && p.broker === u.id);
  return [];
};
// Leads de otros asesores: la asesora los ve solo en resumen (decisión por confirmar en el documento).
export const vistaLead = (u, l) => {
  if (!u) return 'no';
  if (u.rol === 'gerente') return 'completo';
  if (u.rol === 'broker') return u.zonas.includes(l.zona) ? 'completo' : 'resumen';
  return l.asesor === u.id ? 'completo' : 'resumen';
};
export const brokerDe = (u) => (u?.rol === 'asesor' ? persona(u.broker) : null);
const quienAutoriza = (u, zona) => {
  const b = persona(ZONAS.find((z) => z.id === (zona || u?.zonas?.[0]))?.broker) || brokerDe(u);
  return [b, persona('hector')].filter(Boolean);
};

// ---------- lectura de lenguaje natural ----------
const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5 };
export function leerPrecio(t) {
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*(?:millones|millon|mdp|mill\b|m\b(?![²2]))(\s+y\s+medio)?/);
  if (m) { const v = parseFloat(m[1].replace(',', '.')); if (v > 0 && v < 100) return Math.round((v + (m[2] ? 0.5 : 0)) * 1e6); }
  m = t.match(/\b(un|dos|tres|cuatro|cinco)\s+millon(?:es)?(\s+y\s+medio)?/);
  if (m) return (NUM[m[1]] + (m[2] ? 0.5 : 0)) * 1e6;
  m = t.match(/(\d{1,3}(?:[,.\s]\d{3}){1,2})(?!\d)/);
  if (m) return parseInt(m[1].replace(/\D/g, ''), 10);
  m = t.match(/(\d{3,4})\s*mil\b/);
  if (m) return parseInt(m[1], 10) * 1000;
  return null;
}
export function interpretar(texto) {
  const t = norm(texto);
  const f = {};
  if (/\b(terrenos?|lotes?)\b/.test(t)) f.tipo = 'terreno';
  else if (/\b(casas?|residencias?|viviendas?)\b/.test(t)) f.tipo = 'casa';
  if (/\bnorte\b/.test(t)) f.zona = 'Zona Norte';
  else if (/\bsur\b/.test(t)) f.zona = 'Zona Sur';
  else if (/\bcentro\b/.test(t)) f.zona = 'Centro';
  let m = t.match(/(\d+|un|una|dos|tres|cuatro|cinco)\s*(?:rec\b|recamaras?|habitacion(?:es)?|cuartos?)/);
  if (m) f.rec = NUM[m[1]] || parseInt(m[1], 10);
  if (/infonavit/.test(t)) f.credito = 'Infonavit';
  else if (/fovis+te/.test(t)) f.credito = 'Fovissste';
  else if (/bancari|banco|hipotec/.test(t)) f.credito = 'Bancario';
  else if (/contado/.test(t)) f.credito = 'Contado';
  if (/familia|hijos/.test(t)) f.perfil = 'Familia';
  else if (/inversion/.test(t)) f.perfil = 'Inversionista';
  else if (/primera vivienda|primer hogar/.test(t)) f.perfil = 'Primera vivienda';
  const p = leerPrecio(t);
  if (p) { if (/(desde|minimo de|mas de|arriba de)\s*\$?\s*\d/.test(t) && !/hasta|maximo|menos de|tope/.test(t)) f.min = p; else f.max = p; }
  return f;
}
export const describirFiltros = (f) => [
  f.tipo === 'terreno' ? 'Terrenos' : f.tipo === 'casa' ? 'Casas' : 'Casas y terrenos',
  f.zona || 'Todas las zonas',
  f.rec ? `${f.rec} recámaras o más` : null,
  f.max ? `Hasta ${dinero(f.max)}` : null,
  f.min ? `Desde ${dinero(f.min)}` : null,
  f.credito ? `Acepta ${f.credito}` : null,
].filter(Boolean);

// ---------- conflictos entre fuentes ----------
// El CRM dice «Disponible», pero un chat, un correo o la etapa de otro lead dicen otra cosa.
export function conflictoDe(prop, usuario) {
  if (prop.estatus !== 'Disponible') return null;
  const ev = [];
  for (const l of LEADS) {
    if (l.interes !== prop.id || !['Oferta', 'Apartado', 'Contrato'].includes(l.etapa)) continue;
    const msg = CHATS[l.id]?.mensajes.find((x) => norm(x.texto).includes(norm(prop.nombre)) && /oferta|apart/.test(norm(x.texto)));
    const completo = vistaLead(usuario, l) === 'completo';
    if (msg) ev.push({ fuente: 'WhatsApp', fecha: msg.fecha, quien: l.asesor, texto: completo ? `En el chat de ${nombreDe(l.asesor)}, ${l.nombre} dice que ya firmó una oferta por esta casa.` : `Un cliente de ${nombreDe(l.asesor)} dice en su chat que ya firmó una oferta por esta casa.` });
    else ev.push({ fuente: 'CRM', fecha: l.creado, quien: l.asesor, texto: `El lead de ${nombreDe(l.asesor)} está en etapa «${l.etapa}» con esta propiedad.` });
  }
  for (const c of CORREOS) if (c.prop === prop.id && /oferta|apart/.test(norm(c.asunto + ' ' + c.resumen))) ev.push({ fuente: 'Correo', fecha: c.fecha, quien: null, texto: c.resumen });
  if (!ev.length) return null;
  const confirmar = [...new Set([...ev.map((e) => e.quien).filter(Boolean), ZONAS.find((z) => z.id === prop.zona)?.broker])].map(persona).filter(Boolean);
  return { crm: { estatus: prop.estatus, fecha: prop.datos.estatus[1] }, evidencias: ev, confirmar };
}

// ---------- inventario (misión 1) ----------
export function fichaDatos(prop, usuario) {
  const d = [
    { campo: 'Precio', valor: dinero(prop.precio), fuente: prop.datos.precio[0], fecha: prop.datos.precio[1] },
    { campo: 'Estatus', valor: prop.estatus, fuente: prop.datos.estatus[0], fecha: prop.datos.estatus[1] },
    { campo: prop.tipo === 'casa' ? 'Medidas y fotos' : 'Plano y medidas', valor: prop.tipo === 'casa' ? `${prop.rec} rec · ${prop.banos} baños · ${prop.m2} m²` : `${prop.m2} m² · ${prop.frente} × ${prop.fondo} m`, fuente: prop.datos.ficha[0], fecha: prop.datos.ficha[1] },
  ];
  if (prop.tipo === 'terreno') d.push({ campo: 'Escritura', valor: prop.escritura, fuente: 'Drive', fecha: '24 nov' });
  d.push(esMando(usuario)
    ? { campo: 'Precio mínimo', valor: dinero(prop.minimo), fuente: 'Drive', fecha: '18 nov', restringido: true }
    : { campo: 'Precio mínimo', oculto: true, pedir: quienAutoriza(usuario, prop.zona).map((p) => p.nombre) });
  return d;
}
export function buscarInventario(f, usuario) {
  const pasa = (p, g) => (!g.tipo || p.tipo === g.tipo) && (!g.zona || p.zona === g.zona) && (!g.rec || p.tipo !== 'casa' || p.rec >= g.rec)
    && (!g.max || p.precio <= g.max) && (!g.min || p.precio >= g.min) && (!g.credito || p.creditos.includes(g.credito));
  const todos = PROPIEDADES.filter((p) => pasa(p, f));
  const items = todos.filter((p) => p.estatus === 'Disponible').sort((a, b) => a.precio - b.precio)
    .map((p) => ({ prop: p, datos: fichaDatos(p, usuario), captador: persona(p.captador), conflicto: conflictoDe(p, usuario) }));
  const noDisponibles = todos.filter((p) => p.estatus !== 'Disponible');
  let cerca = [];
  if (!items.length && f.max) cerca = PROPIEDADES.filter((p) => p.estatus === 'Disponible' && pasa(p, { ...f, max: f.max * 1.08 })).slice(0, 2);
  if (!items.length && !cerca.length && f.zona) cerca = PROPIEDADES.filter((p) => p.estatus === 'Disponible' && pasa(p, { ...f, zona: null })).slice(0, 2);
  return { filtros: f, items, noDisponibles, cerca };
}

// ---------- casos parecidos (misión 2) ----------
export function casosParecidos(criterio) {
  const c = { tipo: criterio.tipo || 'casa', zona: criterio.zona || null, credito: criterio.credito || null };
  const intento = [c, { ...c, zona: null }, { ...c, credito: null }, { tipo: c.tipo }];
  let usados = c, ops = [];
  for (const k of intento) {
    ops = OPERACIONES.filter((o) => o.tipo === k.tipo && (!k.zona || o.zona === k.zona) && (!k.credito || o.credito === k.credito));
    usados = k;
    if (ops.length >= 4) break;
  }
  const gan = ops.filter((o) => o.ok), per = ops.filter((o) => !o.ok);
  const cuenta = (arr, llave) => { const m = {}; arr.forEach((o) => [].concat(o[llave] || []).forEach((x) => { m[x] = (m[x] || 0) + 1; })); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const dias = gan.map((o) => o.dias);
  const cerradores = {};
  gan.forEach((o) => { cerradores[o.asesor] = (cerradores[o.asesor] || 0) + 1; });
  return {
    criterio: usados, ampliado: usados !== c,
    etiqueta: [usados.tipo === 'casa' ? 'Casa' : 'Terreno', usados.zona, usados.credito].filter(Boolean).join(' · '),
    total: ops.length, ganados: gan.length, perdidos: per.length,
    promedioDias: dias.length ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length) : null,
    metaDias: METAS_EMPRESA.diasAContrato,
    funciono: cuenta(gan, 'f').map(([k, n]) => ({ id: k, texto: FACTORES[k], n, de: gan.length })),
    fallo: cuenta(per, 'motivo').map(([k, n]) => ({ id: k, texto: MOTIVOS[k], n, de: per.length })),
    personas: Object.entries(cerradores).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ persona: persona(id), n })),
    casos: ops.map((o) => ({ ...o, quien: persona(o.asesor), fuentes: o.ok ? ['CRM', 'WhatsApp', 'Drive'] : ['CRM', 'WhatsApp'] })),
  };
}

// ---------- ficha del lead y mensaje (misión 3) ----------
// Lee el chat de WhatsApp y propone cada campo con el mensaje del que salió.
export function armarFicha(leadId, usuario) {
  const l = lead(leadId); const chat = CHATS[leadId];
  if (!l || !chat) return null;
  const suyos = chat.mensajes.filter((m) => m.de === 'lead');
  const busca = (re) => suyos.filter((m) => re.test(norm(m.texto)));
  const ids = (arr) => arr.map((m) => m.id);
  const conPrecio = suyos.map((m) => ({ m, v: leerPrecio(norm(m.texto)) })).filter((x) => x.v);
  const tope = conPrecio.length ? Math.max(...conPrecio.map((x) => x.v)) : l.presupuesto;
  const cred = busca(/infonavit|fovis+te|bancari|contado/);
  const precalOk = chat.mensajes.some((m, i) => m.de === 'asesor' && /precalific/.test(norm(m.texto)) && /\b(si|ya la tengo|ya cuento)\b/.test(norm(chat.mensajes[i + 1]?.texto)));
  const suma = busca(/esposo|esposa|pareja|ahorros/);
  const hijos = busca(/hij[oa]s?/); const escuelas = busca(/escuela/); const jardin = busca(/jardin|patio/);
  const urgencia = busca(/urge|antes de|cuanto antes|mudar|cambiarnos/); const visita = busca(/ver(las|la)?\b.*(fin de semana|sabado|domingo|hoy|manana)|visita/);
  const resp = chat.mensajes.find((m, i) => m.de === 'lead' && /precalific/.test(norm(chat.mensajes[i - 1]?.texto)));

  const pide = [escuelas.length ? 'cerca de escuelas' : null, jardin.length ? 'con patio o jardín' : null].filter(Boolean);
  const necesidades = `${l.rec ? `${l.rec} recámaras ` : ''}en ${l.zona}${pide.length ? ', ' + lista(pide) : ''}`;
  const edad = hijos[0]?.texto.match(/(\d+)\s*y\s*(\d+)\s*años/);
  const senales = [
    precalOk ? { t: 'Ya tiene su precalificación', o: resp ? [resp.id] : [] } : null,
    urgencia.length ? { t: /enero/.test(norm(urgencia[0].texto)) ? 'Quiere mudarse antes de que termine enero' : 'Tiene prisa por mudarse', o: ids(urgencia) } : null,
    visita.length ? { t: 'Pidió ver las casas este fin de semana', o: ids(visita) } : null,
  ].filter(Boolean);

  const busqueda = buscarInventario({ tipo: l.tipo, zona: l.zona, rec: l.rec, max: tope, credito: l.credito }, usuario);
  const limpias = busqueda.items.filter((x) => !x.conflicto);
  const sugeridas = [...limpias].sort((a, b) => (b.prop.cercaEscuelas ? 1 : 0) - (a.prop.cercaEscuelas ? 1 : 0)).slice(0, 2).map((x) => x.prop);
  const descartadas = busqueda.items.filter((x) => x.conflicto).map((x) => x.prop);

  const campos = [
    { id: 'presupuesto', etiqueta: 'Presupuesto', valor: `Hasta ${dinero(tope)}`, origen: ids(conPrecio.map((x) => x.m)) },
    { id: 'credito', etiqueta: 'Tipo de crédito', valor: `${l.credito}${precalOk ? ', con precalificación lista' : ', precalificación por confirmar'}${suma.length ? '. Suma el crédito de su esposo y ahorros' : ''}`, origen: [...new Set([...ids(cred), ...(resp ? [resp.id] : []), ...ids(suma)])] },
    { id: 'perfil', etiqueta: 'Perfil', valor: `${hijos.length ? `Familia con dos hijos${edad ? ` (${edad[1]} y ${edad[2]} años)` : ''}` : l.perfil}. Busca casa de ${necesidades}`, origen: [...new Set([suyos[0]?.id, ...ids(hijos), ...ids(jardin)].filter(Boolean))] },
    { id: 'senales', etiqueta: 'Señales de compra', valor: senales.map((s) => s.t).join('. ') || 'Sin señales claras todavía', origen: [...new Set(senales.flatMap((s) => s.o))] },
  ];
  const nombre = primerNombre(l.nombre); const yo = primerNombre(usuario?.nombre || 'tu asesora');
  const props = sugeridas.map((p) => p.nombre);
  const mensaje = `Hola, ${nombre}. Te propongo ver ${lista(props)} el sábado 5 de diciembre a las 11:00 am${sugeridas.every((p) => p.cercaEscuelas) ? '; las dos quedan a menos de 10 minutos de una primaria' : ''}. Si les acomoda más el domingo 6 a las 12:00 pm, también puedo. Lleva tu precalificación de ${l.credito} para dejar todo listo ese mismo día. ¿Qué horario prefieren? ${yo}, de ${EMPRESA.nombre}.`;
  return {
    lead: l, chat, campos, sugeridas, descartadas, mensaje, etapaSugerida: 'Contactado',
    porQue: ['Dos casas por visita: así cerraron 4 de 5 casos parecidos.', 'Dos horarios concretos y recordatorio de la precalificación, como marca el guion de primera llamada.'],
  };
}

// ---------- ¿con quién hablo? ----------
export function mejorCerrador(zona, credito) {
  const m = {};
  OPERACIONES.filter((o) => o.ok && o.zona === zona && (!credito || o.credito === credito)).forEach((o) => { if (persona(o.asesor)?.rol === 'asesor') m[o.asesor] = (m[o.asesor] || 0) + 1; });
  const top = Object.entries(m).sort((a, b) => b[1] - a[1])[0];
  return top ? { persona: persona(top[0]), n: top[1] } : null;
}
export function conQuien(usuario, tema = '') {
  const t = norm(tema);
  const zona = usuario?.zonas?.[0] || 'Zona Norte';
  if (t) {
    const hits = PERSONAS.filter((p) => p.id !== usuario?.id).map((p) => ({ p, s: p.temas.filter((k) => t.includes(k)).length + (p.zonas.includes(zona) && p.rol !== 'apoyo' ? 0.4 : 0) }))
      .filter((x) => x.s >= 1).sort((a, b) => b.s - a.s).slice(0, 3);
    if (hits.length) return hits.map((x) => ({ persona: x.p, motivo: x.p.ayuda }));
  }
  const b = persona(ZONAS.find((z) => z.id === zona)?.broker);
  const top = mejorCerrador(zona, 'Infonavit') || mejorCerrador(zona);
  const out = [];
  if (b && b.id !== usuario?.id) out.push({ persona: b, motivo: `Tu broker en ${zona}. ${b.ayuda}` });
  if (top && top.persona.id !== usuario?.id) out.push({ persona: top.persona, motivo: `${top.persona.ayuda} Lleva ${plural(top.n, 'cierre', 'cierres')} de ese tipo este año.` });
  out.push({ persona: persona('tomas'), motivo: persona('tomas').ayuda }, { persona: persona('anapaula'), motivo: persona('anapaula').ayuda });
  if (usuario?.rol !== 'gerente') out.push({ persona: persona('hector'), motivo: persona('hector').ayuda });
  return out;
}

// ---------- leads visibles ----------
export function leadsPara(usuario, vivo = {}) {
  const parches = vivo.leads || {};
  return LEADS.map((l) => ({ ...l, ...(parches[l.id] || {}) }))
    .filter((l) => !(usuario?.rol === 'asesor' && l.asesor === usuario.id && l.tras && vivo.modo === 'misiones' && !vivo.misiones?.[l.tras]))
    .map((l) => ({ lead: l, vista: vistaLead(usuario, l) }))
    .filter((x) => usuario?.rol !== 'asesor' || x.lead.asesor === usuario.id || (usuario.zonas.includes(x.lead.zona) && (vivo.modo !== 'misiones' || vivo.misiones?.[3])));
}
export const siguientePaso = (l, vivo = {}) => {
  if (l.id === 'L-201') {
    if (vivo.visita) return 'Confirmar la visita del sábado un día antes';
    if (vivo.mensajeAprobado) return 'Esperar respuesta de Andrea y confirmar la visita';
    if (vivo.fichaAprobada) return 'Aprobar el mensaje para agendar la visita';
    return vivo.misiones?.[2] ? 'Revisar la ficha y el mensaje que preparó Brisa' : 'Responderle con opciones de inventario';
  }
  if (!l.respondido) return 'Dar el primer contacto: lleva esperando desde ' + l.creado.split('·').pop().trim();
  return { Contactado: 'Proponer dos horarios de visita', 'Visita agendada': 'Confirmar la visita un día antes', 'Visita realizada': 'Dar seguimiento en menos de 24 horas', Oferta: 'Esperar respuesta del propietario', Apartado: 'Preparar documentos para contrato', Contrato: 'Acompañar la firma' }[l.etapa] || 'Revisar';
};

// ---------- seguimiento de gerencia (sección 8) ----------
export function gerencia(usuario, vivo = {}) {
  const equipo = equipoDe(usuario); const meta = SEGUIMIENTO.metaSemanal;
  const fila = (p) => {
    const s = { ...SEGUIMIENTO.asesores[p.id] };
    if (p.id === 'maria') {
      const at = vivo.atendidos || 0, fi = vivo.fichaAprobada ? 1 : 0;
      s.hoy = [at, fi]; s.semana = [at, fi, vivo.visita ? 1 : 0]; s.misiones = Object.values(vivo.misiones || {}).filter(Boolean).length;
    }
    const sinResp = LEADS.filter((l) => l.asesor === p.id && !l.respondido && !(p.id === 'maria' && ((vivo.leads || {})[l.id]?.respondido || (l.tras && vivo.modo === 'misiones' && !vivo.misiones?.[3])))).length;
    const avance = Math.round(((s.semana[0] / meta.leads) + (s.semana[1] / meta.fichas) + (s.semana[2] / meta.visitas)) / 3 * 100);
    return { persona: p, broker: persona(p.broker), hoy: { atendidos: s.hoy[0], fichas: s.hoy[1], sinRespuesta: sinResp }, semana: { leads: s.semana[0], fichas: s.semana[1], visitas: s.semana[2], avance },
      pasada: { leads: s.pasada[0], fichas: s.pasada[1], visitas: s.pasada[2], contratos: s.pasada[3] }, dVisita: s.dVisita, dContrato: s.dContrato, misiones: s.misiones, cierres: s.cierres, comision: s.comision };
  };
  const filas = equipo.map(fila);
  const suma = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const prom = (arr, f) => { const v = arr.map(f).filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : null; };
  const grupo = (fs) => ({ atendidos: suma(fs, (x) => x.hoy.atendidos), fichas: suma(fs, (x) => x.hoy.fichas), sinRespuesta: suma(fs, (x) => x.hoy.sinRespuesta),
    semLeads: suma(fs, (x) => x.semana.leads), semFichas: suma(fs, (x) => x.semana.fichas), semVisitas: suma(fs, (x) => x.semana.visitas),
    pasLeads: suma(fs, (x) => x.pasada.leads), pasFichas: suma(fs, (x) => x.pasada.fichas), pasVisitas: suma(fs, (x) => x.pasada.visitas), pasContratos: suma(fs, (x) => x.pasada.contratos),
    dVisita: prom(fs, (x) => x.dVisita), dContrato: prom(fs, (x) => x.dContrato), n: fs.length });
  const brokers = [...new Set(filas.map((f) => f.broker?.id))].filter(Boolean).map((id) => ({ broker: persona(id), filas: filas.filter((f) => f.broker?.id === id), ...grupo(filas.filter((f) => f.broker?.id === id)) }));
  const sinAsignar = LEADS.filter((l) => !l.asesor && (usuario?.rol === 'gerente' || usuario?.zonas.includes(l.zona)));
  return { filas, brokers, total: grupo(filas), meta, sinAsignar, empresa: SEGUIMIENTO.empresa, metas: METAS_EMPRESA, evitadas: vivo.evitadas || 0 };
}

// ---------- memoria: lo que aprende de los resultados (sección 4) ----------
export function kpisMemoria(vivo = {}) {
  const gan = OPERACIONES.filter((o) => o.ok), per = OPERACIONES.filter((o) => !o.ok);
  return { ganados: gan.length, perdidos: per.length, promedioDias: Math.round(gan.reduce((a, o) => a + o.dias, 0) / gan.length), metaDias: METAS_EMPRESA.diasAContrato, fichasAprendidas: vivo.fichaAprobada ? 1 : 0 };
}
export function mapaEntidades() {
  const clientes = OPERACIONES.filter((o) => o.ok).length;
  return [
    { id: 'propiedad', nombre: 'Propiedad', n: PROPIEDADES.length, fuentes: ['CRM', 'Drive'], ej: PROPIEDADES.slice(0, 3).map((p) => `${p.nombre} · ${dinero(p.precio)}`) },
    { id: 'zona', nombre: 'Zona', n: ZONAS.length, fuentes: ['CRM'], ej: ZONAS.map((z) => `${z.id} · ${z.d}`) },
    { id: 'lead', nombre: 'Lead', n: LEADS.length, fuentes: ['CRM', 'WhatsApp', 'Correo'], ej: LEADS.slice(0, 3).map((l) => `${l.nombre} · ${l.etapa}`) },
    { id: 'cliente', nombre: 'Cliente', n: clientes, fuentes: ['CRM'], ej: OPERACIONES.filter((o) => o.ok).slice(0, 3).map((o) => `${o.cliente} · ${o.prop}`) },
    { id: 'objecion', nombre: 'Objeción', n: OBJECIONES.length, fuentes: ['WhatsApp', 'CRM'], ej: OBJECIONES.slice(0, 3).map((o) => `${o.texto} · ${o.veces} veces`) },
    { id: 'contrato', nombre: 'Contrato', n: clientes, fuentes: ['CRM', 'Drive'], ej: OPERACIONES.filter((o) => o.ok).slice(0, 3).map((o) => `${o.id} · ${o.dias} días · ${o.fecha}`) },
    { id: 'persona', nombre: 'Persona', n: PERSONAS.length, fuentes: ['CRM'], ej: PERSONAS.slice(0, 3).map((p) => `${p.nombre} · ${p.puesto}`) },
  ];
}

// ---------- búsqueda general en todas las fuentes ----------
const VACIAS = new Set(['para', 'como', 'cual', 'cuales', 'donde', 'esta', 'este', 'esto', 'tengo', 'tiene', 'tenemos', 'sobre', 'quiero', 'puedo', 'puedes', 'dime', 'algo', 'cuando', 'porque', 'pero', 'hola', 'brisa', 'favor', 'hace', 'hacer', 'saber', 'sabes', 'mas', 'los', 'las', 'del', 'que', 'una', 'con', 'por', 'hay', 'mis']);
export function buscarEnTodo(texto, usuario) {
  const pal = norm(texto).split(/[^a-z0-9ñ]+/).filter((w) => w.length >= 3 && !VACIAS.has(w));
  if (!pal.length) return [];
  const mando = esMando(usuario);
  const fichas = [
    ...PROPIEDADES.map((p) => ({ fuente: p.datos.estatus[0], fecha: p.datos.estatus[1], titulo: p.nombre, texto: `${p.tipo === 'casa' ? 'Casa' : 'Terreno'} en ${p.zona}, ${dinero(p.precio)}, ${p.estatus.toLowerCase()}. ${p.desc}`, extra: p.colonia + ' ' + (p.extras || []).join(' ') })),
    ...DOCS.filter((d) => d.ve === 'todos' || mando).map((d) => ({ fuente: 'Drive', fecha: d.fecha, titulo: d.nombre, texto: d.resumen, extra: d.temas.join(' ') + ' ' + d.carpeta })),
    ...CORREOS.map((c) => ({ fuente: 'Correo', fecha: c.fecha, titulo: c.asunto, texto: c.resumen, extra: c.de })),
    ...LEADS.map((l) => ({ l, v: vistaLead(usuario, l) })).map(({ l, v }) => ({ fuente: 'CRM', fecha: l.creado.split('·')[0].trim(), titulo: v === 'completo' ? l.nombre : `Lead de ${nombreDe(l.asesor)}`, texto: v === 'completo' ? `${l.etapa}. ${l.nota}` : `${l.tipo === 'casa' ? 'Casa' : 'Terreno'} en ${l.zona}, etapa ${l.etapa}. Solo ves el resumen.`, extra: v === 'completo' ? `${l.zona} ${l.credito} ${l.canal}` : l.zona })),
    ...PERSONAS.map((p) => ({ fuente: 'CRM', fecha: 'directorio', titulo: p.nombre, texto: `${p.puesto}. ${p.ayuda}`, extra: p.temas.join(' ') })),
    ...OBJECIONES.map((o) => ({ fuente: o.fuente, fecha: 'últimos 12 meses', titulo: `Objeción: ${o.texto}`, texto: `Apareció ${o.veces} veces. Lo que funcionó: ${o.respuesta}`, extra: o.id })),
  ];
  return fichas.map((f) => { const t = norm(f.titulo), b = norm(f.texto + ' ' + f.extra); return { ...f, s: pal.reduce((a, w) => a + (t.includes(w) ? 2 : b.includes(w) ? 1 : 0), 0) }; })
    .filter((f) => f.s >= Math.min(2, pal.length)).sort((a, b) => b.s - a.s).slice(0, 4);
}

// ---------- explicaciones para quien empieza ----------
const GLOSARIO = {
  inventario: 'Cada dato lleva su fuente y su fecha para que sepas qué tan fresco está. Si dos fuentes se contradicen, te aviso antes de que ofrezcas la propiedad.',
  casos: 'Un «caso parecido» es una operación pasada con el mismo tipo de propiedad, zona y crédito. Sirve para repetir lo que cerró y evitar lo que tumbó la venta.',
  ficha: 'La ficha es el registro del cliente en el CRM. La precalificación es el documento donde el Infonavit o el banco dicen cuánto le prestan.',
  credito: 'Infonavit es el crédito de quienes cotizan en empresas privadas; Fovissste, el de trabajadores del Estado; el bancario lo da un banco con preaprobación.',
};
const conDetalle = (r, ctx, llave) => { if (ctx.detalle && ctx.detalle !== 'directo' && GLOSARIO[llave]) r.explica = GLOSARIO[llave]; return r; };

// ---------- respuestas ----------
const SUGERENCIAS = {
  asesor: ['¿Qué casas tenemos en Zona Norte de 3 recámaras hasta $3.5 millones?', '¿Qué funcionó en casos parecidos con Infonavit?', '¿Con quién hablo sobre escrituras?', '¿Cuál es el precio mínimo de Mirador 12?'],
  broker: ['Resumen de hoy de mi equipo', '¿Quién necesita apoyo esta semana?', 'Leads sin respuesta', '¿Cuál es el precio mínimo de Mirador 12?'],
  gerente: ['Resumen de hoy de la empresa', '¿Quién necesita apoyo esta semana?', 'Leads sin respuesta', '¿Cómo vamos contra la meta de 38 días?'],
};
export const sugerenciasPara = (u) => SUGERENCIAS[u?.rol] || SUGERENCIAS.asesor;

const propMencionada = (t) => PROPIEDADES.find((p) => t.includes(norm(p.nombre))) || PROPIEDADES.find((p) => { const n = norm(p.nombre).replace(/\b(los|las|del|de|la|el|casa|lote|terreno|residencial|villa|quinta|paseo)\b/g, '').trim().split(/\s+/); return n.length >= 1 && n[0].length > 3 && n.every((w) => t.includes(w)); });
const leadMencionado = (t, usuario, vivo) => leadsPara(usuario, vivo).find((x) => x.vista === 'completo' && t.includes(norm(primerNombre(x.lead.nombre))))?.lead;

export function responder(pregunta, ctx = {}) {
  const u = ctx.usuario; const vivo = ctx.vivo || {};
  const t = norm(pregunta);
  const tiene = (...p) => p.some((x) => (x instanceof RegExp ? x.test(t) : t.includes(x)));
  const r = { intencion: 'general', texto: '', bloques: [], sugerencias: [], efectos: [], gesto: null };
  if (!t.trim()) { r.texto = 'Escríbeme tu pregunta y la busco en las fuentes conectadas.'; return r; }
  const mando = esMando(u);

  // Recordar algo
  if (tiene(/\b(recuerda|anota|ten en cuenta|apunta)\b/)) {
    const que = pregunta.replace(/^.*?\b(recuerda|anota|ten en cuenta|apunta)\b(\s+que)?[:,\s]*/i, '').trim();
    if (que.length < 4) { r.texto = 'Dime qué quieres que recuerde. Por ejemplo: «Recuerda que prefiero llamar a mis leads antes de las 10».'; return r; }
    const nota = que.charAt(0).toUpperCase() + que.slice(1);
    r.intencion = 'recordar'; r.texto = `Anotado en tu memoria: «${nota}». Puedes editarlo o borrarlo en Memoria.`; r.efectos.push({ tipo: 'nota', texto: nota }); r.gesto = 'asentir';
    return r;
  }

  // Datos restringidos: precio mínimo y comisiones
  if (tiene('precio minimo', 'minimo del propietario', 'minimo que acepta', 'lo menos que acepta', /cuanto es lo menos/)) {
    const p = propMencionada(t);
    r.intencion = 'permiso';
    if (mando) {
      if (p) { r.texto = `El precio mínimo de ${p.nombre} es ${dinero(p.minimo)}; está publicada en ${dinero(p.precio)}. Las asesoras no ven este dato.`; r.bloques.push({ tipo: 'fuentes', items: [{ fuente: 'Drive', detalle: 'Precios mínimos por propiedad.xlsx', fecha: '18 nov' }] }); }
      else { r.texto = 'Tú sí ves los precios mínimos. Dime de qué propiedad y te lo doy con su fuente.'; }
      r.gesto = 'asentir';
    } else {
      const quienes = quienAutoriza(u, p?.zona);
      r.texto = `El precio mínimo que acepta el propietario no lo ves con tu rol${p ? `, tampoco el de ${p.nombre}` : ''}. Solo lo ven el broker y el gerente. Pídeselo a ${lista(quienes.map((x) => x.nombre))}.`;
      r.bloques.push({ tipo: 'aviso', nivel: 'permiso', titulo: 'Dato restringido por permisos', texto: 'Puedes negociar a partir del precio publicado; si el cliente hace una contraoferta, pásala a tu broker.' });
      r.bloques.push({ tipo: 'personas', items: quienes.map((x) => ({ persona: x, motivo: x.ayuda })) });
      r.gesto = 'negar';
    }
    return r;
  }
  if (tiene('comision', 'cuanto gana', 'cuanto cobra', 'cuanto ha ganado')) {
    r.intencion = 'permiso';
    const otra = PERSONAS.find((p) => p.rol === 'asesor' && p.id !== u?.id && t.includes(norm(primerNombre(p.nombre))));
    if (mando) {
      const eq = gerencia(u, vivo).filas;
      r.texto = u.rol === 'gerente' ? 'Como gerente ves las comisiones de toda la empresa.' : 'Como broker ves las comisiones de tu equipo.';
      r.bloques.push({ tipo: 'lista', titulo: 'Comisiones acumuladas del año', items: eq.map((f) => `${f.persona.nombre}: ${dinero(f.comision)} · ${plural(f.cierres, 'cierre', 'cierres')}`) }, { tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Operaciones cerradas', fecha: HOY.corto }] });
    } else if (otra) {
      r.texto = `Las comisiones de ${otra.nombre} no las ves: cada asesora ve solo las suyas. Si lo necesitas para una operación compartida, pregúntale a ${lista(quienAutoriza(u).map((x) => x.nombre))}.`;
      r.bloques.push({ tipo: 'aviso', nivel: 'permiso', titulo: 'Dato restringido por permisos', texto: 'Las comisiones ajenas solo las ven el broker y el gerente.' }); r.gesto = 'negar';
    } else {
      const p = propiedad('almendros-21');
      r.texto = `Solo ves tus comisiones. Hoy llevas ${dinero(SEGUIMIENTO.asesores[u?.id]?.comision || 0)} acumulados. Como referencia, una casa como ${p.nombre} deja ${p.comisionPct}% de comisión a la operación; el reparto lo confirma tu broker.`;
      r.bloques.push({ tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Tus operaciones', fecha: HOY.corto }] });
    }
    return r;
  }

  // Seguimiento de gerencia
  if (tiene('resumen', 'como va el equipo', 'como vamos', 'quien necesita', 'avance', 'meta de 38', 'equipo') || (tiene('sin respuesta', 'pendientes del equipo') && mando)) {
    if (!mando && tiene('resumen', 'equipo', 'quien necesita', 'como vamos')) {
      r.intencion = 'permiso'; r.texto = `El seguimiento del equipo lo ven los brokers y el gerente. Lo tuyo sí te lo puedo resumir: pregúntame «¿qué me falta hoy?».`; r.gesto = 'negar'; return r;
    }
    if (mando) {
      const g = gerencia(u, vivo); r.intencion = 'gerencia';
      if (tiene('quien necesita', 'apoyo')) {
        const flojos = [...g.filas].filter((f) => f.persona.id !== 'maria' || f.semana.leads > 0).sort((a, b) => (b.hoy.sinRespuesta - a.hoy.sinRespuesta) || ((b.dContrato || 0) - (a.dContrato || 0))).slice(0, 3);
        r.texto = `Quienes más apoyo necesitan: ${lista(flojos.map((f) => f.persona.nombre))}. Lo mido por leads sin respuesta y días hasta el contrato, no por cada mensaje.`;
        r.bloques.push({ tipo: 'lista', titulo: 'Por qué', items: flojos.map((f) => `${f.persona.nombre}: ${plural(f.hoy.sinRespuesta, 'lead sin respuesta', 'leads sin respuesta')} y ${f.dContrato ?? 'sin dato de'} días hasta el contrato (meta ${g.metas.diasAContrato})`) });
      } else if (tiene('sin respuesta')) {
        const pend = LEADS.filter((l) => !l.respondido && (!l.asesor || g.filas.some((f) => f.persona.id === l.asesor)));
        r.texto = `Hay ${plural(pend.length, 'lead sin respuesta', 'leads sin respuesta')} en tu vista${g.sinAsignar.length ? `, ${plural(g.sinAsignar.length, 'de ellos sin asesor asignado', 'de ellos sin asesor asignado')}` : ''}.`;
        r.bloques.push({ tipo: 'lista', titulo: 'Leads sin respuesta', items: pend.map((l) => `${l.nombre} · ${l.zona} · ${nombreDe(l.asesor)} · desde ${l.creado}`) });
      } else if (tiene('38', 'contrato', 'dias')) {
        r.texto = `El equipo promedia ${g.total.dContrato} días de lead a contrato; la meta es ${g.metas.diasAContrato}. A la visita llegan en ${g.total.dVisita} días (meta ${g.metas.diasAVisita}).`;
        r.bloques.push({ tipo: 'lista', titulo: 'Días hasta el contrato por asesor', items: g.filas.filter((f) => f.dContrato).sort((a, b) => a.dContrato - b.dContrato).map((f) => `${f.persona.nombre}: ${f.dContrato} días`) });
      } else {
        r.texto = `Hoy van ${plural(g.total.atendidos, 'lead atendido', 'leads atendidos')}, ${plural(g.total.fichas, 'ficha aprobada', 'fichas aprobadas')} y ${plural(g.total.sinRespuesta + g.sinAsignar.length, 'lead sin respuesta', 'leads sin respuesta')}. En la semana llevan ${g.total.semVisitas} visitas agendadas.`;
        r.bloques.push({ tipo: 'kpis', items: [{ e: 'Leads atendidos hoy', v: g.total.atendidos }, { e: 'Fichas aprobadas hoy', v: g.total.fichas }, { e: 'Sin respuesta', v: g.total.sinRespuesta + g.sinAsignar.length }] });
        r.bloques.push({ tipo: 'accion', etiqueta: 'Abrir el seguimiento de gerencia', ir: '#/gerencia' });
      }
      r.bloques.push({ tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Leads, fichas y operaciones', fecha: HOY.corto }] });
      return r;
    }
  }

  // Casos parecidos
  if (tiene('que funciono', 'que ha funcionado', 'casos parecidos', 'casos similares', 'casos como', 'que sirvio', 'patrones', /por que se (cayeron|pierden|perdieron)/)) {
    const f = interpretar(pregunta); const mio = (tiene('mi lead', 'mi cliente') || !f.tipo) ? (ctx.lead || lead('L-201')) : null;
    const crit = { tipo: f.tipo || mio?.tipo, zona: f.zona || mio?.zona, credito: f.credito || mio?.credito };
    const c = casosParecidos(crit);
    r.intencion = 'casos'; r.datos = c; r.gesto = 'asentir';
    r.texto = `Encontré ${plural(c.total, 'caso parecido', 'casos parecidos')} (${c.etiqueta}): ${c.ganados} se cerraron y ${c.perdidos} se cayeron.${c.promedioDias ? ` Los que cerraron tardaron ${c.promedioDias} días en promedio hasta el contrato; la meta es ${c.metaDias}.` : ''}${c.ampliado ? ' Amplié la búsqueda porque había pocos casos idénticos.' : ''}`;
    r.bloques.push({ tipo: 'patrones', datos: c }, { tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: `${c.total} operaciones`, fecha: 'abr a oct 2026' }, { fuente: 'WhatsApp', detalle: 'Conversaciones de cada caso', fecha: 'abr a oct 2026' }, { fuente: 'Drive', detalle: 'Contratos firmados', fecha: 'abr a oct 2026' }] });
    r.sugerencias = ['¿Con quién hablo sobre Infonavit?', 'Arma la ficha de Andrea'];
    return conDetalle(r, ctx, 'casos');
  }

  // Ficha y mensaje
  if (tiene('ficha', 'mensaje para', 'agendar la visita', 'agenda la visita', 'seguimiento para') && !tiene('ficha de la casa', 'ficha pdf', 'ficha tecnica')) {
    const l = leadMencionado(t, u, vivo) || ctx.lead || (u?.rol === 'asesor' ? lead('L-201') : null);
    const f = l && armarFicha(l.id, u);
    if (f) {
      r.intencion = 'ficha'; r.datos = f; r.gesto = 'asentir';
      r.texto = `Leí el chat de WhatsApp con ${primerNombre(l.nombre)} y armé su ficha y el mensaje para agendar la visita. No guardo ni envío nada hasta que lo apruebes.`;
      r.bloques.push({ tipo: 'ficha', datos: f }, { tipo: 'accion', etiqueta: 'Revisar y aprobar', ir: '#/mision/3' });
      return conDetalle(r, ctx, 'ficha');
    }
  }

  // ¿Con quién hablo?
  if (tiene('con quien', 'a quien', 'quien sabe', 'quien me ayuda', 'quien ve', 'quien lleva', 'quien es')) {
    const ps = conQuien(u, t); r.intencion = 'personas';
    r.texto = `Para eso, habla con ${lista(ps.slice(0, 2).map((x) => x.persona.nombre))}.`;
    r.bloques.push({ tipo: 'personas', items: ps }, { tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Directorio y cierres por asesor', fecha: HOY.corto }] });
    r.efectos.push({ tipo: 'evitada' });
    return r;
  }

  // Una propiedad en particular
  const pm = propMencionada(t);
  if (pm && !tiene('casos')) {
    const cf = conflictoDe(pm, u); r.intencion = 'propiedad';
    r.texto = cf ? `${pm.nombre} aparece como disponible en el CRM, pero otras fuentes dicen que ya tiene oferta. Confírmalo antes de ofrecerla.` : `${pm.nombre}: ${pm.tipo === 'casa' ? 'casa' : 'terreno'} en ${pm.zona}, ${dinero(pm.precio)}, ${pm.estatus.toLowerCase()}. La captó ${nombreDe(pm.captador)}.${pm.aviso ? ' ' + pm.aviso : ''}`;
    r.bloques.push({ tipo: 'propiedades', items: [{ prop: pm, datos: fichaDatos(pm, u), captador: persona(pm.captador), conflicto: cf }] });
    const ds = DOCS.filter((d) => d.prop === pm.id && (d.ve === 'todos' || mando));
    if (ds.length) r.bloques.push({ tipo: 'fuentes', items: ds.map((d) => ({ fuente: 'Drive', detalle: d.nombre, fecha: d.fecha })) });
    r.gesto = cf ? 'avisar' : 'asentir';
    return r;
  }

  // Inventario
  const f = interpretar(pregunta);
  if (tiene(/\b(casas?|terrenos?|lotes?|propiedad(es)?|inventario|disponibles?|opciones)\b/) && !tiene('lead', 'cliente')) {
    const b = buscarInventario(f, u); r.intencion = 'inventario'; r.datos = b;
    const conf = b.items.filter((x) => x.conflicto);
    const que = `${f.tipo === 'terreno' ? 'terrenos disponibles' : f.tipo === 'casa' ? 'casas disponibles' : 'propiedades disponibles'}${f.zona ? ` en ${f.zona}` : ''}${f.rec ? ` de ${f.rec} recámaras o más` : ''}${f.max ? ` hasta ${dinero(f.max)}` : ''}${f.credito ? ` que aceptan ${f.credito}` : ''}`;
    if (!b.items.length) {
      r.texto = `No encontré ${que}.${b.cerca.length ? ` Lo más cercano es ${lista(b.cerca.map((p) => `${p.nombre} (${dinero(p.precio)}, ${p.zona})`))}.` : ''}`; r.gesto = 'negar';
    } else {
      r.texto = `Encontré ${plural(b.items.length, '', '').trim()} ${que}.${conf.length ? ` Ojo con ${lista(conf.map((x) => x.prop.nombre))}: el CRM la marca disponible, pero un chat dice que ya tiene oferta.` : ''}${b.noDisponibles.length ? ` ${lista(b.noDisponibles.map((p) => p.nombre))} cumple el filtro, pero está ${b.noDisponibles[0].estatus.toLowerCase()}.` : ''}`;
      r.bloques.push({ tipo: 'propiedades', items: b.items });
      r.gesto = conf.length ? 'avisar' : 'asentir';
    }
    r.bloques.push({ tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Inventario y estatus', fecha: HOY.corto }, { fuente: 'Drive', detalle: 'Fichas y planos', fecha: '24 nov' }, { fuente: 'WhatsApp', detalle: 'Chats cruzados para detectar conflictos', fecha: HOY.corto }] });
    r.sugerencias = ['¿Qué funcionó en casos parecidos?', '¿Con quién confirmo Paseo del Roble 48?'];
    r.efectos.push({ tipo: 'evitada' });
    return conDetalle(r, ctx, 'inventario');
  }

  // Leads
  if (tiene('lead', 'cliente', 'sin respuesta', 'pendiente')) {
    const ls = leadsPara(u, vivo); const lm = leadMencionado(t, u, vivo); r.intencion = 'leads';
    if (lm) {
      r.texto = `${lm.nombre}: busca ${lm.tipo} en ${lm.zona}${lm.rec ? ` de ${lm.rec} recámaras` : ''}, hasta ${dinero(lm.presupuesto)}, con ${lm.credito}. Etapa: ${lm.etapa}. Siguiente paso: ${siguientePaso(lm, vivo).toLowerCase()}.`;
      r.bloques.push({ tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: `Lead ${lm.id}`, fecha: lm.creado }, ...(CHATS[lm.id] ? [{ fuente: 'WhatsApp', detalle: `${CHATS[lm.id].mensajes.length} mensajes`, fecha: HOY.corto }] : [])] });
    } else {
      const mios = ls.filter((x) => x.vista === 'completo'); const pend = mios.filter((x) => !x.lead.respondido);
      r.texto = tiene('sin respuesta', 'pendiente') ? `Tienes ${plural(pend.length, 'lead sin respuesta', 'leads sin respuesta')}${pend.length ? ': ' + lista(pend.map((x) => x.lead.nombre)) : ''}.` : `Tienes ${plural(mios.length, 'lead activo', 'leads activos')}${ls.length > mios.length ? ` y ves en resumen ${ls.length - mios.length} más de tu zona` : ''}.`;
      r.bloques.push({ tipo: 'lista', titulo: 'Tus leads y su siguiente paso', items: mios.map((x) => `${x.lead.nombre} · ${x.lead.etapa} · ${siguientePaso(x.lead, vivo)}`) }, { tipo: 'fuentes', items: [{ fuente: 'CRM', detalle: 'Leads asignados', fecha: HOY.corto }] });
    }
    return r;
  }

  // Mi día
  if (tiene('que me falta', 'mis metas', 'mi dia', 'que sigue', 'que hago', 'mision')) {
    const hechas = Object.values(vivo.misiones || {}).filter(Boolean).length; r.intencion = 'dia';
    r.texto = vivo.modo === 'profesional'
      ? `Hoy llevas ${vivo.atendidos || 0} de 3 leads atendidos y ${vivo.fichaAprobada ? 1 : 0} de 2 fichas aprobadas. Lo siguiente: ${siguientePaso(lead('L-201'), vivo).toLowerCase()}.`
      : hechas >= 3 ? 'Ya completaste tus tres misiones. Tienes abierta la cartera completa de tu zona.' : `Llevas ${hechas} de 3 misiones. Sigue la misión ${hechas + 1}.`;
    r.bloques.push({ tipo: 'accion', etiqueta: 'Ir a mi día', ir: '#/dia' });
    return r;
  }

  // Fuentes y memoria
  if (tiene('fuente', 'de donde', 'memoria', 'que sabes de mi', 'que aprendiste', 'mycelium', 'como sabes')) {
    const k = kpisMemoria(vivo); r.intencion = 'memoria';
    r.texto = `Leo cuatro fuentes conectadas a la memoria de ${EMPRESA.memoria}: CRM, WhatsApp, correo y Drive. Aprendo de los resultados: ${k.ganados} cierres, ${k.perdidos} operaciones caídas y ${k.promedioDias} días promedio hasta el contrato.${(vivo.notas || []).length ? ` De ti tengo ${plural(vivo.notas.length, 'nota', 'notas')}.` : ''}`;
    r.bloques.push({ tipo: 'fuentes', items: FUENTES.map((x) => ({ fuente: x.nombre, detalle: x.aprende, fecha: x.sync })) }, { tipo: 'accion', etiqueta: 'Ver fuentes y mapa', ir: '#/memoria' });
    return r;
  }

  // Procesos y créditos (documentos de Drive)
  if (tiene('proceso', 'apartado', 'apartar', 'infonavit', 'fovis', 'credito', 'precalific', 'guion', 'escritura', 'plano', 'reglamento', 'escuela', 'documento')) {
    const ds = DOCS.filter((d) => d.ve === 'todos' || mando).map((d) => ({ d, s: d.temas.filter((k) => t.includes(k)).length })).filter((x) => x.s).sort((a, b) => b.s - a.s).slice(0, 2);
    if (ds.length) {
      r.intencion = 'documento'; r.texto = ds[0].d.resumen;
      r.bloques.push({ tipo: 'fuentes', items: ds.map((x) => ({ fuente: 'Drive', detalle: x.d.nombre, fecha: x.d.fecha })) });
      const ps = conQuien(u, t).slice(0, 1);
      if (ps.length && tiene('escritura', 'infonavit', 'fovis', 'credito')) r.bloques.push({ tipo: 'personas', items: ps });
      r.efectos.push({ tipo: 'evitada' }); r.gesto = 'asentir';
      return conDetalle(r, ctx, tiene('infonavit', 'fovis', 'credito', 'precalific') ? 'credito' : '');
    }
  }

  if (tiene(/^(hola|buenos dias|buenas tardes|buenas|que tal)\b/)) { r.texto = `Hola, ${primerNombre(u?.nombre)}. Pregúntame por inventario, casos parecidos, tus leads o a quién acudir.`; r.sugerencias = sugerenciasPara(u); r.gesto = 'saludar'; return r; }
  if (tiene('gracias')) { r.texto = 'Con gusto. Aquí sigo.'; r.gesto = 'asentir'; return r; }

  // Búsqueda en todas las fuentes
  const hallazgos = buscarEnTodo(pregunta, u);
  if (hallazgos.length) {
    r.intencion = 'busqueda'; r.texto = `Esto es lo que encontré en las fuentes sobre «${pregunta.trim().replace(/[¿?]/g, '')}».`;
    r.bloques.push({ tipo: 'resultados', items: hallazgos });
    return r;
  }
  r.intencion = 'sin-datos'; r.gesto = 'negar';
  r.texto = 'No encontré eso en las fuentes conectadas, y prefiero no inventarlo. Prueba con una propiedad, una zona, un cliente o un tema como créditos o escrituras.';
  r.sugerencias = sugerenciasPara(u);
  return r;
}
