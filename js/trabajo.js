// Pantallas 4 a 7 del documento: Primer día (misiones o metas) y las tres misiones.
import { E, h, sello, ic, perfil, usuario, vivo, contexto, personaHTML, avatar, barra, abierto } from './base.js';
import { MISIONES, CHATS, SEGUIMIENTO, HOY } from './datos.js';
import { responder, conQuien, lead, leadsPara, siguientePaso, armarFicha, describirFiltros, interpretar, dinero, primerNombre } from './cerebro.js';
import { tarjetaProp, patronesHTML, tablaCasos, respuestaChat, motorHTML } from './bloques.js';

const LEAD = 'L-201';
const pro = () => E.s.modo === 'profesional';
const hechas = () => Object.values(E.s.misiones).filter(Boolean).length;
const dice = (texto, explica, pie = '') => `<div class="fila arriba" style="gap:12px;margin:16px 0"><span class="marca brisa" style="margin-top:3px">Brisa</span><div><p style="font-size:16px;max-width:74ch;white-space:pre-line">${h(texto)}</p>${explica ? `<p class="chico" style="color:var(--texto2);margin-top:6px;border-left:2px solid var(--brisa);padding-left:10px;max-width:74ch">${h(explica)}</p>` : ''}${pie}</div></div>`;
// El texto de Brisa en las misiones: lo redacta el modelo en vivo; mientras llega (o si no llega), el del buscador.
const iaDe = (m, q) => (m.ia && m.ia.q === q ? m.ia : null);
const pieIA = (ia) => (!ia ? '' : ia.estado === 'pendiente' ? (Date.now() - ia.t < 30000 ? '<div class="motor ia pend">La IA en vivo está redactando la respuesta…</div>' : '') : motorHTML({ motor: ia.motor, motivoMotor: ia.motivo }));
const fuentesFila = (r) => { const f = r.bloques.find((b) => b.tipo === 'fuentes'); return f ? `<div class="fila env" style="gap:6px"><span class="suave chico">Mycelium consultó:</span>${f.items.map((x) => sello(x.fuente, x.fecha, x.detalle)).join('')}</div>` : ''; };
const cabezaMision = (n, titulo, sub) => `
  <a class="volver" href="#/dia">${ic.atras} Mi día</a>
  <div class="cabeza"><div><span class="marca brisa">${pro() ? MISIONES[n - 1].tipo : `Misión ${n} · ${MISIONES[n - 1].tipo}`}</span><h1 style="margin-top:10px">${h(titulo)}</h1><p>${h(sub)}</p></div>
  ${E.s.misiones[n] ? `<span class="marca ok">${pro() ? 'Hecho' : 'Misión completada'}</span>` : ''}</div>`;
const formPregunta = (n, valor) => `
  <form class="pregunta" data-f="preguntar-mision" data-n="${n}">
    <input class="campo" name="texto" value="${h(valor)}" aria-label="Tu pregunta para Brisa" autocomplete="off">
    <button class="btn">Pregúntale a Brisa</button>
  </form>`;

