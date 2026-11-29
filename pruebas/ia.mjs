// Pruebas de la capa de IA de Brisa. Uso: node pruebas/ia.mjs            (sin red)
//                                         node pruebas/ia.mjs --vivo "tu pregunta" [maria|paola|hector]
import assert from 'node:assert/strict';
import { memoriaPara, leerRespuesta, cifrasVerificadas, responderConIA } from '../js/ia.js';
import { persona } from '../js/cerebro.js';

const maria = persona('maria'), paola = persona('paola'), hector = persona('hector');
const vivo = { modo: 'misiones', misiones: {}, notas: [] };
let n = 0; const ok = (nombre, fn) => { fn(); n++; console.log('✓', nombre); };

ok('La asesora no le entrega al modelo lo que su rol no ve', () => {
  const m = memoriaPara(maria, vivo);
  assert.ok(!/Precio mínimo que acepta el propietario/.test(m), 'sin precios mínimos');
  assert.ok(!/3,050,000|2,850,000|3,300,000/.test(m), 'sin los montos mínimos');
  assert.ok(!/412,000|298,000|455,000/.test(m), 'sin comisiones ajenas');
  assert.ok(!/ya firmamos la oferta/.test(m), 'sin el chat de otra asesora');
  assert.ok(!/Elena/.test(m), 'sin el nombre del cliente ajeno');
  assert.ok(!/Política de comisiones|Precios mínimos por propiedad/.test(m), 'sin los documentos de Dirección');
  assert.ok(/CONFLICTO ENTRE FUENTES/.test(m), 'el conflicto sí se avisa');
  assert.ok(/Sumando el crédito de mi esposo/.test(m), 'su propio chat sí');
});
ok('La broker ve su zona y los mínimos; el gerente, todo', () => {
  const p = memoriaPara(paola, vivo), h = memoriaPara(hector, vivo);
  assert.ok(/Precio mínimo que acepta el propietario: \$3,050,000/.test(p));
  assert.ok(/ya firmamos la oferta/.test(p), 'la broker lee los chats de su zona');
  assert.ok(/Camila Ortiz \|.*\$412,000/.test(p) && !/Valeria Ruiz \| hoy/.test(p), 'comisiones solo de su equipo');
  assert.ok(/Valeria Ruiz \| hoy/.test(h) && /contratos en el mes/.test(h));
});
ok('Se lee el JSON del modelo y se limpian las fuentes', () => {
  const r = leerRespuesta('Claro:\n{"texto":"Mirador 12 cuesta $2,980,000 según el correo del 20 nov.","usa_buscador":false,"propiedades":["mirador-12",7],"personas":[],"fuentes":[{"fuente":"correo","detalle":"Ajuste de precio","fecha":"20 nov"},{"fuente":"Twitter"}],"sugerencias":["¿Quién la captó?"],"sin_datos":false}');
  assert.equal(r.usaBuscador, false); assert.deepEqual(r.propiedades, ['mirador-12']);
  assert.deepEqual(r.fuentes, [{ fuente: 'Correo', detalle: 'Ajuste de precio', fecha: '20 nov' }]);
  assert.equal(leerRespuesta('no es json'), null); assert.equal(leerRespuesta('{"texto":""}'), null);
});
ok('Un precio que no está en las fuentes descarta la respuesta', () => {
  const leido = memoriaPara(maria, vivo);
  assert.ok(cifrasVerificadas('Mirador 12 está en $2,980,000 y Los Almendros 21 en $3,200,000.', leido));
  assert.ok(cifrasVerificadas('Con 3.5 millones le alcanza y le sobran $300,000.', leido));
  assert.ok(!cifrasVerificadas('Mirador 12 está en $2,750,000.', leido));
  assert.ok(!cifrasVerificadas('El mínimo es $2,850,000.', leido), 'el mínimo no está en lo que leyó la asesora');
  assert.ok(!cifrasVerificadas('Cuesta 4.1 millones.', leido));
});
console.log(`\n${n} pruebas pasaron.`);

const i = process.argv.indexOf('--vivo');
if (i > 0) {
  const pregunta = process.argv[i + 1] || '¿Cuál de las casas de Zona Norte le conviene más a una familia con dos hijos y por qué?';
  const u = persona(process.argv[i + 2] || 'maria');
  const t0 = Date.now();
  const r = await responderConIA(pregunta, { usuario: u, vivo, detalle: 'directo' });
  console.log(`\nPregunta de ${u.nombre}: ${pregunta}`);
  console.log(`Motor: ${r.motor}${r.modelo ? ' (' + r.modelo + ')' : ''}${r.motivoMotor ? ' · ' + r.motivoMotor : ''} · ${((Date.now() - t0) / 1000).toFixed(1)} s · intención: ${r.intencion}`);
  console.log(r.texto);
  console.log('Bloques:', r.bloques.map((b) => b.tipo + (b.items ? `(${b.items.length})` : '')).join(', ') || 'ninguno');
  console.log('Sugerencias:', r.sugerencias);
}
