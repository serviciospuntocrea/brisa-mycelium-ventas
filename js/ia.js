// Brisa con IA en vivo. Un modelo de lenguaje entiende la pregunta y redacta la respuesta,
// pero trabaja con tres candados:
//   1. Solo lee lo que la memoria le entrega, ya filtrado por los permisos de quien pregunta.
//      Lo que tu rol no ve, el modelo tampoco lo recibe, así que no puede filtrarlo.
//   2. Las tarjetas, tablas y avisos que ves en pantalla salen de los datos, no del modelo.
//   3. Si el modelo escribe un precio que no está en las fuentes, su respuesta se descarta.
// Cuando el modelo no contesta (límite del servicio, sin conexión), responde el buscador de la memoria.
import { IA } from './config.js';
import { EMPRESA, HOY, METAS_EMPRESA, ZONAS, PERSONAS, SEGUIMIENTO, PROPIEDADES, CHATS, CORREOS, DOCS, OPERACIONES, FACTORES, MOTIVOS, OBJECIONES } from './datos.js';
import { responder, interpretar, norm, esMando, conflictoDe, fichaDatos, persona, propiedad, nombreDe, primerNombre, dinero, leadsPara, gerencia, sugerenciasPara } from './cerebro.js';

// ---------- lo que el modelo puede leer ----------
// La memoria se arma por secciones. Cada una tiene una versión completa y una resumida: el servicio
// sin llave acepta textos cortos, así que para cada pregunta va completo lo que viene al caso y
// resumido lo demás. Todo pasa primero por los permisos del rol.
const lineaProp = (p, u, mando, detalle) => {
  const cf = conflictoDe(p, u);
  if (!detalle) return `- ${p.id} | ${p.nombre} | ${p.tipo} | ${p.zona} | ${dinero(p.precio)} | ${p.estatus}${p.tipo === 'casa' ? ` | ${p.rec} rec` : ` | ${p.m2} m²`}${cf ? ` | CONFLICTO ENTRE FUENTES: confirmar con ${cf.confirmar.map((x) => x.nombre).join(' o ')}` : ''}${mando ? ` | mínimo ${dinero(p.minimo)}` : ''}`;
  const medidas = p.tipo === 'casa' ? `${p.rec} recámaras, ${p.banos} baños, ${p.m2} m² de construcción, cochera para ${p.cochera}` : `${p.m2} m² (${p.frente} × ${p.fondo} m), uso ${p.uso}, ${p.servicios}, ${p.escritura}`;
  return `- ${p.id} | ${p.nombre} | ${p.tipo} | ${p.zona}, ${p.colonia} | ${dinero(p.precio)} (${p.datos.precio[0]}, ${p.datos.precio[1]}) | ${p.estatus} (${p.datos.estatus[0]}, ${p.datos.estatus[1]}) | ${medidas} | ${p.creditos.join(', ')} | captó ${nombreDe(p.captador)} | ${(p.extras || []).join(', ')}`
    + (p.aviso ? ` | AVISO: ${p.aviso}` : '')
    + (cf ? ` | CONFLICTO ENTRE FUENTES: ${cf.evidencias.map((e) => `${e.texto} (${e.fuente}, ${e.fecha})`).join(' ')} Antes de ofrecerla hay que confirmar con ${cf.confirmar.map((x) => x.nombre).join(' o ')}.` : '')
    + (mando ? ` | Precio mínimo que acepta el propietario: ${dinero(p.minimo)} (Drive, 18 nov). Comisión de la operación: ${p.comisionPct}%.` : '');
};
// `detalladas`: ids de las propiedades que van con todos sus datos (null = todas).
function secciones(u, vivo = {}, detalladas = null) {
  const mando = esMando(u); const S = [];
  const pon = (id, completo, compacto = completo) => S.push({ id, completo: completo.join('\n'), compacto: compacto ? compacto.join('\n') : '' });

  pon('nucleo', [
    `HOY: ${HOY.largo} de 2026.`,
    `EMPRESA: ${EMPRESA.nombre}, inmobiliaria. Metas: contrato en ${METAS_EMPRESA.diasAContrato} días, primera visita en ${METAS_EMPRESA.diasAVisita} días y primer contacto en menos de ${METAS_EMPRESA.primerContactoMin} minutos. Meta semanal por asesor: ${SEGUIMIENTO.metaSemanal.leads} leads atendidos, ${SEGUIMIENTO.metaSemanal.fichas} fichas aprobadas y ${SEGUIMIENTO.metaSemanal.visitas} visitas.`,
    'ZONAS: ' + ZONAS.map((z) => `${z.id} (broker: ${nombreDe(z.broker)}; ${z.d})`).join(' | '),
  ]);

  pon('personas',
    ['PERSONAS [fuente: CRM, directorio] id | nombre | puesto | en qué ayuda', ...PERSONAS.map((p) => `- ${p.id} | ${p.nombre} | ${p.puesto}${p.ayuda ? ' | ' + p.ayuda : ''}`)],
    ['PERSONAS [fuente: CRM, directorio] id | nombre | puesto', ...PERSONAS.map((p) => `- ${p.id} | ${p.nombre} | ${p.puesto}`)]);

  pon('propiedades',
    ['PROPIEDADES [precio y estatus: CRM; fichas, planos y fotos: Drive] id | nombre | tipo | ubicación | precio (fuente, fecha) | estatus (fuente, fecha) | medidas | créditos | quién la captó | extras', ...PROPIEDADES.map((p) => lineaProp(p, u, mando, !detalladas || detalladas.has(p.id)))],
    ['PROPIEDADES [fuente: CRM] id | nombre | tipo | zona | precio | estatus', ...PROPIEDADES.map((p) => lineaProp(p, u, mando, false))]);

  const visibles = leadsPara(u, vivo);
  pon('leads',
    ['LEADS [fuente: CRM]', ...visibles.map(({ lead: l, vista }) => (vista === 'completo'
      ? `- ${l.id} | ${l.nombre} | busca ${l.tipo} en ${l.zona}${l.rec ? ` de ${l.rec} recámaras` : ''} | hasta ${dinero(l.presupuesto)} | ${l.credito} | ${l.perfil} | etapa: ${l.etapa} | asesor: ${nombreDe(l.asesor)} | llegó ${l.creado} por ${l.canal} | ${l.respondido ? 'ya se le respondió' : 'SIN RESPUESTA'} | ${l.nota}`
      : `- (solo resumen, por permisos) lead de ${nombreDe(l.asesor)} | ${l.tipo} en ${l.zona} | etapa: ${l.etapa}`))],
    ['LEADS [fuente: CRM]', ...visibles.map(({ lead: l, vista }) => (vista === 'completo'
      ? `- ${l.id} | ${l.nombre} | ${l.tipo} en ${l.zona} | etapa: ${l.etapa} | asesor: ${nombreDe(l.asesor)} | ${l.respondido ? 'respondido' : 'SIN RESPUESTA'}`
      : `- (solo resumen) lead de ${nombreDe(l.asesor)} | ${l.tipo} en ${l.zona} | etapa: ${l.etapa}`))]);

  const chats = visibles.filter((x) => x.vista === 'completo' && CHATS[x.lead.id]);
  if (chats.length) pon('chats',
    ['CONVERSACIONES DE WHATSAPP que esta persona puede leer completas', ...chats.map(({ lead: l }) => { const c = CHATS[l.id]; return `- Con ${l.nombre} (${l.id}): ` + c.mensajes.map((m) => `[${m.fecha || 'hoy'} ${m.hora}] ${m.de === 'lead' ? primerNombre(l.nombre) : primerNombre(nombreDe(c.asesor))}: ${m.texto}`).join(' / '); })],
    null);

  pon('correos',
    ['CORREOS [fuente: Correo] fecha | de | asunto | resumen', ...CORREOS.map((c) => `- ${c.fecha} | ${c.de} | ${c.asunto} | ${c.resumen}`)],
    ['CORREOS [fuente: Correo] fecha | asunto', ...CORREOS.map((c) => `- ${c.fecha} | ${c.asunto}`)]);

  const docs = DOCS.filter((x) => x.ve === 'todos' || mando);
  pon('documentos',
    ['DOCUMENTOS [fuente: Drive] nombre (carpeta, fecha) | resumen', ...docs.map((d) => `- ${d.nombre} (${d.carpeta}, ${d.fecha}) | ${d.resumen}`)],
    ['DOCUMENTOS [fuente: Drive]: ' + docs.map((d) => d.nombre).join('; ')]);

  const grupos = {};
  for (const o of OPERACIONES) (grupos[`${o.tipo} en ${o.zona}`] ??= []).push(o);
  pon('operaciones',
    ['HISTORIAL DE OPERACIONES [fuente: CRM, con WhatsApp y Drive de cada caso] id | cliente | tipo | zona | crédito | perfil | resultado | quién la llevó | fecha | propiedad | prácticas aplicadas',
      'Claves de prácticas: ' + Object.entries(FACTORES).map(([k, v]) => `${k} = ${v}`).join('; '),
      ...OPERACIONES.map((o) => `- ${o.id} | ${o.cliente} | ${o.tipo} | ${o.zona} | ${o.credito} | ${o.perfil} | ${o.ok ? `CERRADA en ${o.dias} días` : `SE CAYÓ: ${MOTIVOS[o.motivo]}`} | ${nombreDe(o.asesor)} | ${o.fecha} | ${o.prop} | ${o.f.join(', ') || 'ninguna registrada'}`)],
    ['HISTORIAL DE OPERACIONES [fuente: CRM], resumen de los últimos 12 meses', ...Object.entries(grupos).map(([k, ops]) => { const g = ops.filter((o) => o.ok); return `- ${k}: ${g.length} cerradas${g.length ? ` (promedio ${Math.round(g.reduce((a, o) => a + o.dias, 0) / g.length)} días hasta el contrato)` : ''} y ${ops.length - g.length} caídas`; })]);

  pon('objeciones',
    ['OBJECIONES FRECUENTES [aprendidas de chats y operaciones]', ...OBJECIONES.map((o) => `- ${o.texto} | apareció ${o.veces} veces | qué funcionó: ${o.respuesta} (${o.fuente})`)],
    null);

  if (mando) {
    const g = gerencia(u, vivo);
    pon('seguimiento', [
      `SEGUIMIENTO DE ${u.rol === 'gerente' ? 'LA EMPRESA' : 'SU EQUIPO'} [fuente: CRM, ${HOY.corto}] asesor | hoy | esta semana | días a visita | días a contrato | cierres del año | comisión acumulada`,
      ...g.filas.map((f) => `- ${f.persona.nombre} | hoy: ${f.hoy.atendidos} leads atendidos, ${f.hoy.fichas} fichas, ${f.hoy.sinRespuesta} sin respuesta | semana: ${f.semana.leads} leads, ${f.semana.fichas} fichas, ${f.semana.visitas} visitas | ${f.dVisita ?? 'sin dato'} | ${f.dContrato ?? 'sin dato'} | ${f.cierres} | ${dinero(f.comision)}`),
      ...(u.rol === 'gerente' ? [`Empresa: ${g.empresa.contratosMes} contratos en el mes (meta ${g.empresa.metaContratosMes}); ${g.empresa.primerContactoPct}% de leads con primer contacto a tiempo (meta ${g.empresa.metaPrimerContactoPct}%). Leads sin asesor asignado: ${g.sinAsignar.map((l) => l.nombre).join(', ') || 'ninguno'}.`] : []),
    ], [`SEGUIMIENTO [fuente: CRM, ${HOY.corto}]: hoy ${g.total.atendidos} leads atendidos, ${g.total.fichas} fichas aprobadas y ${g.total.sinRespuesta + g.sinAsignar.length} leads sin respuesta; ${g.total.semVisitas} visitas en la semana; ${g.total.dContrato} días promedio hasta el contrato.`]);
  } else if (u) {
    const hechas = Object.values(vivo.misiones || {}).filter(Boolean).length;
    pon('avance', [`AVANCE DE ${primerNombre(u.nombre).toUpperCase()} HOY: ${vivo.atendidos || 0} leads atendidos, ${vivo.fichaAprobada ? 1 : 0} fichas aprobadas, ${vivo.visita ? 'una visita agendada (sábado 5 de diciembre, 11:00 am)' : 'ninguna visita agendada todavía'}. Misiones completadas: ${hechas} de 3. Comisión propia acumulada: ${dinero(SEGUIMIENTO.asesores[u.id]?.comision || 0)}.`]);
  }
  if ((vivo.notas || []).length) pon('notas', ['NOTAS QUE ESTA PERSONA PIDIÓ RECORDAR: ' + vivo.notas.map((n) => n.texto).join(' | ')]);
  return S;
}
// Todo lo que el rol puede leer (sirve para revisar las cifras del modelo y para las pruebas).
export const memoriaPara = (u, vivo = {}) => secciones(u, vivo, null).map((s) => s.completo).join('\n\n');

