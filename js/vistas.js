// Leads, inventario, casos y la vista de gerencia (pantalla 8 del documento).
import { E, h, sello, ic, usuario, vivo, personaHTML, avatar, barra, abierto } from './base.js';
import { PROPIEDADES, ZONAS, DOCS, HOY, EMPRESA } from './datos.js';
import { leadsPara, siguientePaso, lead, propiedad, persona, fichaDatos, conflictoDe, casosParecidos, gerencia, esMando, armarFicha, dinero, nombreDe } from './cerebro.js';
import { avisoConflicto, patronesHTML, tablaCasos } from './bloques.js';
import { chatDe } from './trabajo.js';

const cerrado = (n, que) => `<div class="cabeza"><div><h1>${que}</h1></div></div><div class="candado">${ic.candado}<div><b style="font-weight:600">Se abre al completar la misión ${n}</b><p class="chico suave">Cada misión te abre trabajo real. Si prefieres verlo todo desde ahora, cambia a modo profesional en el menú.</p></div><a class="btn sec" style="margin-left:auto" href="#/mision/${n}">Ir a la misión ${n}</a></div>`;

// ---------- Leads ----------
function leads() {
  if (!abierto(1)) return cerrado(1, 'Leads');
  const u = usuario(); const v = vivo(); const todos = leadsPara(u, v); const mando = esMando(u);
  const mios = todos.filter((x) => x.vista === 'completo'); const resumen = todos.filter((x) => x.vista === 'resumen');
  return `<div class="cabeza"><div><h1>Leads</h1><p>${mando ? 'Leads de tu equipo, con su etapa y quién los atiende.' : 'Los tuyos se ven completos. Los de otros asesores de tu zona, solo en resumen.'}</p></div>${sello('CRM', HOY.corto)}</div>
  <section class="tarjeta sin"><div class="envoltura-tabla"><table class="tabla">
    <thead><tr><th>Lead</th><th>Busca</th><th>Etapa</th>${mando ? '<th>Asesor</th>' : ''}<th>Siguiente paso</th><th></th></tr></thead>
    <tbody>${mios.map(({ lead: l }) => `<tr>
      <td><b style="font-weight:600">${h(l.nombre)}</b><br><span class="suave chico">${h(l.canal)} · ${h(l.creado)}</span></td>
      <td>${l.tipo === 'casa' ? `Casa, ${l.rec} rec` : 'Terreno'} · ${h(l.zona)}<br><span class="suave chico">Hasta ${dinero(l.presupuesto)} · ${h(l.credito)}</span></td>
      <td><span class="marca ${!l.respondido ? 'alerta' : ''}">${l.respondido ? h(l.etapa) : 'Sin respuesta'}</span></td>
      ${mando ? `<td>${l.asesor ? personaHTML(persona(l.asesor), '', 'ch') : '<span class="marca alerta">Sin asignar</span>'}</td>` : ''}
      <td class="chico">${h(siguientePaso(l, v))}</td>
      <td class="der">${l.asesor === u.id ? `<a class="btn sec" href="#/leads/${l.id}">Abrir</a>` : ''}</td>
    </tr>`).join('') || `<tr><td colspan="6" class="vacio">Todavía no tienes leads asignados.</td></tr>`}</tbody>
  </table></div></section>
  ${resumen.length ? `<div class="seccion"><h2>Otros leads de ${mando ? 'la empresa' : 'tu zona'} <span class="suave" style="font-weight:400;font-size:14px">· solo resumen</span></h2>
    <section class="tarjeta sin"><div class="envoltura-tabla"><table class="tabla"><thead><tr><th>Atiende</th><th>Busca</th><th>Etapa</th></tr></thead><tbody>
    ${resumen.map(({ lead: l }) => `<tr><td>${l.asesor ? personaHTML(persona(l.asesor), '', 'ch') : 'Sin asignar'}</td><td>${l.tipo === 'casa' ? 'Casa' : 'Terreno'} · ${h(l.zona)}</td><td><span class="marca">${h(l.etapa)}</span></td></tr>`).join('')}
    </tbody></table></div></section>
    <p class="suave chico" style="margin-top:8px">No ves nombres, teléfonos ni conversaciones de leads ajenos. Si necesitas uno, pídeselo a su asesor.</p></div>` : ''}`;
}
function leadDetalle(id) {
  const u = usuario(); const v = vivo(); const x = leadsPara(u, v).find((y) => y.lead.id === id);
  if (!x || x.vista !== 'completo' || !abierto(1)) return `<a class="volver" href="#/leads">${ic.atras} Leads</a><div class="candado">${ic.candado}<span>No puedes ver este lead completo con tu rol.</span></div>`;
  const l = x.lead; const s = E.s; const esAndrea = id === 'L-201';
  const ficha = esAndrea && s.m3.fichaAprobada ? armarFicha(id, u).campos.map((c) => ({ ...c, valor: s.m3.campos?.[c.id] ?? c.valor })) : null;
  const msgs = esAndrea ? (s.misiones[2] || s.modo === 'profesional' ? chatDe() : chatDe().slice(0, 1)) : [];
  return `<a class="volver" href="#/leads">${ic.atras} Leads</a>
  <div class="cabeza"><div class="lead-cab">${avatar({ id: l.id, nombre: l.nombre }, 'gr')}<div><h1>${h(l.nombre)}</h1><p>${h(l.canal)} · llegó ${h(l.creado)} · ${sello('CRM', HOY.corto, l.id)}</p></div></div><span class="marca ${l.etapa === 'Visita agendada' ? 'ok' : ''}">${h(l.etapa)}</span></div>
  <div class="rejilla r2" style="align-items:start">
    <div class="pila" style="gap:16px">
      <section class="tarjeta entendido"><h2>Datos del lead</h2><dl>
        <div><dt>Busca</dt><dd>${l.tipo === 'casa' ? `Casa de ${l.rec} recámaras` : 'Terreno'} en ${h(l.zona)}</dd></div>
        <div><dt>Presupuesto</dt><dd>Hasta ${dinero(l.presupuesto)}</dd></div>
        <div><dt>Crédito</dt><dd>${h(l.credito)}</dd></div>
        <div><dt>Perfil</dt><dd>${h(l.perfil)}</dd></div>
        <div><dt>Teléfono</dt><dd class="num">${h(l.tel || 'Sin dato')}</dd></div>
        <div><dt>Nota</dt><dd style="font-weight:400">${h(l.nota)}</dd></div>
      </dl></section>
      <section class="tarjeta"><h2>Siguiente paso</h2><p>${h(siguientePaso(l, v))}.</p>
        ${esAndrea ? `<div class="fila env" style="margin-top:14px"><a class="btn sec" href="#/mision/1">Inventario para ${h(l.nombre.split(' ')[0])}</a><a class="btn sec" href="#/mision/2">Casos parecidos</a><a class="btn ${s.m3.visita ? 'sec' : ''}" href="#/mision/3">Ficha y mensaje</a></div>` : '<p class="suave chico" style="margin-top:8px">Pídele a Brisa inventario o casos parecidos para este lead desde el chat.</p>'}
      </section>
      ${ficha ? `<section class="tarjeta entendido"><div class="fila entre"><h2 style="margin:0">Ficha aprobada</h2><span class="marca ok">En el CRM</span></div><dl style="margin-top:8px">${ficha.map((c) => `<div><dt>${h(c.etiqueta)}</dt><dd style="font-weight:400">${h(c.valor)}</dd></div>`).join('')}</dl></section>` : ''}
    </div>
    <section class="tarjeta"><div class="fila entre"><h2 style="margin:0">Conversación</h2>${msgs.length ? sello('WhatsApp', 'hoy', `${msgs.length} mensajes`) : ''}</div>
      ${msgs.length ? `<div class="wa" style="margin-top:14px">${msgs.map((m) => `<div class="msj ${m.de === 'asesor' ? 'asesor' : ''}">${h(m.texto)}<time>${m.hora}</time></div>`).join('')}</div>` : `<p class="suave" style="margin-top:12px">Todavía no hay conversación. ${h(l.nota)}</p>`}
    </section>
  </div>`;
}