// ---------- 4. Primer día ----------
function primerLead() {
  const l = lead(LEAD); const m = CHATS[LEAD].mensajes[0]; const s = E.s;
  return `<section class="tarjeta">
    <div class="fila entre"><h2 style="margin:0">${pro() ? 'Lead prioritario' : 'Tu primer lead'}</h2>${sello('WhatsApp', 'hoy ' + m.hora)}</div>
    <div class="lead-cab" style="margin:14px 0 10px">${avatar({ id: l.id, nombre: l.nombre }, 'gr')}<div><b style="font-weight:600">${h(l.nombre)}</b><span class="suave chico" style="display:block">Te lo asignó Paola Reyes · ${h(s.leads[LEAD]?.etapa || l.etapa)}</span></div></div>
    <div class="wa"><div class="msj">${h(m.texto)}<time>${m.hora}</time></div></div>
    <p class="chico" style="margin-top:12px;color:var(--texto2)"><b style="font-weight:600">Siguiente paso:</b> ${h(siguientePaso(l, vivo()))}.</p>
    ${abierto(1) ? `<a class="btn sec" style="margin-top:12px" href="#/leads/${LEAD}">Abrir el lead</a>` : `<p class="suave chico" style="margin-top:8px">Su registro completo en el CRM se abre al terminar la misión 1.</p>`}
  </section>`;
}
// La Bandeja de Mycelium: lo que la agente preparó y espera el sí de la persona.
function bandeja() {
  const s = E.s; const lista3 = pro() || s.misiones[2];
  const items = [];
  if (lista3 && !s.m3.fichaAprobada) items.push(['Ficha de Andrea Duarte para el CRM', 'Brisa la armó con tu conversación de WhatsApp']);
  if (lista3 && !s.m3.mensajeAprobado) items.push(['Mensaje para agendar la visita', 'Con dos horarios y el recordatorio de la precalificación']);
  return `<section class="tarjeta"><div class="fila entre"><h2 style="margin:0">Bandeja</h2>${items.length ? `<span class="marca alerta">${items.length} ${items.length === 1 ? 'espera' : 'esperan'} tu sí</span>` : ''}</div>
    ${items.length ? `<div class="pila" style="gap:12px;margin-top:14px">${items.map(([t, d]) => `<div class="fila entre arriba"><div><b style="font-weight:600">${h(t)}</b><span class="suave chico" style="display:block">${h(d)}</span></div><a class="btn sec" href="#/mision/3">Revisar</a></div>`).join('')}</div>`
    : `<p class="suave chico" style="margin-top:10px">${s.m3.mensajeAprobado ? 'Todo aprobado. Lo que Brisa prepare después llegará aquí.' : 'Nada espera tu sí todavía. Lo que Brisa prepare llega aquí y nada sale sin tu aprobación.'}</p>`}
  </section>`;
}
function conQuienHablo() {
  const ps = conQuien(usuario());
  return `<section class="tarjeta"><h2>¿Con quién hablo?</h2>
    <div class="pila" style="gap:14px">${ps.map((x) => `<div class="fila arriba">${avatar(x.persona)}<div><b style="font-weight:600">${h(x.persona.nombre)}</b><span class="suave chico" style="display:block">${h(x.persona.puesto)}</span><p class="chico" style="color:var(--texto2);margin-top:2px">${h(x.motivo)}</p></div></div>`).join('')}</div>
    <p class="chico suave" style="border-top:1px solid var(--hundido);padding-top:12px;margin-top:14px">Dudas que Brisa te resolvió hoy sin interrumpir a tu broker: <b class="num" style="color:var(--tinta)">${E.s.evitadas}</b></p>
  </section>`;
}
function dia() {
  const s = E.s; const p = perfil(); const u = usuario(); const n = hechas(); const v = vivo();
  const saludo = { directo: 'Ya sabes vender. Hoy toca conocer el inventario, los procesos y la gente, con un lead real.', 'con contexto': 'Hoy vas a ver cómo se trabaja aquí, con un lead real y casos de respaldo.', 'paso a paso': 'Hoy vamos despacio: un lead real, y yo te explico cada paso.' }[p.detalle];
  const cab = `<div class="cabeza"><div><h1>${pro() ? 'Mi día' : 'Tu primer día'}</h1><p>${h(HOY.largo)}. ${h(saludo)}</p></div></div>`;
  if (pro()) {
    const leads = leadsPara(u, v).filter((x) => x.vista === 'completo'); const meta = SEGUIMIENTO.metaSemanal;
    const fi = s.m3.fichaAprobada ? 1 : 0, vi = s.m3.visita ? 1 : 0;
    const metaTarjeta = (t, val, de, nota) => `<div class="kpi"><span>${t}</span><strong>${val} <span class="suave" style="font-size:16px;font-weight:500">de ${de}</span></strong><div style="margin-top:10px">${barra(val / de * 100)}</div><small>${nota}</small></div>`;
    return `${cab}
    <h2 style="margin-bottom:12px">Metas de hoy y de la semana</h2>
    <div class="rejilla r4">
      ${metaTarjeta('Leads atendidos hoy', s.atendidos, 3, 'Meta diaria')}
      ${metaTarjeta('Fichas aprobadas hoy', fi, 2, 'Meta diaria')}
      ${metaTarjeta('Fichas esta semana', fi, meta.fichas, h(HOY.semana))}
      ${metaTarjeta('Visitas agendadas', vi, meta.visitas, h(HOY.semana))}
    </div>
    <div class="seccion rejilla r-21">
      <div class="pila" style="gap:16px">
        <section class="tarjeta sin"><div style="padding:18px 20px 6px"><h2>Leads activos y siguiente paso</h2></div>
          <div class="envoltura-tabla"><table class="tabla"><thead><tr><th>Lead</th><th>Etapa</th><th>Siguiente paso</th><th></th></tr></thead><tbody>
          ${leads.map(({ lead: l }) => `<tr><td><b style="font-weight:600">${h(l.nombre)}</b><br><span class="suave chico">${l.tipo === 'casa' ? 'Casa' : 'Terreno'} · ${h(l.zona)} · ${h(l.credito)}</span></td><td><span class="marca">${h(l.etapa)}</span></td><td>${h(siguientePaso(l, v))}</td><td class="der"><a class="btn sec" href="#/leads/${l.id}">Abrir</a></td></tr>`).join('')}
          </tbody></table></div></section>
        <section class="tarjeta"><h2>Para trabajar a ${h(primerNombre(lead(LEAD).nombre))}</h2>
          <div class="rejilla r3">${MISIONES.map((m) => `<a class="btn sec" style="justify-content:space-between;height:auto;padding:12px 14px;text-align:left" href="#/mision/${m.n}"><span><b style="font-weight:600;display:block">${h(['Buscar inventario', 'Casos parecidos', 'Ficha y mensaje'][m.n - 1])}</b><span class="suave chico">${s.misiones[m.n] ? 'Hecho' : h(m.tipo)}</span></span>${s.misiones[m.n] ? ic.check : ic.flecha}</a>`).join('')}</div>
        </section>
      </div>
      <div class="pila" style="gap:16px">${primerLead()}${bandeja()}${conQuienHablo()}</div>
    </div>`;
  }
  const sig = n + 1;
  return `${cab}
  <div class="rejilla r-21">
    <div class="pila" style="gap:16px">
      <section class="tarjeta sin">
        <div style="padding:18px 20px 14px;border-bottom:1px solid var(--linea)">
          <div class="fila entre"><h2 style="margin:0">Misiones de hoy</h2><span class="num suave">${n} de 3</span></div>
          <div style="margin-top:12px">${barra(n / 3 * 100)}</div>
          <p class="suave chico" style="margin-top:10px">Reto de tu primera semana: atender bien a tu primer lead hasta agendar la visita, sin interrumpir al broker.</p>
        </div>
        ${MISIONES.map((m) => { const hecha = s.misiones[m.n], esSig = m.n === sig, cerrada = m.n > sig;
          return `<div class="mision ${hecha ? 'hecha' : esSig ? 'sigue' : 'cerrada'}">
            <span class="n">${hecha ? ic.check : cerrada ? ic.candado : m.n}</span>
            <div><h3>${h(m.titulo)}</h3><p>${h(m.d)}</p><p class="abre">${hecha ? 'Abriste' : 'Abre'}: ${h(m.abre.charAt(0).toLowerCase() + m.abre.slice(1))}</p></div>
            ${hecha ? `<a class="btn sec" href="#/mision/${m.n}">Repasar</a>` : esSig ? `<a class="btn" href="#/mision/${m.n}">Empezar ${ic.flecha}</a>` : ''}
          </div>`; }).join('')}
      </section>
      <section class="tarjeta"><h2>Plan de hoy</h2>
        <ul class="cambia">${p.agenda.map((a) => `<li>${ic.check}<span>${h(a)}</span></li>`).join('')}</ul>
      </section>
      ${n >= 3 ? `<div class="aviso listo"><h3>${ic.check} Completaste tus tres misiones</h3><p>${s.m3.visita ? 'Tu primera visita quedó agendada y lo hiciste sin interrumpir a tu broker. ' : ''}Ya tienes abierta la cartera completa de ${h(u.zonas[0])}: inventario, casos y leads de la zona.</p><a class="btn sec" style="margin-top:12px" href="#/inventario">Ver la cartera de mi zona</a></div>` : ''}
    </div>
    <div class="pila" style="gap:16px">${primerLead()}${bandeja()}${conQuienHablo()}</div>
  </div>`;
}