// Qué secciones vienen al caso para esta pregunta.
function pesos(pregunta, base, u) {
  const t = norm(pregunta); const es = (re) => re.test(t); const i = base.intencion;
  return {
    nucleo: 9, avance: 5, notas: 5,
    propiedades: ['inventario', 'propiedad'].includes(i) || es(/casa|terreno|lote|propiedad|inventario|precio|recamara|disponible|jardin|patio|escuela|alberca|metros|cochera|ofrec|recomiend|conviene|opcion|mostrar|visita/) ? 4 : 1,
    leads: ['leads', 'ficha'].includes(i) || es(/lead|cliente|andrea|pendiente|sin respuesta|seguimiento|prospecto|asignad/) ? 3.5 : 1.2,
    chats: ['leads', 'ficha'].includes(i) || es(/andrea|chat|whatsapp|mensaje|conversacion|dijo|pidio|ficha|visita|oferta/) ? 3.4 : 0.5,
    operaciones: i === 'casos' || es(/caso|funcion|cerr|cierre|cayeron|caid|perdi|historial|operacion|patron|aprend|quien vend|mejor asesor|experiencia con/) ? 3.8 : 0.6,
    objeciones: i === 'casos' || es(/objecion|me dice|me dicen|duda|caro|lejos|pretexto|convenc|respond/) ? 3 : 0.4,
    documentos: i === 'documento' || es(/proceso|apartad|credito|infonavit|fovis|bancari|escritura|document|guia|guion|plano|reglamento|legal|contrato|politica|como se|pasos|requisit/) ? 3.6 : 0.8,
    correos: es(/correo|propietario|aviso|foto|sesion|solicitud|oferta|escritura|ajuste|mail/) ? 3.2 : 0.7,
    personas: ['personas', 'permiso'].includes(i) || es(/quien|a quien|con quien|equipo|broker|legal|marketing/) ? 3.3 : 1,
    seguimiento: i === 'gerencia' || es(/equipo|resumen|meta|avance|comision|asesor|apoyo|semana|hoy|rendimiento|quien va/) ? 3.7 : 0.9,
  };
}
// La memoria que cabe en `limite` caracteres: primero todo resumido, luego se amplía lo que viene al caso.
export function contextoPara(pregunta, base, u, vivo = {}, limite = 11000) {
  const f = interpretar(pregunta); const t = norm(pregunta);
  const enBloques = new Set((base.bloques.find((b) => b.tipo === 'propiedades')?.items || []).map((x) => x.prop.id));
  const nombradas = PROPIEDADES.filter((p) => t.includes(norm(p.nombre)));
  let det = PROPIEDADES.filter((p) => enBloques.has(p.id) || nombradas.includes(p) || ((f.zona || f.tipo) && (!f.zona || p.zona === f.zona) && (!f.tipo || p.tipo === f.tipo)));
  if (!det.length && !nombradas.length) det = PROPIEDADES.filter((p) => (u?.zonas || []).includes(p.zona) && p.tipo === 'casa');
  const ss = secciones(u, vivo, new Set(det.slice(0, 9).map((p) => p.id)));
  const w = pesos(pregunta, base, u);
  const texto = Object.fromEntries(ss.map((s) => [s.id, s.compacto]));
  let total = ss.reduce((a, s) => a + s.compacto.length + 2, 0);
  for (const s of [...ss].sort((a, b) => (w[b.id] || 0) - (w[a.id] || 0))) {
    const extra = s.completo.length - s.compacto.length;
    if (extra > 0 && total + extra <= limite) { texto[s.id] = s.completo; total += extra; }
  }
  return ss.map((s) => texto[s.id]).filter(Boolean).join('\n\n');
}