// ---------- Inventario ----------
function inventario() {
  if (!abierto(3)) return cerrado(3, 'Inventario');
  const u = usuario(); const s = E.s; const f = s.ui.inv;
  const zonas = [...u.zonas, ...ZONAS.map((z) => z.id).filter((z) => !u.zonas.includes(z))];
  const lista = PROPIEDADES.filter((p) => (f.zona === 'todas' || p.zona === f.zona) && (f.tipo === 'todas' || p.tipo === f.tipo));
  return `<div class="cabeza"><div><h1>Inventario</h1><p>Primero tu zona. Cada propiedad lleva la fuente y la fecha de sus datos.</p></div>
    <div class="fila env"><div class="pestanas">${zonas.map((z) => `<button class="${f.zona === z ? 'on' : ''}" data-a="filtro-inv" data-k="zona" data-v="${z}">${z}</button>`).join('')}<button class="${f.zona === 'todas' ? 'on' : ''}" data-a="filtro-inv" data-k="zona" data-v="todas">Todas</button></div>
    <div class="pestanas">${[['todas', 'Todo'], ['casa', 'Casas'], ['terreno', 'Terrenos']].map(([v, t]) => `<button class="${f.tipo === v ? 'on' : ''}" data-a="filtro-inv" data-k="tipo" data-v="${v}">${t}</button>`).join('')}</div></div></div>
  <div class="grilla-props">${lista.map((p) => { const cf = conflictoDe(p, u);
    return `<button class="mini" data-a="ver-prop" data-id="${p.id}">
      <span class="foto"><img src="${h(p.fotos[0])}" alt="" loading="lazy">${cf ? '<span class="marca alerta">Conflicto entre fuentes</span>' : p.estatus !== 'Disponible' ? `<span class="marca">${h(p.estatus)}</span>` : ''}</span>
      <span class="cuerpo"><b>${h(p.nombre)}</b><span class="suave chico">${h(p.zona)} · ${p.tipo === 'casa' ? `${p.rec} rec · ${p.m2} m²` : `${p.m2} m² · ${h(p.uso)}`}</span><span class="precio">${dinero(p.precio)}</span><span class="fila env" style="gap:6px;margin-top:4px">${sello(p.datos.estatus[0], p.datos.estatus[1])}<span class="suave chico">Captó ${h(nombreDe(p.captador).split(' ')[0])}</span></span></span>
    </button>`; }).join('') || '<p class="vacio">No hay propiedades con ese filtro.</p>'}</div>`;
}
export function modalPropiedad(id) {
  const p = propiedad(id); if (!p) return '';
  const u = usuario(); const cf = conflictoDe(p, u); const docs = DOCS.filter((d) => d.prop === p.id && (d.ve === 'todos' || esMando(u)));
  return `<div class="modal-fondo" data-a="cerrar-prop"><div class="modal" role="dialog" aria-modal="true" aria-label="${h(p.nombre)}" data-alto>
    <div class="galeria"><img src="${h(p.fotos[0])}" alt="${h(p.nombre)}"><div class="lado"><img src="${h(p.fotos[1] || p.fotos[0])}" alt=""><img src="${h(p.fotos[2] || p.fotos[0])}" alt=""></div></div>
    <div class="cuerpo-modal">
      <div class="fila entre arriba"><div><h2 style="font-size:22px">${h(p.nombre)}</h2><p class="suave">${h(p.colonia)} · ${h(p.zona)}${p.real ? '' : ' · Imágenes de ilustración'}</p></div><button class="icono" data-a="cerrar-prop" data-forzar aria-label="Cerrar">${ic.x}</button></div>
      <p style="margin-top:12px;max-width:70ch">${h(p.desc)}</p>
      <div class="fila env" style="gap:6px;margin-top:10px">${p.extras.map((e) => `<span class="marca">${h(e)}</span>`).join('')}</div>
      <div class="datos" style="margin-top:16px">${fichaDatos(p, u).map((d) => d.oculto
        ? `<div><span>${h(d.campo)}</span><span class="bloq">${ic.candado} No lo ves con tu rol. Pídelo a ${h(d.pedir.join(' o '))}</span></div>`
        : `<div><span>${h(d.campo)}</span><span class="num">${h(d.valor)}${d.restringido ? ' <span class="marca">Solo broker y gerente</span>' : ''}</span>${sello(d.fuente, d.fecha)}</div>`).join('')}
        <div><span>Créditos</span><span>${h(p.creditos.join(', '))}</span>${sello('CRM', p.datos.estatus[1])}</div>
      </div>
      ${cf ? `<div style="margin-top:16px">${avisoConflicto(cf)}</div>` : p.aviso ? `<div class="aviso permiso" style="margin-top:16px"><p>${h(p.aviso)}</p></div>` : ''}
      <div class="fila entre env" style="margin-top:16px">${personaHTML(persona(p.captador), 'Captó esta propiedad')}<span class="fila env" style="gap:6px">${docs.map((d) => sello('Drive', d.fecha, d.nombre)).join('')}</span></div>
    </div></div></div>`;
}