// ---------- 5. Misión 1: inventario ----------
function mision1() {
  const s = E.s; const m = MISIONES[0]; const q = s.m1.pregunta;
  let cuerpo = `<p class="suave" style="margin-top:14px">Andrea preguntó por casas de 3 recámaras en Zona Norte hasta 3.5 millones. Pregúntale a Brisa y revisa de dónde sale cada dato.</p>`;
  if (q) {
    const r = responder(q, contexto());
    if (r.intencion === 'inventario' || r.intencion === 'propiedad') {
      const items = r.bloques.find((b) => b.tipo === 'propiedades')?.items || []; const conf = items.filter((x) => x.conflicto);
      const listo = !conf.length || s.m1.conflictoOk;
      cuerpo = `
        <div class="fila env" style="gap:6px;margin-top:12px"><span class="suave chico">Brisa entendió:</span>${describirFiltros(interpretar(q)).map((f) => `<span class="marca">${h(f)}</span>`).join('')}</div>
        ${dice(iaDe(s.m1, q)?.texto || r.texto, r.explica, pieIA(iaDe(s.m1, q)))}
        <div class="pila" style="gap:16px">${items.map(tarjetaProp).join('')}</div>
        <div style="margin-top:14px">${fuentesFila(r)}</div>
        ${conf.length ? `<section class="tarjeta seccion">
          <h2>¿Qué haces con ${h(conf[0].prop.nombre)}?</h2>
          ${s.m1.conflictoOk ? `<div class="aviso listo"><h3>${ic.check} No la ofreces hasta confirmar</h3><p>${s.m1.conflictoOk === 'mensaje' ? `Brisa dejó listo este mensaje para ${h(conf[0].conflicto.confirmar[0].nombre)}: «Hola, ${h(primerNombre(conf[0].conflicto.confirmar[0].nombre))}. Tengo un lead para ${h(conf[0].prop.nombre)}. ¿Sigue en pie la oferta del 27 de noviembre? Gracias.»` : `Le ofrecerás a Andrea las otras ${items.length - conf.length} casas. Cuando ${h(conf[0].conflicto.confirmar[0].nombre)} confirme, Brisa te avisa.`}</p></div>`
    : `<p class="suave" style="margin:-6px 0 12px">Una casa con oferta que se muestra a otro cliente fue causa de una operación caída este año.</p>
            <div class="fila env"><button class="btn" data-a="conflicto-ok" data-v="1">No la ofrezco hasta confirmar</button><button class="btn sec" data-a="conflicto-ok" data-v="mensaje">Que Brisa prepare el mensaje para ${h(primerNombre(conf[0].conflicto.confirmar[0].nombre))}</button></div>`}
        </section>` : ''}
        ${s.misiones[1] ? '' : `<div class="fila entre env seccion"><span class="suave chico">${listo ? 'Ya tienes qué ofrecerle a Andrea.' : 'Decide qué hacer con el conflicto para terminar.'}</span><button class="btn grande" data-a="completar-mision" data-n="1" ${listo ? '' : 'disabled'}>${pro() ? 'Marcar como hecho' : 'Completar misión 1'} ${ic.check}</button></div>`}`;
    } else cuerpo = `<div class="seccion">${respuestaChat(r)}<p class="suave chico" style="margin-top:12px">Para este paso, pregunta por inventario: tipo de propiedad, zona, recámaras y presupuesto.</p></div>`;
  }
  return `${cabezaMision(1, 'Encuentra qué ofrecerle a Andrea', 'Inventario por zona, con la fuente y la fecha de cada dato y quién captó cada propiedad.')}
    <section class="tarjeta">${formPregunta(1, q || m.pregunta)}${q ? '' : cuerpo}</section>${q ? cuerpo : ''}`;
}