// Lo que encontró el buscador exacto de la memoria, en texto, para que el modelo no cambie cifras.
function resumenBuscador(b) {
  const L = [`Intención detectada: ${b.intencion}`, `Respuesta del buscador: ${b.texto}`];
  for (const bl of b.bloques) {
    if (bl.tipo === 'propiedades') L.push('Propiedades encontradas: ' + bl.items.map((x) => `${x.prop.id} (${x.prop.nombre}, ${dinero(x.prop.precio)}${x.conflicto ? ', CON CONFLICTO ENTRE FUENTES' : ''})`).join('; '));
    if (bl.tipo === 'patrones') { const c = bl.datos; L.push(`Casos parecidos: ${c.total} (${c.etiqueta}); ${c.ganados} cerrados y ${c.perdidos} caídos; ${c.promedioDias} días promedio hasta el contrato. Funcionó: ${c.funciono.map((p) => `${p.texto} (${p.n} de ${p.de})`).join('; ')}. Se cayeron por: ${c.fallo.map((p) => `${p.texto} (${p.n} de ${p.de})`).join('; ')}. Cerraron: ${c.personas.map((p) => `${p.persona.nombre} (${p.n})`).join(', ')}.`); }
    if (bl.tipo === 'personas') L.push('Personas indicadas: ' + bl.items.map((x) => `${x.persona.id} (${x.persona.nombre}: ${x.motivo})`).join('; '));
    if (bl.tipo === 'lista') L.push(`${bl.titulo}: ${bl.items.join('; ')}`);
    if (bl.tipo === 'kpis') L.push(bl.items.map((k) => `${k.e}: ${k.v}`).join('; '));
    if (bl.tipo === 'aviso') L.push(`Aviso: ${bl.titulo}. ${bl.texto}`);
    if (bl.tipo === 'ficha') L.push('Ficha propuesta: ' + bl.datos.campos.map((c) => `${c.etiqueta}: ${c.valor}`).join('; ') + `. Mensaje propuesto: ${bl.datos.mensaje}`);
    if (bl.tipo === 'resultados') L.push('Hallazgos: ' + bl.items.map((x) => `${x.titulo}: ${x.texto} (${x.fuente}, ${x.fecha})`).join(' | '));
  }
  return L.join('\n');
}

