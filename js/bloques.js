// Dibuja lo que contesta el cerebro: propiedades con fuente y fecha, avisos de conflicto,
// patrones de casos, personas y fuentes. Lo usan las pantallas de misión y el chat de Brisa.
import { h, sello, avatar, personaHTML, barra, ic } from './base.js';
import { dinero } from './cerebro.js';
import { etiquetaMotor } from './ia.js';

export const avisoConflicto = (cf, compacto = false) => `
  <div class="aviso" role="note">
    <h3>${ic.alerta} Conflicto entre fuentes</h3>
    <p>El CRM la marca como «${h(cf.crm.estatus)}» ${sello('CRM', cf.crm.fecha)}, pero otras fuentes dicen otra cosa:</p>
    <ul>${cf.evidencias.map((e) => `<li>${sello(e.fuente, e.fecha)}<span>${h(e.texto)}</span></li>`).join('')}</ul>
    <p style="margin-top:${compacto ? 8 : 10}px">Antes de ofrecerla, confirma con <b>${h(cf.confirmar.map((p) => p.nombre).join(' o '))}</b>.</p>
  </div>`;

const filaDato = (d) => d.oculto
  ? `<div><span>${h(d.campo)}</span><span class="bloq">${ic.candado} No lo ves con tu rol. Pídelo a ${h(d.pedir.join(' o '))}</span></div>`
  : `<div><span>${h(d.campo)}</span><span class="num">${h(d.valor)}${d.restringido ? ' <span class="marca">Solo broker y gerente</span>' : ''}</span>${sello(d.fuente, d.fecha)}</div>`;

export const tarjetaProp = (x) => `
  <article class="tarjeta sin prop ${x.conflicto ? 'con-aviso' : ''}" data-prop="${h(x.prop.id)}">
    <div class="foto"><img src="${h(x.prop.fotos[0])}" alt="${h(x.prop.nombre)}" loading="lazy">${x.prop.real ? '' : '<span class="marca">Ilustración</span>'}</div>
    <div class="info">
      <div class="fila entre arriba">
        <div><h3 style="font-size:17px">${h(x.prop.nombre)}</h3><span class="suave chico">${h(x.prop.colonia)} · ${h(x.prop.zona)}</span></div>
        <div class="precio">${dinero(x.prop.precio)}</div>
      </div>
      <div class="datos">${x.datos.map(filaDato).join('')}</div>
      <div class="pie-prop">
        ${personaHTML(x.captador, 'Captó esta propiedad', 'ch')}
        <button class="btn sec" data-a="ver-prop" data-id="${h(x.prop.id)}">Ver ficha</button>
      </div>
    </div>
    ${x.conflicto ? avisoConflicto(x.conflicto) : ''}
    ${!x.conflicto && x.prop.aviso ? `<div class="aviso permiso"><p>${h(x.prop.aviso)}</p></div>` : ''}
  </article>`;

export const patronesHTML = (c) => `
  <div class="rejilla r2">
    <section class="tarjeta">
      <h2>Lo que funcionó en los ${c.ganados} cierres</h2>
      ${c.funciono.map((p) => `<div class="patron"><span>${h(p.texto)}</span>${barra(p.n / p.de * 100)}<span class="de">${p.n} de ${p.de}</span></div>`).join('') || '<p class="suave">Sin cierres en este grupo.</p>'}
    </section>
    <section class="tarjeta">
      <h2>Por qué se cayeron ${c.perdidos}</h2>
      ${c.fallo.map((p) => `<div class="patron"><span>${h(p.texto)}</span>${barra(p.n / p.de * 100, 'naranja')}<span class="de">${p.n} de ${p.de}</span></div>`).join('') || '<p class="suave">Ninguna operación caída en este grupo.</p>'}
    </section>
  </div>`;

export const tablaCasos = (c) => `
  <div class="tarjeta sin"><div class="envoltura-tabla"><table class="tabla">
    <thead><tr><th>Caso</th><th>Resultado</th><th>Quién lo llevó</th><th class="der">Días a contrato</th><th>Qué pesó</th><th>Fuentes</th></tr></thead>
    <tbody>${c.casos.map((o) => `<tr>
      <td style="white-space:nowrap"><b style="font-weight:600">${h(o.cliente)}</b><br><span class="suave chico">${h(o.prop)} · ${h(o.fecha)}</span></td>
      <td><span class="marca ${o.ok ? 'ok' : 'alerta'}">${o.ok ? 'Cerrado' : 'Se cayó'}</span></td>
      <td>${personaHTML(o.quien, o.quien.puesto.split('·')[0].trim(), 'ch')}</td>
      <td class="der">${o.ok ? o.dias : ''}</td>
      <td class="chico" style="min-width:200px">${h(o.ok ? `Aplicó ${o.f.length} de las prácticas que funcionan` : (c.fallo.find((f) => f.id === o.motivo)?.texto || ''))}</td>
      <td><span class="fila" style="gap:6px">${sello('CRM', null, o.id)}${o.fuentes.slice(1).map((f) => sello(f)).join('')}</span></td>
    </tr>`).join('')}</tbody>
  </table></div></div>`;