// ---------- 6. Misión 2: casos parecidos ----------
function mision2() {
  const s = E.s; const m = MISIONES[1]; const q = s.m2.pregunta;
  let cuerpo = '';
  if (q) {
    const r = responder(q, { ...contexto(), lead: lead(LEAD) });
    if (r.intencion === 'casos') {
      const c = r.datos; const top = c.funciono.slice(0, 3);
      cuerpo = `${dice(iaDe(s.m2, q)?.texto || r.texto, r.explica, pieIA(iaDe(s.m2, q)))}
        <div class="rejilla r4">
          <div class="kpi"><span>Casos parecidos</span><strong>${c.total}</strong><small>${h(c.etiqueta)}</small></div>
          <div class="kpi"><span>Cerrados</span><strong>${c.ganados}</strong><small>${Math.round(c.ganados / c.total * 100)}% de los casos</small></div>
          <div class="kpi"><span>Se cayeron</span><strong>${c.perdidos}</strong><small>Con su motivo en el CRM</small></div>
          <div class="kpi"><span>Días promedio hasta el contrato</span><strong>${c.promedioDias ?? 'Sin dato'}</strong><small>Meta de la empresa: ${c.metaDias}</small></div>
        </div>
        <div class="seccion">${patronesHTML(c)}</div>
        <section class="tarjeta seccion"><h2>Quién cerró estos casos</h2>
          <div class="rejilla r3">${c.personas.map((x) => `<div class="fila entre">${personaHTML(x.persona)}<span class="marca ok">${x.n} ${x.n === 1 ? 'cierre' : 'cierres'}</span></div>`).join('')}</div>
          <p class="chico suave" style="border-top:1px solid var(--hundido);padding-top:12px;margin-top:14px">Si quieres el detalle de un caso, pregúntale a quien lo cerró; ya sabe de qué operación le hablas.</p>
        </section>
        <div class="seccion"><h2 style="margin-bottom:12px">Los ${c.total} casos</h2>${tablaCasos(c)}<div style="margin-top:12px">${fuentesFila(r)}</div></div>
        <section class="tarjeta seccion">
          <h2>Para tu conversación con Andrea</h2>
          <ul class="cambia">${top.map((p) => `<li>${ic.check}<span>${h(p.texto)} <span class="suave">· ${p.n} de ${p.de} cierres</span></span></li>`).join('')}
          ${c.fallo[0] ? `<li>${ic.alerta}<span>Evita: ${h(c.fallo[0].texto.charAt(0).toLowerCase() + c.fallo[0].texto.slice(1))} <span class="suave">· ${c.fallo[0].n} de ${c.fallo[0].de} caídas</span></span></li>` : ''}</ul>
          ${s.misiones[2] ? '' : `<div class="fila entre env" style="margin-top:16px"><span class="suave chico">Brisa usará estos puntos al armar el mensaje para Andrea.</span><button class="btn grande" data-a="completar-mision" data-n="2">${pro() ? 'Marcar como hecho' : 'Completar misión 2'} ${ic.check}</button></div>`}
        </section>`;
    } else cuerpo = `<div class="seccion">${respuestaChat(r)}<p class="suave chico" style="margin-top:12px">Para este paso, pregunta qué funcionó en casos parecidos al de tu lead.</p></div>`;
  }
  return `${cabezaMision(2, 'Aprende de casos parecidos', 'Patrones de cierres ganados y perdidos, tiempo hasta el contrato y quién cerró cada caso.')}
    <section class="tarjeta">${formPregunta(2, q || m.pregunta)}${q ? '' : `<p class="suave" style="margin-top:14px">La memoria no entrevista a nadie: aprende de cómo terminaron las operaciones. Pregunta y verás de qué casos sale cada patrón.</p>`}</section>${cuerpo}`;
}