const SISTEMA = `Eres Brisa, la compañera de IA del equipo de ventas de ${EMPRESA.nombre}. Trabajas sobre el cerebro de ${EMPRESA.memoria}, que sabe qué hay en el CRM, WhatsApp, el correo y Drive de la empresa.

Reglas que no se rompen:
1. Contesta solo con lo que aparece en MEMORIA. Si el dato no está ahí, dilo con claridad y sugiere a quién preguntarle. Nunca inventes cifras, nombres ni fechas.
2. MEMORIA ya viene filtrada por los permisos de quien pregunta. Si pide algo que no aparece por permisos (el precio mínimo del propietario, comisiones de otra persona, el chat de otro asesor), dile que su rol no lo ve y a quién pedírselo.
3. Menciona la fuente y la fecha de los datos importantes, por ejemplo: «según el CRM, 28 nov».
4. Si una propiedad trae CONFLICTO ENTRE FUENTES, avísalo antes de recomendarla.
5. No envías ni guardas nada: tú propones y la persona aprueba.
6. Si BUSCADOR trae un resultado que sí responde la pregunta, tu texto debe coincidir con sus cifras y nombres.

Estilo: español de México, de tú, cercana y directa, sin relleno. Máximo 85 palabras. Texto corrido en uno o dos párrafos cortos, sin listas, sin markdown y sin emojis.

Responde ÚNICAMENTE con un objeto JSON con esta forma exacta:
{"texto": "tu respuesta", "usa_buscador": true, "propiedades": [], "personas": [], "fuentes": [{"fuente": "CRM", "detalle": "qué consultaste", "fecha": "cuándo"}], "sugerencias": ["pregunta corta", "pregunta corta"], "sin_datos": false}
- usa_buscador: true si el resultado de BUSCADOR responde la pregunta; false si no corresponde a lo que se preguntó.
- propiedades y personas: los id de MEMORIA que conviene mostrar en pantalla, máximo 3 de cada uno. Déjalos vacíos si usa_buscador es true.
- fuentes: de dónde salió lo que dices. "fuente" solo puede ser CRM, WhatsApp, Correo o Drive.
- sugerencias: dos preguntas cortas que la persona podría hacer después.
- sin_datos: true si MEMORIA no tiene la respuesta.`;

