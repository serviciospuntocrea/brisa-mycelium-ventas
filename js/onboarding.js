// Pantallas 1 a 3 del documento: Bienvenida, Entrevista y Fuentes y mapa.
import { E, h, sello, ic, perfil, usuario, vivo, personaHTML } from './base.js';
import { PERFILES, PREGUNTAS, FUENTES, LEADS, OPERACIONES, PROPIEDADES, PERSONAS, MAPA_INFO, EMPRESA, HOY } from './datos.js';
import { norm, conQuien, kpisMemoria, mapaEntidades } from './cerebro.js';

// La primera parte es solo de Mycelium: conoce a la persona. La empresa (Alero) y Brisa entran después de la entrevista.
const PASOS_MY = [['bienvenida', 'Bienvenida'], ['entrevista', 'Entrevista'], ['empresa', 'Tu empresa']];
const PASOS_AL = [['alero', 'Bienvenida'], ['fuentes', 'Fuentes y mapa'], ['dia', 'Primer día']];
const pasosHTML = (lista, paso) => `<ol class="pasos" aria-label="Avance del recorrido">${lista.map(([id, t], i) => `<li class="${id === paso ? 'on' : i < lista.findIndex((x) => x[0] === paso) ? 'hecho' : ''}">${t}</li>`).join('')}</ol>`;
// Logotipo de Mycelium, tal como aparece en mycelium-ai.co.
export const MARCA_MY = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="2" fill="#556746"/><circle cx="6" cy="9" r="1.6" fill="#556746" opacity=".85"/><circle cx="26" cy="10" r="1.6" fill="#556746" opacity=".85"/><circle cx="9" cy="24" r="1.6" fill="#556746" opacity=".85"/><circle cx="24" cy="25" r="1.6" fill="#556746" opacity=".85"/><path d="M16 16L6 9M16 16L26 10M16 16L9 24M16 16L24 25" stroke="#556746" stroke-width=".9" opacity=".55" fill="none"/></svg>`;
const LOGO_MYCELIUM = `<span class="logo-my" aria-label="Mycelium">${MARCA_MY}<b>Mycelium</b></span>`;
// La red de Mycelium, viva: ocupa el lugar del personaje mientras dura la entrevista.
const RED_VIVA = `<svg class="red-viva" viewBox="0 0 400 400" aria-hidden="true">
  <g fill="none" stroke="#556746" stroke-width="1.3">
    <g class="hilos" stroke-opacity=".5"><path d="M200 200L92 120"/><path d="M200 200L318 104"/><path d="M200 200L330 250"/><path d="M200 200L236 338"/><path d="M200 200L96 292"/><path d="M200 200L196 62"/></g>
    <path stroke-opacity=".22" d="M92 120L196 62L318 104L330 250L236 338L96 292Z"/>
    <path stroke-opacity=".3" d="M92 120L40 74M318 104L370 58M330 250L382 284M236 338L262 390M96 292L38 328M196 62L176 14"/>
    <circle cx="200" cy="200" r="30" stroke-opacity=".25"/>
  </g>
  <g fill="#556746">
    <circle class="n" cx="200" cy="200" r="11"/>
    <circle class="n n1" cx="92" cy="120" r="7"/><circle class="n n2" cx="318" cy="104" r="7"/><circle class="n n3" cx="330" cy="250" r="7"/>
    <circle class="n n4" cx="236" cy="338" r="7"/><circle class="n n5" cx="96" cy="292" r="7"/><circle class="n n6" cx="196" cy="62" r="7"/>
    <g opacity=".55"><circle cx="40" cy="74" r="3.5"/><circle cx="370" cy="58" r="3.5"/><circle cx="382" cy="284" r="3.5"/><circle cx="262" cy="390" r="3.5"/><circle cx="38" cy="328" r="3.5"/><circle cx="176" cy="14" r="3.5"/></g>
  </g></svg>`;
export const marco = (paso, cuerpo) => `
  <div class="ob">
    <div class="red" aria-hidden="true"></div>
    <header class="ob-barra">
      ${LOGO_MYCELIUM}
      ${pasosHTML(PASOS_MY, paso)}
      <button class="btn sec" data-a="entrar-como" data-id="hector" title="Ver la demostración como gerente">Entrar como gerencia</button>
    </header>
    <main class="ob-cuerpo">${cuerpo}</main>
  </div>`;
export const marcoAlero = (paso, cuerpo, logo) => `
  <div class="ob alero-b">
    <header class="ob-barra">
      <span class="logo">${logo}</span>
      ${pasosHTML(PASOS_AL, paso)}
      <button class="btn plano" data-a="entrar-como" data-id="hector" title="Ver la demostración como gerente">Entrar como gerencia</button>
    </header>
    <main class="ob-cuerpo">${cuerpo}</main>
  </div>`;
const ceja = (t) => `<p class="ceja">${h(t)}</p>`;

// ---------- 1. Bienvenida (solo Mycelium) ----------
function bienvenida() {
  const s = E.s; const u = usuario();
  return `
  <section class="bienvenida">
    <div>
      ${ceja(`${EMPRESA.memoria} · antes de empezar`)}
      <h1>Hola, ${h(u.nombre.split(' ')[0])}.<br>Primero quiero conocerte.</h1>
      <p class="frase">Soy Myko, la voz de ${h(EMPRESA.memoria)}, el segundo cerebro con el que vas a trabajar. Antes de conectarte con tu empresa necesito saber cómo trabajas tú, para no tratarte como a todos.</p>
      <h2 style="margin-top:30px">¿En qué punto estás?</h2>
      <p class="suave chico" style="margin-top:2px">Con esto ajusto cuánto te explico.</p>
      <div class="opciones" role="radiogroup" aria-label="Tu perfil">
        ${PERFILES.map((p) => `<button class="opcion ${s.ob.perfil === p.id ? 'on' : ''}" role="radio" aria-checked="${s.ob.perfil === p.id}" data-a="elegir-perfil" data-id="${p.id}"><span class="radio"></span><span><b>${h(p.titulo)}</b><span>${h(p.d)}</span></span></button>`).join('')}
      </div>
      <div class="fila env" style="margin-top:22px">
        <button class="btn grande" data-a="ir-entrevista" ${s.ob.perfil ? '' : 'disabled'}>Empezar la entrevista ${ic.flecha}</button>
      </div>
      <p class="nota-my"><b>Son 6 preguntas sobre ti.</b> Todos los datos de esta demostración son ficticios.</p>
    </div>
    <div class="escenario-env">
      ${RED_VIVA}
      <span class="chip-mono">${h(EMPRESA.memoria)} · tu segundo cerebro</span>
    </div>
  </section>`;
}

// ---------- 2. Entrevista (solo Mycelium): preguntas para conocer a la persona ----------
const ZONA_CRM = 'Zona Norte';
const TODOS_CREDITOS = ['Infonavit', 'Fovissste', 'Bancario', 'Contado'];
export function entender(resp) {
  const e = {};
  const t = (id) => norm(resp[id] || '');
  if (resp.experiencia) {
    const a = t('experiencia').match(/(\d+)\s*anos?/); const m = t('experiencia').match(/(\d+)\s*mes/);
    const op = /venta/.test(t('experiencia')) && /renta/.test(t('experiencia')) ? 'venta y renta' : /renta/.test(t('experiencia')) ? 'renta' : /venta|vend/.test(t('experiencia')) && !/seguros/.test(t('experiencia')) ? 'venta' : null;
    e.anios = a ? +a[1] : 0;
    e.experiencia = a ? `${a[1]} años${op ? ', en ' + op : ''}` : m ? `${m[1]} meses de prácticas${op ? ', en ' + op : ''}` : 'Sin experiencia inmobiliaria';
  }
  if (resp.zonas) {
    const z = t('zonas');
    e.zonaPrevia = /ninguna/.test(z) ? 'Ninguna todavía' : /sur/.test(z) ? 'Sur de la ciudad' : /centro/.test(z) ? 'Centro' : /norte/.test(z) ? 'Norte de la ciudad' : resp.zonas.replace(/\.$/, '');
    e.zonas = e.zonaPrevia;
  }
  if (resp.cliente) { const c = t('cliente'); e.cliente = /todavia no|ninguno/.test(c) ? 'Sin clientes todavía' : /inversion/.test(c) ? 'Inversionistas' : /primera/.test(c) ? 'Primera vivienda' : /famil/.test(c) ? 'Familias' : resp.cliente; }
  if (resp.creditos) {
    const c = t('creditos'); const todos = /cuatro|todos/.test(c);
    const l = TODOS_CREDITOS.filter((k) => todos || c.includes(norm(k).slice(0, 6)));
    e.listaCreditos = /ninguno|teoria|oido/.test(c) && !/practicas/.test(c) ? [] : l;
    e.creditos = e.listaCreditos.length ? e.listaCreditos.join(', ') : /teoria/.test(c) ? 'Solo en teoría' : 'Ninguno todavía';
  }
  if (resp.reto) e.reto = resp.reto.replace(/\.$/, '');
  if (resp.modo) e.modo = /profesional/.test(t('modo')) ? 'profesional' : 'misiones';
  return e;
}
// Qué tipo de ayuda pide lo que más le cuesta.
const tipoReto = (e) => { const r = norm(e.reto); return /disponible/.test(r) ? 'disponibilidad' : /seguimiento/.test(r) ? 'seguimiento' : /quien/.test(r) ? 'quien' : /termino/.test(r) ? 'terminos' : /cliente/.test(r) ? 'mensaje' : 'otro'; };
// Respuestas de Mycelium durante la entrevista: hablan de la persona, no de la empresa.
function acuse(id, e) {
  switch (id) {
    case 'experiencia': return e.anios >= 1 ? 'Entonces me salto lo básico y voy directo a lo que sea distinto en tu nueva empresa.' : 'Empezamos desde cero y sin prisa. Te explico cada término la primera vez que aparezca.';
    case 'zonas': return /ninguna/i.test(e.zonaPrevia) ? 'Anotado. Cuando te asignen zona, la aprendemos desde el principio.' : 'Anotado. Cuando te asignen zona, te marco lo que cambia frente a lo que ya conoces.';
    case 'cliente': return /sin clientes/i.test(e.cliente) ? 'Bien. Te voy a acercar casos reales para que veas cómo se atiende a cada tipo de cliente.' : 'Bien. Con eso sé qué casos pasados te van a servir más.';
    case 'creditos': return e.listaCreditos.length >= 4 ? 'Los cuatro. Solo te aviso cuando cambie alguna regla.' : e.listaCreditos.length ? 'Entendido. Con los que no has trabajado te dejo la guía y a la persona indicada a la mano.' : 'Sin problema. Te dejo la guía de cada crédito y a la persona indicada a la mano.';
    case 'reto': return { disponibilidad: 'Eso lo resuelvo yo: cruzo las fuentes de tu empresa y te aviso cuando no coinciden.', seguimiento: 'Te voy a recordar cada siguiente paso y a dejarte el mensaje listo para que lo apruebes.', quien: 'Te voy a decir la persona exacta según el tema, para que no tengas que adivinar.', terminos: 'Te explico cada término la primera vez que aparezca, con un ejemplo real.', mensaje: 'Te preparo el mensaje y tú decides si lo envías. Nada sale sin tu aprobación.', otro: 'Lo tengo en cuenta para acompañarte en eso.' }[tipoReto(e)];
    case 'modo': return e.modo === 'profesional' ? 'Modo profesional: sin juego. Verás tus metas, tus pendientes y el siguiente paso de cada uno.' : 'Modo misiones: pasos guiados con barra de avance, y cada uno te abre trabajo real.';
    default: return '';
  }
}
export function iniciarEntrevista() {
  const s = E.s; if (s.ob.chat.length) return;
  const p = perfil();
  E.rama('ob', { i: 0, resp: {}, chat: [
    { de: 'brisa', texto: `Elegiste «${p.corto.toLowerCase()}», así que voy ${p.detalle === 'directo' ? 'directo al grano' : p.detalle === 'con contexto' ? 'explicándote el porqué de cada cosa' : 'paso a paso'}. No hay respuestas malas.` },
    { de: 'brisa', texto: textoPregunta(0) },
  ] });
}
const textoPregunta = (i) => { const q = PREGUNTAS[i]; return E.s.ob.perfil !== 'experiencia' && q.qAlt ? q.qAlt : q.q; };
export function responderEntrevista(texto) {
  const s = E.s; const i = s.ob.i; const q = PREGUNTAS[i]; const limpio = String(texto || '').trim();
  if (!q || !limpio) return null;
  const resp = { ...s.ob.resp, [q.id]: limpio }; const e = entender(resp);
  const chat = [...s.ob.chat, { de: 'yo', texto: limpio }, { de: 'brisa', texto: acuse(q.id, e) }];
  const fin = i + 1 >= PREGUNTAS.length;
  if (!fin) chat.push({ de: 'brisa', texto: textoPregunta(i + 1), sub: PREGUNTAS[i + 1].ayuda });
  else chat.push({ de: 'brisa', texto: 'Listo. Ya te conozco. Ahora te conecto con tu empresa.' });
  E.set({ ob: { ...s.ob, i: i + 1, resp, chat, nuevo: q.id }, ...(e.modo ? { modo: e.modo } : {}) });
  return { fin, id: q.id };
}
function entrevista() {
  const s = E.s; const p = perfil(); const i = s.ob.i; const q = PREGUNTAS[i]; const e = entender(s.ob.resp);
  const fila = (id, etq, val) => `<div><dt>${etq}</dt><dd class="${val ? (s.ob.nuevo === id ? 'nuevo' : '') : 'pend'}">${val ? h(val) : 'Pendiente'}</dd></div>`;
  const faltan = e.listaCreditos ? TODOS_CREDITOS.filter((c) => !e.listaCreditos.includes(c)) : null;
  const quito = { disponibilidad: 'saber qué sigue disponible: cruzo las fuentes y te aviso si no coinciden', seguimiento: 'el seguimiento: te recuerdo cada siguiente paso', quien: 'buscar a quién preguntarle: te digo la persona exacta', terminos: 'los términos nuevos: te los explico la primera vez', mensaje: 'el primer mensaje: te lo dejo listo para que lo apruebes', otro: 'eso que te preocupa: lo tengo presente' };
  const cambia = [
    `<li>${ic.check}<span><b>Nivel de detalle: ${h(p.detalle)}.</b> ${h(p.d)}</span></li>`,
    e.cliente ? `<li>${ic.check}<span><b>Casos que te voy a mostrar:</b> ${/sin clientes/i.test(e.cliente) ? 'de todo tipo de cliente, para que los conozcas' : 'primero los de ' + h(e.cliente.toLowerCase())}.</span></li>` : '',
    faltan ? `<li>${ic.check}<span><b>Créditos:</b> ${faltan.length ? 'te apoyo más con ' + h(faltan.join(', ')) : 'ya trabajaste con los cuatro; solo te aviso de cambios'}.</span></li>` : '',
    e.reto ? `<li>${ic.check}<span><b>Lo que te quito de encima:</b> ${h(quito[tipoReto(e)])}.</span></li>` : '',
    e.modo ? `<li>${ic.check}<span><b>Cómo verás tu día:</b> ${e.modo === 'misiones' ? 'pasos guiados con barra de avance' : 'metas, pendientes y siguientes pasos'}.</span></li>` : '',
  ].join('');
  return `
  <div class="cabeza"><div>${ceja(`${EMPRESA.memoria} · entrevista`)}<h1>Cuéntame cómo trabajas.</h1><p>Usa las respuestas sugeridas o escribe la tuya.</p></div>
    <span class="marca brisa">${i < PREGUNTAS.length ? `Pregunta ${i + 1} de ${PREGUNTAS.length}` : 'Entrevista completa'}</span></div>
  <div class="entrevista">
    <section class="tarjeta sin conv">
      <div class="conv-cabeza"><span class="marca-my">${MARCA_MY}</span><div><span class="ceja sin-linea">Myko</span><span class="suave chico" style="display:block;margin-top:2px">La voz de ${h(EMPRESA.memoria)}</span></div></div>
      <div class="conv-lista" id="conv-lista" aria-live="polite">${s.ob.chat.map((m) => `<div class="burbuja ${m.de}">${h(m.texto)}${m.sub ? `<small>${h(m.sub)}</small>` : ''}</div>`).join('')}</div>
      <div class="conv-pie">
        ${q ? `<div class="sugeridas">${(q.op[s.ob.perfil] || q.op.experiencia).map((o) => `<button data-a="resp-entrevista" data-texto="${h(o)}">${h(o)}</button>`).join('')}</div>
        <form class="pregunta" data-f="resp-entrevista"><input class="campo" name="texto" placeholder="Escribe tu respuesta" autocomplete="off" aria-label="Tu respuesta"><button class="btn sec">Responder</button></form>`
    : `<div class="fila entre env"><span class="suave chico">Puedes corregir todo esto después.</span><button class="btn grande" data-a="ir-alero">Conectar con mi empresa ${ic.flecha}</button></div>`}
      </div>
    </section>
    <div class="pila" style="gap:16px">
      <section class="tarjeta entendido">
        <h2>Lo que ${h(EMPRESA.memoria)} entendió</h2>
        <dl>
          ${fila('perfil', 'Perfil', p.corto)}
          ${fila('experiencia', 'Experiencia', e.experiencia)}
          ${fila('zonas', 'Zonas que conoce', e.zonas)}
          ${fila('cliente', 'Cliente frecuente', e.cliente)}
          ${fila('creditos', 'Créditos', e.creditos)}
          ${fila('reto', s.ob.perfil === 'experiencia' ? 'Lo que más costaba' : 'Lo que preocupa', e.reto)}
          ${fila('modo', 'Modo', e.modo ? (e.modo === 'misiones' ? 'Misiones' : 'Profesional') : null)}
        </dl>
      </section>
      <section class="tarjeta">
        <h2>Cómo te voy a acompañar</h2>
        <ul class="cambia">${cambia}</ul>
      </section>
    </div>
  </div>`;
}

// ---------- 3. Fuentes y mapa (también es la vista Memoria) ----------
const NODOS = { zona: [110, 56], propiedad: [380, 56], persona: [650, 56], lead: [245, 180], contrato: [515, 180], objecion: [110, 304], cliente: [380, 304] };
const ARISTAS = [['zona', 'propiedad', 'tiene'], ['persona', 'propiedad', 'capta'], ['lead', 'zona', 'busca en'], ['persona', 'lead', 'atiende', 0.27], ['lead', 'objecion', 'plantea'], ['lead', 'cliente', 'se convierte en'], ['cliente', 'contrato', 'firma'], ['contrato', 'propiedad', 'es de'], ['persona', 'contrato', 'cierra']];
function mapaSVG(sel) {
  const ents = mapaEntidades();
  const lineas = ARISTAS.map(([a, b, t, k = 0.5]) => { const [x1, y1] = NODOS[a], [x2, y2] = NODOS[b]; const mx = x1 + (x2 - x1) * k, my = y1 + (y2 - y1) * k; const w = t.length * 6.4 + 12;
    return `<line class="arista" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><rect class="rel-f" x="${mx - w / 2}" y="${my - 9}" width="${w}" height="18" rx="4"/><text class="rel" x="${mx}" y="${my + 4}" text-anchor="middle">${t}</text>`; }).join('');
  const nodos = ents.map((n) => { const [x, y] = NODOS[n.id];
    return `<g class="nodo ${sel === n.id ? 'on' : ''}" data-a="ver-nodo" data-id="${n.id}" tabindex="0" role="button" aria-label="${n.nombre}: ${n.n}"><rect x="${x - 74}" y="${y - 28}" width="148" height="56" rx="10"/><text x="${x}" y="${y - 2}" text-anchor="middle">${n.nombre}</text><text class="n" x="${x}" y="${y + 16}" text-anchor="middle">${n.n} en la memoria</text></g>`; }).join('');
  return `<svg class="mapa" viewBox="0 0 760 360" role="img" aria-label="Mapa de lo que conecta la memoria">${lineas}${nodos}</svg>`;
}
export function fuentesYMapa(enOnboarding) {
  const s = E.s; const k = kpisMemoria(vivo()); const ents = mapaEntidades(); const n = ents.find((x) => x.id === s.ui.nodo) || ents[2];
  const e = entender(s.ob.resp);
  return `
  <div class="cabeza"><div><span class="sello-my">${MARCA_MY}Cerebro de ${h(EMPRESA.corto)} en ${h(EMPRESA.memoria)}</span><h1 style="margin-top:10px">${enOnboarding ? 'Fuentes y mapa' : 'Cerebro de la empresa'}</h1><p>${enOnboarding ? 'De aquí aprende el cerebro, y de aquí saca Brisa lo que te dice. ' : ''}${h(EMPRESA.memoria)} no copia la información de ${h(EMPRESA.corto)}: guarda un mapa de dónde vive cada cosa, quién puede verla y qué tan fresca está.</p></div>
    ${enOnboarding ? `<button class="btn grande" data-a="ir-dia">Ir a mi primer día ${ic.flecha}</button>` : ''}</div>
  <div class="rejilla r4">
    ${FUENTES.map((f) => `<section class="tarjeta fuente">
      <h3><span class="punto ${f.estado === 'aviso' ? 'aviso-p' : ''}"></span>${h(f.nombre)}</h3>
      <span class="suave chico">${f.estado === 'aviso' ? 'Conectada, con un aviso' : 'Conectada'} · sincronizó ${h(f.sync)}</span>
      <p>${h(f.aprende)}</p>
      ${f.nota ? `<p style="color:var(--naranja)">${h(f.nota)}</p>` : ''}
      <p class="lim">${h(f.limite)}</p>
    </section>`).join('')}
  </div>
  <div class="seccion">
    <h2>Dónde vive la información de ventas</h2>
    <p class="suave" style="margin:-8px 0 12px;max-width:74ch">Así quedó mapeada el área. Cuando preguntas algo, ${h(EMPRESA.memoria)} sabe a qué fuente ir y si tu rol puede verlo.</p>
    <section class="tarjeta sin"><div class="envoltura-tabla"><table class="tabla mapeo">
      <thead><tr><th>Qué</th><th>Dónde vive</th><th>Quién lo ve</th><th>Última actualización</th></tr></thead>
      <tbody>${MAPA_INFO.map((m, i) => `<tr class="${enOnboarding ? 'aparece' : ''}" style="${enOnboarding ? `animation-delay:${(0.15 + i * 0.12).toFixed(2)}s` : ''}"><td style="white-space:normal"><b style="font-weight:600">${h(m.que)}</b></td><td><span class="fila env" style="gap:6px">${m.donde.map((d) => sello(d)).join('')}</span></td><td>${m.restringido ? `<span class="fila" style="gap:6px;color:var(--texto2)">${ic.candado.replace('<svg ', '<svg style="width:14px;height:14px;flex:none" ')}${h(m.ve)}</span>` : h(m.ve)}</td><td class="suave">${h(m.fresco)}</td></tr>`).join('')}</tbody>
    </table></div></section>
  </div>
  <div class="seccion rejilla r-21">
    <section class="tarjeta">
      <h2>Mapa del cerebro</h2>
      <p class="suave chico" style="margin:-8px 0 8px">Así se relaciona lo que la empresa sabe. Toca un elemento para ver ejemplos.</p>
      ${mapaSVG(n.id)}
    </section>
    <section class="tarjeta">
      <h2>${h(n.nombre)}</h2>
      <p class="suave chico" style="margin-top:-8px">${n.n} en la memoria</p>
      <div class="fila env" style="gap:6px;margin:12px 0">${n.fuentes.map((f) => sello(f)).join('')}</div>
      <ul class="cambia">${n.ej.map((x) => `<li>${ic.check}<span>${h(x)}</span></li>`).join('')}</ul>
    </section>
  </div>
  <div class="seccion">
    <h2>El cerebro aprende de los resultados</h2>
    <p class="suave" style="margin:-8px 0 12px;max-width:70ch">No hay entrevistas a brokers. Aprende de cómo terminan las operaciones, y cada ficha que apruebas suma sin pedirte trabajo extra.</p>
    <div class="rejilla r4">
      <div class="kpi"><span>Cierres exitosos</span><strong>${k.ganados}</strong><small>Últimos 12 meses ${sello('CRM')}</small></div>
      <div class="kpi"><span>Operaciones caídas</span><strong>${k.perdidos}</strong><small>Con su motivo registrado</small></div>
      <div class="kpi"><span>Días promedio hasta el contrato</span><strong>${k.promedioDias}</strong><small>Meta de la empresa: ${k.metaDias}</small></div>
      <div class="kpi"><span>Fichas aprobadas hoy por ti</span><strong>${k.fichasAprendidas}</strong><small>Alimentan el aprendizaje</small></div>
    </div>
  </div>
  ${enOnboarding ? '' : `
  <div class="seccion rejilla r2">
    <section class="tarjeta entendido">
      <h2>Lo que Brisa sabe de ti</h2>
      <dl>
        <div><dt>Perfil</dt><dd>${h(perfil().corto)}</dd></div>
        ${e.experiencia ? `<div><dt>Experiencia</dt><dd>${h(e.experiencia)}</dd></div>` : ''}
        ${e.zonas ? `<div><dt>Zonas que conoce</dt><dd>${h(e.zonas)}</dd></div>` : ''}
        ${e.cliente ? `<div><dt>Cliente frecuente</dt><dd>${h(e.cliente)}</dd></div>` : ''}
        ${e.creditos ? `<div><dt>Créditos</dt><dd>${h(e.creditos)}</dd></div>` : ''}
        ${e.reto ? `<div><dt>Reto</dt><dd>${h(e.reto)}</dd></div>` : ''}
        ${s.notas.map((nt, i) => `<div><dt>Nota tuya</dt><dd class="fila entre"><span>${h(nt.texto)}</span><button class="icono" data-a="borrar-nota" data-i="${i}" aria-label="Borrar nota">${ic.x}</button></dd></div>`).join('')}
      </dl>
      <p class="suave chico" style="margin-top:12px">Para agregar algo, dile a Brisa «Recuerda que…».</p>
    </section>
    <section class="tarjeta">
      <h2>Cómo contesta Brisa</h2>
      <ul class="cambia">
        <li>${ic.check}<span><b>IA en vivo.</b> Un modelo de lenguaje entiende tu pregunta y redacta la respuesta.</span></li>
        <li>${ic.check}<span><b>Solo lee lo que tu rol puede ver.</b> Lo restringido no llega al modelo, así que no puede filtrarlo.</span></li>
        <li>${ic.check}<span><b>Los datos en pantalla no los escribe el modelo.</b> Tarjetas, tablas y avisos salen de las fuentes, con su fecha.</span></li>
        <li>${ic.check}<span><b>Si el modelo escribe un precio que no está en las fuentes, se descarta</b> y contesta el buscador del cerebro.</span></li>
      </ul>
    </section>
  </div>
  <div class="seccion">
    <h2>Registro de hoy</h2>
    <p class="suave" style="margin:-8px 0 12px;max-width:74ch">Qué hizo Brisa, con qué permiso y quién lo aprobó. En ${h(EMPRESA.memoria)} esta capa se llama Amanita y corre debajo de todos los agentes.</p>
    ${s.eventos.length ? `<section class="tarjeta sin"><div class="envoltura-tabla"><table class="tabla registro">
      <thead><tr><th>Hora</th><th>Qué pasó</th><th>Con qué permiso</th><th>Quién lo aprobó</th></tr></thead>
      <tbody>${s.eventos.map((ev) => `<tr><td class="suave num">${h(ev.hora)}</td><td style="white-space:normal">${h(ev.texto)}${ev.motor ? ` <span class="suave chico">· ${h(ev.motor)}</span>` : ''}</td><td style="white-space:normal">${h(ev.permiso || 'Avance de su día')}</td><td style="white-space:normal">${h(ev.aprobo || usuario().nombre)}</td></tr>`).join('')}</tbody>
    </table></div></section>` : '<p class="suave">Todavía no hay actividad. Lo que preguntes y lo que apruebes aparecerá aquí.</p>'}
  </div>`}`;
}

// ---------- Bienvenida al CRM de Alero: aquí entran la empresa y Brisa ----------
const RECIBEN = [
  ['hector', 'Aquí nadie llega sola. Los primeros 30 días son para aprender, no para demostrar nada.'],
  ['paola', 'Cuando dudes con un lead, pregúntale primero a Brisa. Si no lo resuelve, escríbeme.'],
  ['camila', 'Infonavit tiene sus mañas. Te las cuento con un café, y esta vez invito yo.'],
];
// Lo que Mycelium aprendió de la persona, aplicado a Alero.
function enAlero(e, u) {
  const zn = LEADS.filter((l) => l.zona === ZONA_CRM); const fam = zn.filter((l) => l.perfil === 'Familia').length;
  const ops = OPERACIONES.filter((o) => o.zona === ZONA_CRM); const inf = ops.filter((o) => o.credito === 'Infonavit').length;
  const gente = conQuien({ ...u, zonas: [ZONA_CRM] }).slice(0, 2).map((x) => x.persona.nombre);
  const nZona = PROPIEDADES.filter((x) => x.zona === ZONA_CRM).length;
  const zp = (e.zonaPrevia || '').toLowerCase();
  const conoce = zp && !/ninguna/.test(zp) ? ` Vienes de trabajar en ${/^(sur|norte|centro)/.test(zp) ? 'el ' + zp : zp}, así que Brisa te marca lo que cambia.` : '';
  const ayuda = { disponibilidad: 'Brisa cruza el CRM con WhatsApp y correo y te avisa cuando no coinciden.', seguimiento: 'Brisa te recuerda cada siguiente paso y te deja el mensaje listo para aprobar.', quien: 'En «¿Con quién hablo?» Brisa te dice la persona exacta según el tema.', terminos: 'Brisa te explica cada término la primera vez que aparece, con un ejemplo de aquí.', mensaje: 'Brisa prepara el mensaje y tú decides si se envía.', otro: 'Brisa lo tiene presente.' };
  return [
    `<b>Tu zona es ${ZONA_CRM}.</b> La registró Paola Reyes el 27 nov. Verás primero ese inventario: ${nZona} propiedades.${conoce}`,
    `<b>Tus clientes.</b> En ${ZONA_CRM}, ${fam} de los ${zn.length} leads activos son familias.${e.cliente === 'Familias' ? ' Es el cliente que más has atendido.' : ''}`,
    `<b>Créditos.</b> ${inf} de las ${ops.length} operaciones del último año en tu zona fueron con Infonavit.${(e.listaCreditos || []).includes('Infonavit') ? '' : ' Como no lo has trabajado, tienes a la mano la guía de créditos y a Camila Ortiz.'}`,
    e.reto ? `<b>Lo que ${u.rol && E.s.ob.perfil === 'experiencia' ? 'más te costaba' : 'te preocupa'}.</b> ${ayuda[tipoReto(e)]}` : '',
    `<b>A quién acudir.</b> ${gente.join(' y ')} aparecen primero en «¿Con quién hablo?».`,
  ].filter(Boolean);
}
function alero() {
  const s = E.s; const u = usuario(); const e = entender(s.ob.resp);
  const dato = (t, v) => `<div><dt>${t}</dt><dd>${h(v)}</dd></div>`;
  return `
  <section class="bienvenida-alero">
    <div class="entra">
      <p class="suave">${h(HOY.largo)}</p>
      <h1>Bienvenida al CRM de ${h(EMPRESA.corto)}, ${h(u.nombre.split(' ')[0])}.</h1>
      <p class="frase">${h(EMPRESA.memoria)} ya te conoce, así que aquí no empiezas de cero. Este es el CRM de ${h(EMPRESA.nombre)} y ella es Brisa, la agente de ventas de ${h(EMPRESA.corto)} en la colonia de ${h(EMPRESA.memoria)}: tu guía aquí adentro.</p>
      <dl class="resumen">
        ${dato('Tu zona', ZONA_CRM)}
        ${dato('Tu broker', 'Paola Reyes')}
        ${dato('Tu primer día', s.modo === 'misiones' ? 'Tres misiones' : 'Metas y leads activos')}
        ${dato('Tu primer lead', 'Andrea Duarte, desde las 9:10')}
      </dl>
      <div class="fila env" style="margin-top:26px">
        <button class="btn grande" data-a="ir-fuentes">Ver de dónde saca Brisa lo que sabe ${ic.flecha}</button>
        <button class="btn plano" data-a="ir-dia">Ir directo a mi primer día</button>
      </div>
    </div>
    <div class="escenario-env entra">
      <div class="escenario" data-brisa="escenario-alero" data-escala="1.15" aria-hidden="true"></div>
      <button class="btn plano chico" data-a="ver-intro">Ver la llegada de Brisa otra vez</button>
    </div>
  </section>
  <section class="seccion entra tarde rejilla r-21">
    <div class="tarjeta">
      <h2>Lo que cambia aquí con lo que le contaste a ${h(EMPRESA.memoria)}</h2>
      <ul class="cambia">${enAlero(e, u).map((x) => `<li>${ic.check}<span>${x}</span></li>`).join('')}</ul>
    </div>
    <div class="pila" style="gap:12px">
      <h2>Tu equipo te recibe</h2>
      ${RECIBEN.map(([id, m]) => { const q = PERSONAS.find((x) => x.id === id); return `<article class="tarjeta" style="padding:16px"><p>«${h(m)}»</p><div style="margin-top:12px">${personaHTML(q, null, 'ch')}</div></article>`; }).join('')}
    </div>
  </section>`;
}

export const pantallas = { bienvenida, entrevista, fuentes: () => fuentesYMapa(true), memoria: () => fuentesYMapa(false), alero };
export { personaHTML };