export const listaPersonas = (items) => `<div class="pila">${items.map((x) => `
  <div class="fila arriba">${avatar(x.persona)}<div><b style="font-weight:600">${h(x.persona.nombre)}</b> <span class="suave chico">· ${h(x.persona.puesto)}</span><p class="chico" style="color:var(--texto2)">${h(x.motivo)}</p></div></div>`).join('')}</div>`;

// ---------- versión compacta para el chat ----------
function bloqueChat(b) {
  switch (b.tipo) {
    case 'propiedades': return `<div class="bloque">${b.items.map((x) => `
      <div class="item">
        <div class="cab"><b style="font-weight:600">${h(x.prop.nombre)}</b><span class="num" style="font-weight:600">${dinero(x.prop.precio)}</span></div>
        <span class="suave chico">${h(x.prop.zona)}${x.prop.tipo === 'casa' ? ` · ${x.prop.rec} rec · ${x.prop.m2} m²` : ` · ${x.prop.m2} m²`} · Captó ${h(x.captador?.nombre)}</span>
        <span class="fila env" style="gap:6px">${x.datos.filter((d) => !d.oculto).slice(0, 2).map((d) => sello(d.fuente, d.fecha, d.campo)).join('')}</span>
        ${x.conflicto ? avisoConflicto(x.conflicto, true) : ''}
        <button class="btn plano" style="justify-self:start;min-height:30px;padding:4px 8px" data-a="ver-prop" data-id="${h(x.prop.id)}">Ver ficha</button>
      </div>`).join('')}</div>`;
    case 'patrones': { const c = b.datos; return `<div class="bloque">
      <h4>Lo que funcionó (${c.ganados} cierres)</h4><ul>${c.funciono.slice(0, 3).map((p) => `<li>${h(p.texto)} <span class="suave">· ${p.n} de ${p.de}</span></li>`).join('')}</ul>
      <h4>Por qué se cayeron (${c.perdidos})</h4><ul>${c.fallo.map((p) => `<li>${h(p.texto)} <span class="suave">· ${p.n} de ${p.de}</span></li>`).join('')}</ul>
      <h4>Quién cerró</h4><p>${c.personas.map((p) => `${h(p.persona.nombre)} (${p.n})`).join(', ')}</p>
      <a class="btn plano" style="justify-self:start;min-height:30px;padding:4px 8px" href="#/mision/2">Ver los ${c.total} casos</a></div>`; }
    case 'personas': return `<div class="bloque">${listaPersonas(b.items)}</div>`;
    case 'fuentes': return `<div class="bloque fuentes"><span class="suave" style="font-size:12px;align-self:center">Mycelium consultó:</span>${b.items.map((f) => sello(f.fuente, f.fecha, f.detalle && f.detalle.length < 44 ? f.detalle : null)).join('')}</div>`;
    case 'lista': return `<div class="bloque"><h4>${h(b.titulo)}</h4><ul>${b.items.map((i) => `<li>${h(i)}</li>`).join('')}</ul></div>`;
    case 'kpis': return `<div class="kp">${b.items.map((k) => `<div><strong class="num">${h(k.v)}</strong><span>${h(k.e)}</span></div>`).join('')}</div>`;
    case 'accion': return `<a class="btn sec" style="justify-self:start" href="${h(b.ir)}">${h(b.etiqueta)} ${ic.flecha}</a>`;
    case 'aviso': return `<div class="aviso ${b.nivel === 'permiso' ? 'permiso' : ''}"><h3>${b.nivel === 'permiso' ? ic.candado : ic.alerta} ${h(b.titulo)}</h3><p>${h(b.texto)}</p></div>`;
    case 'ficha': return `<div class="bloque">${b.datos.campos.map((c) => `<div><h4>${h(c.etiqueta)}</h4><p>${h(c.valor)}</p></div>`).join('')}<span class="fila env" style="gap:6px">${sello('WhatsApp', 'hoy', `${b.datos.chat.mensajes.length} mensajes`)}</span></div>`;
    case 'resultados': return `<div class="bloque">${b.items.map((x) => `<div class="item"><b style="font-weight:600">${h(x.titulo)}</b><span style="color:var(--texto2)">${h(x.texto)}</span><span>${sello(x.fuente, x.fecha)}</span></div>`).join('')}</div>`;
    default: return '';
  }
}
// Quién redactó la respuesta: el modelo de lenguaje en vivo o el buscador de la memoria.
export const motorHTML = (r) => { const m = etiquetaMotor(r); return m ? `<div class="motor ${m.clase}">${h(m.texto)}</div>` : ''; };
export const respuestaChat = (r) => `<div class="resp"><p>${h(r.texto)}</p>${r.explica ? `<div class="explica">${h(r.explica)}</div>` : ''}${r.bloques.map(bloqueChat).join('')}${motorHTML(r)}</div>`;