function mensajesPara(pregunta, ctx, base, historial) {
  const u = ctx.usuario;
  const detalle = { 'paso a paso': 'Está empezando en bienes raíces: explica en una frase cualquier término técnico.', 'con contexto': 'Conoce la teoría: explica brevemente el porqué.', directo: 'Tiene experiencia: ve directo al dato.' }[ctx.detalle] || '';
  const previo = (historial || []).filter((m) => m && m.texto).slice(-4).map((m) => `${m.de === 'yo' ? primerNombre(u?.nombre) : 'Brisa'}: ${String(m.texto).slice(0, 240)}`).join('\n');
  const antes = `QUIÉN PREGUNTA: ${u?.nombre}, ${u?.puesto}. Rol: ${u?.rol}.${u?.nueva ? ' Es su primer día.' : ''} ${detalle}\n\nMEMORIA\n`;
  const despues = `\n\nBUSCADOR (búsqueda exacta de la memoria para esta pregunta)\n${resumenBuscador(base).slice(0, 1700)}${previo ? `\n\nCONVERSACIÓN RECIENTE\n${previo}` : ''}\n\nPREGUNTA: ${String(pregunta).slice(0, 500)}`;
  const libre = IA.maxCaracteres - SISTEMA.length - antes.length - despues.length - 200;
  return [{ role: 'system', content: SISTEMA }, { role: 'user', content: antes + contextoPara(pregunta, base, u, ctx.vivo, Math.max(3000, libre)) + despues }];
}