// ---------- Casos ----------
function casos() {
  if (!abierto(2)) return cerrado(2, 'Casos');
  const f = E.s.ui.casos; const c = casosParecidos({ tipo: f.tipo, zona: f.zona === 'todas' ? null : f.zona, credito: f.credito === 'todos' ? null : f.credito });
  const sel = (k, ops) => `<select class="campo" style="width:auto" data-c="filtro-casos" data-k="${k}" aria-label="${k}">${ops.map(([v, t]) => `<option value="${v}" ${f[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `<div class="cabeza"><div><h1>Casos</h1><p>El historial de operaciones del que aprende la memoria: qué cerró, qué se cayó y cuánto tardó.</p></div>
    <div class="filtros">${sel('tipo', [['casa', 'Casas'], ['terreno', 'Terrenos']])}${sel('zona', [['todas', 'Todas las zonas'], ...ZONAS.map((z) => [z.id, z.id])])}${sel('credito', [['todos', 'Todos los créditos'], ['Infonavit', 'Infonavit'], ['Fovissste', 'Fovissste'], ['Bancario', 'Bancario'], ['Contado', 'Contado']])}</div></div>
  ${c.ampliado ? `<div class="aviso permiso" style="margin-bottom:16px"><p>Hay pocos casos idénticos, así que amplié la búsqueda a: ${h(c.etiqueta)}.</p></div>` : ''}
  <div class="rejilla r4">
    <div class="kpi"><span>Casos</span><strong>${c.total}</strong><small>${h(c.etiqueta)}</small></div>
    <div class="kpi"><span>Cerrados</span><strong>${c.ganados}</strong><small>${c.total ? Math.round(c.ganados / c.total * 100) : 0}% de los casos</small></div>
    <div class="kpi"><span>Se cayeron</span><strong>${c.perdidos}</strong><small>Con su motivo en el CRM</small></div>
    <div class="kpi"><span>Días promedio hasta el contrato</span><strong>${c.promedioDias ?? 'Sin dato'}</strong><small>Meta de la empresa: ${c.metaDias}</small></div>
  </div>
  <div class="seccion">${patronesHTML(c)}</div>
  <div class="seccion">${tablaCasos(c)}</div>`;
}

// ---------- 8. Gerencia ----------
function vistaGerencia() {
  const u = usuario();
  if (!esMando(u)) return `<div class="cabeza"><div><h1>Gerencia</h1></div></div><div class="candado">${ic.candado}<span>El seguimiento del equipo lo ven los brokers y el gerente.</span></div>`;
  const g = gerencia(u, vivo()); const tab = E.s.ui.gerencia; const m = g.meta; const esGerente = u.rol === 'gerente';
  const celda = (v, meta) => `<td class="der">${v}<span class="suave"> / ${meta}</span></td>`;
  const pct = (a, b) => Math.round(a / b * 100);
  const diario = `
    <div class="rejilla r4">
      <div class="kpi"><span>Leads atendidos hoy</span><strong>${g.total.atendidos}</strong><small>${g.total.n} asesores ${sello('CRM', HOY.corto)}</small></div>
      <div class="kpi"><span>Fichas aprobadas hoy</span><strong>${g.total.fichas}</strong><small>Cada una alimenta la memoria</small></div>
      <div class="kpi"><span>Leads sin respuesta</span><strong style="${g.total.sinRespuesta + g.sinAsignar.length ? 'color:var(--naranja)' : ''}">${g.total.sinRespuesta + g.sinAsignar.length}</strong><small>${g.sinAsignar.length ? `${g.sinAsignar.length} sin asesor asignado` : 'Todos tienen asesor'}</small></div>
      <div class="kpi"><span>Dudas resueltas por Brisa</span><strong>${g.evitadas}</strong><small>Sin interrumpir al broker, en esta sesión</small></div>
    </div>
    <section class="tarjeta sin seccion"><div class="envoltura-tabla"><table class="tabla">
      <thead><tr><th>Asesor</th><th class="der">Leads atendidos</th><th class="der">Fichas aprobadas</th><th class="der">Sin respuesta</th></tr></thead>
      <tbody>${g.brokers.map((b) => `
        <tr class="grupo"><td>Equipo de ${h(b.broker.nombre)} · ${h(b.broker.zonas.join(' y '))}</td><td class="der">${b.atendidos}</td><td class="der">${b.fichas}</td><td class="der">${b.sinRespuesta}</td></tr>
        ${b.filas.map((f) => `<tr><td>${personaHTML(f.persona, f.persona.nueva ? 'Primer día' : f.persona.puesto, 'ch')}</td><td class="der">${f.hoy.atendidos}</td><td class="der">${f.hoy.fichas}</td><td class="der">${f.hoy.sinRespuesta ? `<span class="marca alerta">${f.hoy.sinRespuesta}</span>` : '0'}</td></tr>`).join('')}`).join('')}
        <tr class="total"><td>${esGerente ? h(EMPRESA.nombre) : 'Mi equipo'}</td><td class="der">${g.total.atendidos}</td><td class="der">${g.total.fichas}</td><td class="der">${g.total.sinRespuesta}</td></tr>
      </tbody></table></div></section>
    ${g.sinAsignar.length ? `<section class="tarjeta seccion"><h2>Leads sin asesor</h2>${g.sinAsignar.map((l) => `<div class="fila entre env"><div><b style="font-weight:600">${h(l.nombre)}</b><span class="suave chico" style="display:block">${h(l.zona)} · ${h(l.nota)}</span></div>${sello('Correo', l.creado.split('·')[0].trim(), 'Sitio web')}</div>`).join('')}</section>` : ''}`;
  const semanal = `
    <div class="rejilla r4">
      <div class="kpi"><span>Avance contra metas</span><strong>${pct(g.total.semLeads + g.total.semFichas + g.total.semVisitas, (m.leads + m.fichas + m.visitas) * g.total.n)}%</strong><small>${h(HOY.semana)}, al lunes</small></div>
      <div class="kpi"><span>Visitas agendadas</span><strong>${g.total.semVisitas}</strong><small>Semana pasada: ${g.total.pasVisitas} visitas y ${g.total.pasContratos} ${g.total.pasContratos === 1 ? 'contrato' : 'contratos'}</small></div>
      <div class="kpi"><span>Días de lead a visita</span><strong>${g.total.dVisita}</strong><small>Meta: ${g.metas.diasAVisita}</small></div>
      <div class="kpi"><span>Días de lead a contrato</span><strong style="${g.total.dContrato > g.metas.diasAContrato ? 'color:var(--naranja)' : ''}">${g.total.dContrato}</strong><small>Meta: ${g.metas.diasAContrato}</small></div>
    </div>
    <section class="tarjeta sin seccion"><div class="envoltura-tabla"><table class="tabla">
      <thead><tr><th>Asesor</th><th class="der">Leads</th><th class="der">Fichas</th><th class="der">Visitas</th><th style="width:160px">Avance</th><th class="der">Misiones</th><th class="der">Días a visita</th><th class="der">Días a contrato</th></tr></thead>
      <tbody>${g.brokers.map((b) => `
        <tr class="grupo"><td>Equipo de ${h(b.broker.nombre)}</td>${celda(b.semLeads, m.leads * b.n)}${celda(b.semFichas, m.fichas * b.n)}${celda(b.semVisitas, m.visitas * b.n)}<td>${barra(pct(b.semLeads + b.semFichas + b.semVisitas, (m.leads + m.fichas + m.visitas) * b.n))}</td><td></td><td class="der">${b.dVisita ?? ''}</td><td class="der">${b.dContrato ?? ''}</td></tr>
        ${b.filas.map((f) => `<tr><td>${personaHTML(f.persona, f.persona.nueva ? 'Primer día' : '', 'ch')}</td>${celda(f.semana.leads, m.leads)}${celda(f.semana.fichas, m.fichas)}${celda(f.semana.visitas, m.visitas)}<td>${barra(f.semana.avance)}</td>
          <td class="der">${f.misiones} de 3</td><td class="der">${f.dVisita ?? '<span class="suave">Sin dato</span>'}</td><td class="der">${f.dContrato ? `<span style="${f.dContrato > g.metas.diasAContrato ? 'color:var(--naranja);font-weight:600' : ''}">${f.dContrato}</span>` : '<span class="suave">Sin dato</span>'}</td></tr>`).join('')}`).join('')}
      </tbody></table></div></section>
    <p class="suave chico" style="margin-top:8px">Meta semanal por asesor: ${m.leads} leads atendidos, ${m.fichas} fichas aprobadas y ${m.visitas} visitas. ${sello('Correo', HOY.corto, 'Metas de la semana 49')}</p>
    ${esGerente ? `<div class="seccion"><h2>Objetivos de la empresa</h2><div class="rejilla r3">
      <div class="kpi"><span>Contratos del mes</span><strong>${g.empresa.contratosMes} <span class="suave" style="font-size:16px;font-weight:500">de ${g.empresa.metaContratosMes}</span></strong><div style="margin-top:10px">${barra(pct(g.empresa.contratosMes, g.empresa.metaContratosMes))}</div></div>
      <div class="kpi"><span>Primer contacto en menos de 1 hora</span><strong>${g.empresa.primerContactoPct}%</strong><div style="margin-top:10px">${barra(g.empresa.primerContactoPct, 'naranja')}</div><small>Meta: ${g.empresa.metaPrimerContactoPct}%</small></div>
      <div class="kpi"><span>Días de lead a contrato</span><strong>${g.total.dContrato}</strong><div style="margin-top:10px">${barra(Math.min(100, g.metas.diasAContrato / g.total.dContrato * 100), 'naranja')}</div><small>Meta: ${g.metas.diasAContrato} días</small></div>
    </div></div>` : ''}`;
  return `<div class="cabeza"><div><h1>Seguimiento de ${esGerente ? 'gerencia' : 'mi equipo'}</h1><p>Se da seguimiento a objetivos, no a cada mensaje. ${esGerente ? 'Ves a los dos brokers y a los ocho asesores.' : `Ves a tu equipo de ${h(u.zonas.join(' y '))}.`}</p></div>
    <div class="pestanas" role="tablist">${[['diario', 'Diario'], ['semanal', 'Semanal']].map(([v, t]) => `<button role="tab" aria-selected="${tab === v}" class="${tab === v ? 'on' : ''}" data-a="tab-gerencia" data-v="${v}">${t}</button>`).join('')}</div></div>
  ${tab === 'diario' ? diario : semanal}`;
}

export const pantallas = { leads, leadDetalle, inventario, casos, gerencia: vistaGerencia };
