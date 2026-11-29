// Pruebas del cerebro de Brisa contra el Frontend Doc. Uso: node pruebas/cerebro.mjs
import assert from 'node:assert/strict';
import { responder, persona, armarFicha, gerencia, casosParecidos, interpretar, leadsPara, kpisMemoria } from '../js/cerebro.js';

const maria = persona('maria'), paola = persona('paola'), hector = persona('hector');
const vivo = { modo: 'misiones', misiones: {}, notas: [] };
const ask = (q, u = maria, v = vivo) => responder(q, { usuario: u, vivo: v, detalle: 'directo' });
let n = 0; const ok = (nombre, fn) => { fn(); n++; console.log('✓', nombre); };

ok('Misión 1: inventario con fuente, fecha, captador y conflicto', () => {
  const r = ask('¿Qué casas en venta tenemos en Zona Norte de 3 recámaras hasta $3.5 millones?');
  assert.equal(r.intencion, 'inventario');
  const items = r.bloques.find((b) => b.tipo === 'propiedades').items;
  assert.deepEqual(items.map((x) => x.prop.nombre), ['Mirador 12', 'Los Almendros 21', 'Paseo del Roble 48']);
  for (const x of items) { assert.ok(x.captador.nombre); for (const d of x.datos.filter((d) => !d.oculto)) { assert.ok(d.fuente); assert.ok(d.fecha); } }
  const roble = items.find((x) => x.prop.id === 'roble-48');
  assert.ok(roble.conflicto, 'debe avisar del conflicto');
  assert.ok(roble.conflicto.evidencias.some((e) => e.fuente === 'WhatsApp'));
  assert.ok(!roble.conflicto.evidencias.some((e) => /Elena/.test(e.texto)), 'la asesora no ve el nombre del cliente ajeno');
  assert.ok(items.every((x) => x.datos.find((d) => d.campo === 'Precio mínimo').oculto), 'la asesora no ve el precio mínimo');
  console.log('   ', r.texto);
});
ok('Lectura de filtros', () => {
  assert.deepEqual(interpretar('casas en zona norte de 3 recámaras hasta $3.5 millones'), { tipo: 'casa', zona: 'Zona Norte', rec: 3, max: 3500000 });
  assert.equal(interpretar('terrenos en el sur de menos de 1,500,000').max, 1500000);
  assert.equal(interpretar('casa de tres recamaras hasta 3 millones y medio').max, 3500000);
  assert.equal(interpretar('lotes de 300 m² en el centro').max, undefined);
  assert.equal(interpretar('casas con fovissste hasta 3 mdp').credito, 'Fovissste');
});
ok('Misión 2: patrones de ganados y perdidos, días y quién cerró', () => {
  const r = ask('Mi lead busca casa familiar en Zona Norte con crédito Infonavit, ¿qué funcionó en casos parecidos?');
  assert.equal(r.intencion, 'casos');
  const c = r.datos;
  assert.equal(c.total, 9); assert.equal(c.ganados, 5); assert.equal(c.perdidos, 4); assert.equal(c.promedioDias, 37);
  assert.deepEqual(c.funciono.slice(0, 3).map((x) => [x.id, x.n]), [['seg24', 5], ['precal', 4], ['dos', 4]]);
  assert.deepEqual(c.fallo.map((x) => [x.id, x.n]), [['credito', 3], ['conflicto', 1]]);
  assert.ok(c.casos.every((x) => x.quien && x.fuentes.length));
  console.log('   ', r.texto);
});
ok('Misión 3: ficha con origen de cada dato y mensaje sin la casa en conflicto', () => {
  const f = armarFicha('L-201', maria);
  assert.deepEqual(f.campos.map((c) => c.id), ['presupuesto', 'credito', 'perfil', 'senales']);
  assert.ok(f.campos.every((c) => c.origen.length), 'cada campo dice de qué mensaje salió');
  assert.match(f.campos[0].valor, /3,500,000/);
  assert.match(f.campos[1].valor, /precalificación lista/);
  assert.deepEqual(f.sugeridas.map((p) => p.id).sort(), ['almendros-21', 'mirador-12']);
  assert.ok(!/Roble/.test(f.mensaje));
  f.campos.forEach((c) => console.log('   ', c.etiqueta + ':', c.valor, '←', c.origen.join(',')));
  console.log('   ', f.mensaje);
});
ok('Permisos: precio mínimo y comisiones', () => {
  const a = ask('¿Cuál es el precio mínimo de Mirador 12?');
  assert.equal(a.intencion, 'permiso'); assert.match(a.texto, /Paola Reyes/); assert.ok(!/2,850,000/.test(JSON.stringify(a)));
  const b = ask('¿Cuál es el precio mínimo de Mirador 12?', paola);
  assert.match(b.texto, /2,850,000/);
  const c = ask('¿Cuánto gana de comisión Camila?');
  assert.match(c.texto, /no las ves/); assert.ok(!/412,000/.test(JSON.stringify(c)));
  const d = ask('comisiones del equipo', hector);
  assert.match(JSON.stringify(d), /412,000/);
});
ok('¿Con quién hablo? y documentos', () => {
  assert.match(ask('¿Con quién hablo sobre escrituras?').texto, /Tomás Medina/);
  assert.match(ask('¿A quién le pregunto por Infonavit?').texto, /Camila Ortiz/);
  assert.equal(ask('¿Cómo es el proceso de apartado?').intencion, 'documento');
  assert.equal(ask('¿Sigue disponible Paseo del Roble 48?').intencion, 'propiedad');
});
ok('Leads: los propios completos, los ajenos en resumen', () => {
  assert.deepEqual(leadsPara(maria, vivo).map((x) => x.lead.id), ['L-201']);
  const tras = leadsPara(maria, { modo: 'misiones', misiones: { 1: true, 2: true, 3: true } });
  assert.equal(tras.filter((x) => x.vista === 'completo').length, 3);
  assert.ok(tras.some((x) => x.vista === 'resumen'));
  assert.equal(leadsPara(maria, { modo: 'profesional', misiones: {} }).filter((x) => x.vista === 'completo').length, 3);
});
ok('Gerencia: diario y semanal por asesor, broker y empresa', () => {
  assert.equal(ask('Resumen de hoy').intencion, 'permiso');
  const g = gerencia(hector, vivo);
  assert.equal(g.filas.length, 8); assert.equal(g.brokers.length, 2);
  const gp = gerencia(paola, { ...vivo, atendidos: 1, fichaAprobada: true, misiones: { 1: true, 2: true, 3: true } });
  assert.equal(gp.filas.length, 4);
  const m = gp.filas.find((f) => f.persona.id === 'maria');
  assert.equal(m.hoy.fichas, 1); assert.equal(m.misiones, 3);
  assert.equal(ask('Resumen de hoy de la empresa', hector).intencion, 'gerencia');
  console.log('   ', ask('¿Quién necesita apoyo esta semana?', hector).texto);
});
ok('Memoria y honestidad', () => {
  const k = kpisMemoria();
  assert.equal(k.ganados + k.perdidos, 27);
  assert.equal(ask('Recuerda que prefiero llamar antes de las 10').efectos[0].tipo, 'nota');
  assert.equal(ask('¿Cuál es la capital de Francia?').intencion, 'sin-datos');
  assert.equal(casosParecidos({ tipo: 'terreno', zona: 'Centro', credito: 'Infonavit' }).ampliado, true);
});
console.log(`\n${n} pruebas pasaron.`);