// ---------- llamada al modelo ----------
let proxima = 0;
export const esperaIA = () => Math.max(0, Math.ceil((proxima - Date.now()) / 1000));
class SinModelo extends Error { constructor(motivo) { super(motivo); this.motivo = motivo; } }

async function llamar(mensajes) {
  const corte = new AbortController(); const reloj = setTimeout(() => corte.abort(), IA.esperaMs);
  try {
    const res = await fetch(IA.url, {
      method: 'POST', signal: corte.signal,
      headers: { 'Content-Type': 'application/json', ...(IA.llave ? { Authorization: `Bearer ${IA.llave}` } : {}) },
      body: JSON.stringify({ model: IA.modelo, messages: mensajes, response_format: { type: 'json_object' }, private: true }),
    });
    if (res.status === 402 || res.status === 429) {
      const t = await res.text().catch(() => ''); const s = +(t.match(/Retry after (\d+)s/i)?.[1] || 0) || +res.headers.get('retry-after') || 45;
      proxima = Date.now() + s * 1000;
      throw new SinModelo('pausa');
    }
    if (!res.ok) throw new SinModelo('servicio');
    const datos = await res.json();
    if (!IA.llave) proxima = Date.now() + IA.pausaSinLlaveMs;
    const texto = datos?.choices?.[0]?.message?.content;
    if (!texto) throw new SinModelo('formato');
    return { texto: String(texto), modelo: datos.model || IA.modelo };
  } catch (e) {
    if (e instanceof SinModelo) throw e;
    throw new SinModelo(e?.name === 'AbortError' ? 'tardanza' : 'conexion');
  } finally { clearTimeout(reloj); }
}