// ---------- 7. Misión 3: ficha y seguimiento ----------
export const chatDe = () => {
  const s = E.s; const base = CHATS[LEAD].mensajes.map((m) => ({ ...m }));
  if (s.m3.mensajeAprobado) base.push({ id: 'm8', de: 'asesor', hora: '9:52', texto: s.m3.mensaje });
  if (s.m3.visita) base.push({ id: 'm9', de: 'lead', hora: '9:58', texto: '¡Perfecto! El sábado a las 11 nos queda muy bien. Ahí nos vemos.' });
  return base;
};
function mision3() {
  const s = E.s; const u = usuario(); const f = armarFicha(LEAD, u); const m3 = s.m3; const p = perfil();
  const campos = f.campos.map((c) => ({ ...c, valor: m3.campos?.[c.id] ?? c.valor }));
  const mensaje = m3.mensaje ?? f.mensaje; const msgs = chatDe();
  const hora = (id) => f.chat.mensajes.find((x) => x.id === id)?.hora || '';
  return `${cabezaMision(3, 'Deja lista la ficha y la visita', 'Brisa leyó tu conversación de WhatsApp y armó la ficha y el mensaje. Tú revisas, corriges y apruebas.')}
  <div class="aviso permiso" style="margin-bottom:16px"><p><b style="font-weight:600">Nada sale sin tu sí.</b> Brisa prepara; tú revisas, corriges y apruebas. Puedes editar cualquier campo antes.</p></div>
  <div class="rejilla r2" style="align-items:start">
    <section class="tarjeta">
      <div class="fila entre"><h2 style="margin:0">Conversación con ${h(primerNombre(f.lead.nombre))}</h2>${sello('WhatsApp', 'hoy', `${msgs.length} mensajes`)}</div>
      <div class="wa" id="wa-m3" style="margin-top:14px">${msgs.map((m) => `<div class="msj ${m.de === 'asesor' ? 'asesor' : ''}" data-msg="${m.id}">${h(m.texto)}<time>${m.hora}</time></div>`).join('')}</div>
      ${m3.mensajeAprobado && !m3.visita ? '<p class="suave chico" style="margin-top:10px">Mensaje enviado. Esperando respuesta de Andrea…</p>' : ''}
      ${m3.visita ? `<div class="aviso listo" style="margin-top:14px"><h3>${ic.check} Primera visita agendada</h3><p>Sábado 5 de diciembre, 11:00 am. Brisa actualizó el lead a «Visita agendada» y te recordará confirmar un día antes.</p></div>` : ''}
    </section>
    <div class="pila" style="gap:16px">
      <section class="tarjeta">
        <div class="fila entre"><h2 style="margin:0">Ficha para el CRM</h2><span class="marca ${m3.fichaAprobada ? 'ok' : ''}">${m3.fichaAprobada ? 'Guardada en el CRM' : 'Espera tu sí'}</span></div>
        <form data-f="aprobar-ficha" style="margin-top:6px">
          ${campos.map((c) => `<div class="ficha-campo">
            <label class="etq" for="fc-${c.id}">${h(c.etiqueta)}</label>
            <textarea class="campo" id="fc-${c.id}" name="${c.id}" rows="${c.valor.length > 70 ? 2 : 1}" ${m3.fichaAprobada ? 'readonly' : ''}>${h(c.valor)}</textarea>
            <div class="origen">Salió de: ${c.origen.map((o) => `<button type="button" data-a="ver-origen" data-ids="${o}" data-hover="origen">mensaje de las ${hora(o)}</button>`).join('')}</div>
          </div>`).join('')}
          <div class="ficha-campo">
            <span class="etq">Propiedades para la visita</span>
            <div class="fila env">${f.sugeridas.map((x) => `<button type="button" class="btn sec" data-a="ver-prop" data-id="${x.id}">${h(x.nombre)} · ${dinero(x.precio)}</button>`).join('')}</div>
            ${f.descartadas.length ? `<p class="chico suave" style="margin-top:8px">${h(f.descartadas.map((x) => x.nombre).join(', '))} quedó fuera por el conflicto de disponibilidad.</p>` : ''}
          </div>
          ${m3.fichaAprobada ? `<p class="chico suave" style="margin-top:12px">Aprobada por ${h(u.nombre)} · hoy 9:50 ${sello('CRM', 'hoy', LEAD)}</p>` : `<button class="btn" style="margin-top:14px">Aprobar y guardar en el CRM</button>`}
        </form>
      </section>
      <section class="tarjeta">
        <div class="fila entre"><h2 style="margin:0">Mensaje para agendar la visita</h2><span class="marca ${m3.mensajeAprobado ? 'ok' : ''}">${m3.mensajeAprobado ? 'Enviado' : 'Espera tu sí'}</span></div>
        <form data-f="aprobar-mensaje" style="margin-top:12px">
          <textarea class="campo" name="mensaje" rows="6" aria-label="Mensaje para Andrea" ${m3.mensajeAprobado ? 'readonly' : ''}>${h(mensaje)}</textarea>
          <ul class="cambia" style="margin-top:12px">${f.porQue.map((x) => `<li>${ic.check}<span class="chico">${h(x)}</span></li>`).join('')}</ul>
          ${m3.mensajeAprobado ? '' : `<div class="fila env" style="margin-top:14px"><button class="btn" ${m3.fichaAprobada ? '' : 'disabled'}>${p.id === 'sin' ? 'Aprobar y pedir visto bueno a Paola' : 'Aprobar y enviar por WhatsApp'}</button>${m3.fichaAprobada ? '' : '<span class="suave chico">Primero aprueba la ficha.</span>'}</div>`}
        </form>
      </section>
      <section class="tarjeta">
        <h2>A dónde llega lo que apruebas</h2>
        <ul class="cambia">
          <li>${ic.check}<span><b>Seguimiento de gerencia:</b> cuenta como lead atendido y ficha aprobada en tu día. Tu broker ve el objetivo, no tus mensajes.</span></li>
          <li>${ic.check}<span><b>Cerebro de la empresa:</b> cuando esta operación cierre o se caiga, se suma a los casos parecidos sin pedirte nada más.</span></li>
          <li>${ic.check}<span><b>Registro:</b> queda anotado qué preparó Brisa, con qué permiso y que tú lo aprobaste.</span></li>
        </ul>
      </section>
    </div>
  </div>`;
}

export const pantallas = { dia, mision1, mision2, mision3 };