// ---------- revisión de lo que devolvió ----------
export function leerRespuesta(crudo) {
  const s = String(crudo || ''); const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let o; try { o = JSON.parse(s.slice(a, b + 1)); } catch { return null; }
  if (!o || typeof o.texto !== 'string') return null;
  const texto = o.texto.replace(/\*\*|__|^#+\s*/gm, '').replace(/\s+\n/g, '\n').trim().slice(0, 1100);
  if (texto.length < 8) return null;
  const lista = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  const PERMITIDAS = { crm: 'CRM', whatsapp: 'WhatsApp', correo: 'Correo', drive: 'Drive' };
  const fuentes = (Array.isArray(o.fuentes) ? o.fuentes : []).map((f) => ({ fuente: PERMITIDAS[String(f?.fuente || '').toLowerCase()], detalle: String(f?.detalle || '').slice(0, 44) || null, fecha: String(f?.fecha || '').slice(0, 18) || null }))
    .filter((f) => f.fuente).slice(0, 4);
  return { texto, usaBuscador: o.usa_buscador !== false, propiedades: lista(o.propiedades), personas: lista(o.personas), fuentes, sugerencias: lista(o.sugerencias).map((x) => x.trim()).filter((x) => x.length > 5 && x.length <= 90).slice(0, 3), sinDatos: o.sin_datos === true };
}
// Un precio de medio millón o más que el modelo escriba tiene que existir en lo que leyó.
export function cifrasVerificadas(texto, leido) {
  const conocidas = new Set((String(leido).match(/\$\s?\d[\d,.]*/g) || []).map((x) => x.replace(/\D/g, '')));
  for (const m of String(texto).match(/\$\s?\d[\d,.]*\d/g) || []) {
    const n = m.replace(/\D/g, '');
    if (+n >= 500000 && !conocidas.has(n)) return false;
  }
  const millones = [...conocidas].map(Number).filter((v) => v >= 500000);
  for (const m of String(texto).matchAll(/(\d+(?:[.,]\d+)?)\s*(?:millones|mdp)/gi)) {
    const v = parseFloat(m[1].replace(',', '.')) * 1e6; const paso = m[1].includes('.') || m[1].includes(',') ? 10 ** (6 - (m[1].split(/[.,]/)[1] || '').length) : 1e6;
    if (!millones.some((c) => Math.abs(c - v) <= paso / 2 + 1)) return false;
  }
  return true;
}

const FUERTES = new Set(['inventario', 'propiedad', 'casos', 'ficha', 'personas', 'permiso', 'gerencia', 'leads', 'dia', 'memoria', 'documento']);
function armar(ia, base, ctx, modelo) {
  const u = ctx.usuario; const comun = { motor: 'ia', modelo };
  if (FUERTES.has(base.intencion) && (ia.usaBuscador || base.intencion === 'permiso' || base.intencion === 'ficha')) {
    return { ...base, texto: ia.texto, sugerencias: ia.sugerencias.length ? ia.sugerencias : base.sugerencias, ...comun };
  }
  const bloques = [];
  const props = [...new Set(ia.propiedades)].map(propiedad).filter(Boolean).slice(0, 3);
  if (props.length) bloques.push({ tipo: 'propiedades', items: props.map((p) => ({ prop: p, datos: fichaDatos(p, u), captador: persona(p.captador), conflicto: conflictoDe(p, u) })) });
  const pers = [...new Set(ia.personas)].map(persona).filter((p) => p && p.id !== u?.id).slice(0, 3);
  if (pers.length) bloques.push({ tipo: 'personas', items: pers.map((p) => ({ persona: p, motivo: p.ayuda || p.puesto })) });
  if (ia.fuentes.length) bloques.push({ tipo: 'fuentes', items: ia.fuentes });
  const conAviso = props.some((p) => conflictoDe(p, u));
  return { intencion: ia.sinDatos ? 'sin-datos' : 'ia', texto: ia.texto, bloques, sugerencias: ia.sugerencias.length ? ia.sugerencias : sugerenciasPara(u), efectos: ia.sinDatos ? [] : [{ tipo: 'evitada' }], gesto: ia.sinDatos ? 'negar' : conAviso ? 'avisar' : 'asentir', ...comun };
}

// ---------- la pregunta completa ----------
// Devuelve lo mismo que `responder` y añade `motor`: 'ia' si redactó el modelo, 'memoria' si contestó el buscador.
export async function responderConIA(pregunta, ctx = {}, historial = []) {
  const base = responder(pregunta, ctx);
  const sinModelo = (motivo) => ({ ...base, motor: 'memoria', motivoMotor: motivo });
  if (!IA.activa) return sinModelo('apagada');
  // Anotar un recordatorio, saludar o dar las gracias no necesita un modelo.
  if (!String(pregunta).trim() || base.intencion === 'recordar' || (base.intencion === 'general' && base.gesto)) return sinModelo('directa');
  if (esperaIA() > 0) return sinModelo('pausa');
  let salida;
  try { salida = await llamar(mensajesPara(pregunta, ctx, base, historial)); } catch (e) { return sinModelo(e.motivo || 'conexion'); }
  const ia = leerRespuesta(salida.texto);
  if (!ia) return sinModelo('formato');
  if (!cifrasVerificadas(ia.texto, `${memoriaPara(ctx.usuario, ctx.vivo)}\n${resumenBuscador(base)}\n${pregunta}`)) return sinModelo('verificacion');
  return armar(ia, base, ctx, salida.modelo);
}

export const etiquetaMotor = (r) => {
  if (r.motor === 'ia') return { clase: 'ia', texto: 'IA en vivo · un modelo de lenguaje redactó esto solo con datos de la memoria' };
  if (r.motor !== 'memoria') return null;
  return { pausa: { clase: '', texto: 'Respuesta directa de la memoria · la IA en vivo contesta una vez cada 45 segundos' },
    verificacion: { clase: '', texto: 'Respuesta directa de la memoria · la IA escribió una cifra que no está en las fuentes y se descartó' },
    tardanza: { clase: '', texto: 'Respuesta directa de la memoria · la IA en vivo tardó demasiado' },
    conexion: { clase: '', texto: 'Respuesta directa de la memoria · la IA en vivo no respondió' },
    servicio: { clase: '', texto: 'Respuesta directa de la memoria · la IA en vivo no respondió' },
    formato: { clase: '', texto: 'Respuesta directa de la memoria · la IA en vivo no respondió bien' } }[r.motivoMotor] || null;
};
