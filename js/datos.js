// Datos ficticios de la demostración. Cada bloque representa una fuente conectada a la memoria
// (CRM, WhatsApp, correo y Drive). En el producto real llegan por el MCP de cada fuente;
// aquí viven en este archivo para que el prototipo funcione sin servidor.

export const EMPRESA = { nombre: 'Alero Properties', corto: 'Alero', memoria: 'Mycelium' };
export const HOY = { iso: '2026-11-30', corto: '30 nov', largo: 'Lunes 30 de noviembre', semana: 'Semana del 30 nov al 6 dic', semanaPasada: 'Semana del 23 al 29 nov' };
export const METAS_EMPRESA = { diasAContrato: 38, diasAVisita: 5, primerContactoMin: 60 };

export const ZONAS = [
  { id: 'Zona Norte', broker: 'paola', d: 'Fraccionamientos nuevos y familias jóvenes.' },
  { id: 'Centro', broker: 'diego', d: 'Casas de colonia y estilo colonial.' },
  { id: 'Zona Sur', broker: 'diego', d: 'Terrenos y residencial más amplio.' },
];

// ---------- Personas (CRM · directorio) ----------
// rol: gerente | broker | asesor | apoyo. `temas` son las palabras con las que Brisa decide a quién mandar una duda.
export const PERSONAS = [
  { id: 'hector', nombre: 'Héctor Ibarra', puesto: 'Gerente de ventas', rol: 'gerente', zonas: ['Zona Norte', 'Centro', 'Zona Sur'], desde: '2019', canal: 'Canal de gerencia',
    temas: ['precio minimo', 'comision', 'comisiones', 'metas', 'descuento', 'excepcion', 'autorizacion'], ayuda: 'Autoriza descuentos, ve comisiones y precios mínimos de toda la empresa.' },
  { id: 'paola', nombre: 'Paola Reyes', puesto: 'Broker · Zona Norte', rol: 'broker', zonas: ['Zona Norte'], desde: '2021', canal: 'WhatsApp interno',
    temas: ['zona norte', 'precio minimo', 'apartado', 'oferta', 'negociacion', 'asignacion', 'lead', 'propietario'], ayuda: 'Asigna leads de Zona Norte, registra apartados y conoce el precio mínimo de cada propietario.' },
  { id: 'diego', nombre: 'Diego Mora', puesto: 'Broker · Centro y Zona Sur', rol: 'broker', zonas: ['Centro', 'Zona Sur'], desde: '2022', canal: 'WhatsApp interno',
    temas: ['centro', 'zona sur', 'precio minimo', 'apartado', 'oferta', 'negociacion', 'terreno', 'uso de suelo', 'propietario'], ayuda: 'Asigna leads del Centro y Zona Sur y conoce a los propietarios de terrenos.' },
  { id: 'maria', nombre: 'Maria Torres', puesto: 'Asesora · Zona Norte', rol: 'asesor', zonas: ['Zona Norte'], broker: 'paola', desde: 'hoy', nueva: true, temas: [], ayuda: '' },
  { id: 'camila', nombre: 'Camila Ortiz', puesto: 'Asesora · Zona Norte', rol: 'asesor', zonas: ['Zona Norte'], broker: 'paola', desde: '2023', canal: 'WhatsApp interno',
    temas: ['infonavit', 'precalificacion', 'familia', 'credito conyugal', 'escuelas'], ayuda: 'Es quien más casas familiares con Infonavit ha cerrado en Zona Norte.' },
  { id: 'renata', nombre: 'Renata Aguilar', puesto: 'Asesora · Zona Norte', rol: 'asesor', zonas: ['Zona Norte'], broker: 'paola', desde: '2024', canal: 'WhatsApp interno',
    temas: ['fovissste', 'bancario', 'primera vivienda', 'visita'], ayuda: 'Lleva bien los créditos Fovissste y bancarios de primera vivienda.' },
  { id: 'javier', nombre: 'Javier Núñez', puesto: 'Asesor · Zona Norte', rol: 'asesor', zonas: ['Zona Norte'], broker: 'paola', desde: 'jul 2026', canal: 'WhatsApp interno',
    temas: ['terreno zona norte', 'contado'], ayuda: 'Entró hace cuatro meses; atiende terrenos y compras de contado.' },
  { id: 'andres', nombre: 'Andrés Cruz', puesto: 'Asesor · Centro', rol: 'asesor', zonas: ['Centro'], broker: 'diego', desde: '2025', canal: 'WhatsApp interno', temas: ['casa de colonia', 'centro historico'], ayuda: 'Conoce las casas de colonia del Centro.' },
  { id: 'emilio', nombre: 'Emilio Castro', puesto: 'Asesor · Centro', rol: 'asesor', zonas: ['Centro'], broker: 'diego', desde: '2024', canal: 'WhatsApp interno', temas: ['inversionista', 'renta'], ayuda: 'Atiende inversionistas y propiedades para renta.' },
  { id: 'valeria', nombre: 'Valeria Ruiz', puesto: 'Asesora · Zona Sur', rol: 'asesor', zonas: ['Zona Sur'], broker: 'diego', desde: '2022', canal: 'WhatsApp interno', temas: ['residencial', 'zona sur'], ayuda: 'Cierra residencial amplio en Zona Sur.' },
  { id: 'lucia', nombre: 'Lucía Navarro', puesto: 'Asesora · Zona Sur', rol: 'asesor', zonas: ['Zona Sur'], broker: 'diego', desde: '2025', canal: 'WhatsApp interno', temas: ['terreno', 'lote'], ayuda: 'Atiende terrenos de Zona Sur.' },
  { id: 'tomas', nombre: 'Tomás Medina', puesto: 'Legal · contratos y escrituras', rol: 'apoyo', zonas: [], desde: '2020', canal: 'Correo legal',
    temas: ['escritura', 'contrato', 'legal', 'notario', 'notaria', 'gravamen', 'uso de suelo', 'predial', 'tramite'], ayuda: 'Revisa contratos y el estatus de escrituras.' },
  { id: 'anapaula', nombre: 'Ana Paula Rojas', puesto: 'Marketing · fichas y fotos', rol: 'apoyo', zonas: [], desde: '2023', canal: 'Correo de marketing',
    temas: ['foto', 'fotos', 'ficha', 'video', 'publicacion', 'portal', 'anuncio', 'marketing', 'campana'], ayuda: 'Hace las fichas, las fotos y las publicaciones en portales.' },
];

// Seguimiento por asesor (CRM). Los datos de Maria se calculan en vivo desde lo que hace en la demo.
// semanaPasada y estaSemana: [leads atendidos, fichas aprobadas, visitas, contratos]
export const SEGUIMIENTO = {
  metaSemanal: { leads: 12, fichas: 8, visitas: 4 },
  asesores: {
    maria:   { hoy: [0, 0], pasada: [0, 0, 0, 0], semana: [0, 0, 0], dVisita: null, dContrato: null, misiones: 0, cierres: 0, comision: 0 },
    camila:  { hoy: [5, 3], pasada: [14, 9, 5, 1], semana: [5, 3, 1], dVisita: 3.6, dContrato: 33, misiones: 3, cierres: 7, comision: 412000 },
    renata:  { hoy: [4, 3], pasada: [12, 8, 4, 0], semana: [4, 3, 1], dVisita: 4.4, dContrato: 39, misiones: 3, cierres: 5, comision: 298000 },
    javier:  { hoy: [2, 1], pasada: [8, 4, 2, 0], semana: [2, 1, 0], dVisita: 6.8, dContrato: 47, misiones: 3, cierres: 1, comision: 61000 },
    andres:  { hoy: [3, 2], pasada: [10, 6, 3, 0], semana: [3, 2, 0], dVisita: 5.5, dContrato: 42, misiones: 3, cierres: 3, comision: 164000 },
    emilio:  { hoy: [4, 2], pasada: [11, 7, 4, 1], semana: [4, 2, 1], dVisita: 4.9, dContrato: 40, misiones: 3, cierres: 4, comision: 231000 },
    valeria: { hoy: [4, 4], pasada: [13, 9, 4, 1], semana: [4, 4, 1], dVisita: 4.1, dContrato: 36, misiones: 3, cierres: 6, comision: 455000 },
    lucia:   { hoy: [2, 1], pasada: [9, 5, 2, 0], semana: [2, 1, 0], dVisita: 6.1, dContrato: 44, misiones: 3, cierres: 2, comision: 97000 },
  },
  empresa: { contratosMes: 9, metaContratosMes: 12, primerContactoPct: 78, metaPrimerContactoPct: 90 },
};

// ---------- Inventario (CRM + Drive) ----------
const casa = (n) => ['f', 'a', 'i', 'sa', 'co', 're', 'ba', 'te', 'am'].map((k) => `assets/fotos/c${n}_${k}.svg`);
const terr = (n) => ['a', 'pl', 'p', 'ac', 'at'].map((k) => `assets/fotos/t${n}_${k}.svg`);
const foto = (p, n) => Array.from({ length: n }, (_, i) => `assets/fotos/${p}_${i + 1}.jpg`);
const TODOS = ['Infonavit', 'Fovissste', 'Bancario', 'Contado'];

// estatus/precio vienen del CRM; ficha y planos, de Drive. `minimo` y `comisionPct` son datos restringidos.
export const PROPIEDADES = [
  { id: 'almendros-21', nombre: 'Los Almendros 21', tipo: 'casa', zona: 'Zona Norte', colonia: 'Fracc. Los Almendros', precio: 3200000, rec: 3, banos: 2, m2: 145, terreno: 160, cochera: 2,
    estatus: 'Disponible', captador: 'camila', creditos: TODOS, cercaEscuelas: true, jardin: true, minimo: 3050000, comisionPct: 3, propietario: 'Sra. Lourdes Paz',
    datos: { precio: ['CRM', '24 nov'], estatus: ['CRM', '28 nov'], ficha: ['Drive', '24 nov'] }, fotos: foto('p1', 8), real: true,
    desc: 'Casa de dos niveles en privada con vigilancia. Sala y comedor de doble altura con ventanales al jardín, cocina integral y recámara principal con vestidor.',
    extras: ['Privada con vigilancia', 'Jardín trasero', 'Cocina integral', 'A 6 minutos de dos primarias'] },
  { id: 'mirador-12', nombre: 'Mirador 12', tipo: 'casa', zona: 'Zona Norte', colonia: 'Fracc. El Mirador', precio: 2980000, rec: 3, banos: 2, m2: 130, terreno: 140, cochera: 1,
    estatus: 'Disponible', captador: 'renata', creditos: TODOS, cercaEscuelas: true, jardin: true, minimo: 2850000, comisionPct: 3, propietario: 'Sr. Raúl Esquivel',
    datos: { precio: ['Correo', '20 nov'], estatus: ['CRM', '27 nov'], ficha: ['Drive', '20 nov'] }, fotos: foto('p2', 8), real: true,
    desc: 'Casa de un nivel y medio con vista al cerro. Patio con asador, cocina abierta y tres recámaras en planta alta.',
    extras: ['Vista al cerro', 'Patio con asador', 'Cocina abierta', 'A 9 minutos de primaria y secundaria'] },
  { id: 'roble-48', nombre: 'Paseo del Roble 48', tipo: 'casa', zona: 'Zona Norte', colonia: 'Fracc. Paseo del Roble', precio: 3450000, rec: 3, banos: 3, m2: 160, terreno: 180, cochera: 2,
    estatus: 'Disponible', captador: 'javier', creditos: TODOS, cercaEscuelas: false, jardin: true, minimo: 3300000, comisionPct: 3, propietario: 'Sr. Octavio Lira',
    datos: { precio: ['CRM', '24 nov'], estatus: ['CRM', '24 nov'], ficha: ['Drive', '22 nov'] }, fotos: foto('p3', 4), real: true,
    desc: 'Casa con sala de doble altura, chimenea y tres recámaras con baño propio. Terraza techada hacia el jardín.',
    extras: ['Tres baños completos', 'Chimenea', 'Terraza techada', 'Cuarto de servicio'] },
  { id: 'cantiles', nombre: 'Residencial Los Cantiles 7', tipo: 'casa', zona: 'Zona Norte', colonia: 'Residencial Los Cantiles', precio: 4850000, rec: 4, banos: 3, m2: 210, terreno: 220, cochera: 2,
    estatus: 'Apartada', captador: 'camila', creditos: ['Bancario', 'Contado'], minimo: 4700000, comisionPct: 3, propietario: 'Familia Arce',
    datos: { precio: ['CRM', '23 nov'], estatus: ['CRM', '26 nov'], ficha: ['Drive', '19 nov'] }, fotos: casa(5),
    desc: 'Residencia de cuatro recámaras con estudio y jardín con pérgola en coto cerrado.', extras: ['Coto cerrado', 'Estudio', 'Pérgola'] },
  { id: 'cumbres-sol', nombre: 'Villa Cumbres del Sol', tipo: 'casa', zona: 'Zona Norte', colonia: 'Cumbres del Sol', precio: 5400000, rec: 4, banos: 4, m2: 260, terreno: 420, cochera: 3,
    estatus: 'Disponible', captador: 'javier', creditos: ['Bancario', 'Contado'], minimo: 5150000, comisionPct: 3, propietario: 'Sr. Mauricio Téllez',
    datos: { precio: ['CRM', '22 nov'], estatus: ['CRM', '22 nov'], ficha: ['Drive', '22 nov'] }, fotos: casa(6),
    desc: 'Villa con alberca, cuatro recámaras con baño y terreno de 420 m².', extras: ['Alberca', 'Terreno amplio', 'Tres autos'] },
  { id: 'bosque-7', nombre: 'Bosques de la Cañada 7', tipo: 'casa', zona: 'Zona Norte', colonia: 'Bosques de la Cañada', precio: 2450000, rec: 2, banos: 2, m2: 98, terreno: 110, cochera: 1,
    estatus: 'Disponible', captador: 'renata', creditos: TODOS, cercaEscuelas: true, minimo: 2350000, comisionPct: 3, propietario: 'Srita. Karla Monroy',
    datos: { precio: ['CRM', '25 nov'], estatus: ['CRM', '25 nov'], ficha: ['Drive', '18 nov'] }, fotos: casa(1),
    desc: 'Casa compacta de dos recámaras, ideal para primera vivienda.', extras: ['Primera vivienda', 'Parque en la privada'] },
  { id: 'plaza-33', nombre: 'Casa Plaza 33', tipo: 'casa', zona: 'Centro', colonia: 'Barrio de la Plaza', precio: 3100000, rec: 3, banos: 2, m2: 120, terreno: 150, cochera: 1,
    estatus: 'Disponible', captador: 'andres', creditos: TODOS, minimo: 2950000, comisionPct: 3, propietario: 'Sra. Elvira Campos',
    datos: { precio: ['CRM', '25 nov'], estatus: ['CRM', '25 nov'], ficha: ['Drive', '12 nov'] }, fotos: casa(4), aviso: 'La sesión de fotos se movió al 3 de diciembre; por ahora solo hay ilustración.',
    desc: 'Casa de colonia a dos cuadras de la plaza, con patio central.', extras: ['Patio central', 'Techos altos'] },
  { id: 'portal-angel', nombre: 'Portal del Ángel 5', tipo: 'casa', zona: 'Centro', colonia: 'Barrio del Ángel', precio: 2650000, rec: 2, banos: 1, m2: 95, terreno: 105, cochera: 0,
    estatus: 'Disponible', captador: 'emilio', creditos: ['Bancario', 'Contado'], minimo: 2500000, comisionPct: 3, propietario: 'Sr. Ignacio Robles',
    datos: { precio: ['CRM', '21 nov'], estatus: ['CRM', '21 nov'], ficha: ['Drive', '21 nov'] }, fotos: casa(8),
    desc: 'Casa remodelada de dos recámaras, buena para renta.', extras: ['Remodelada', 'Sin cochera'] },
  { id: 'casona-miguel', nombre: 'Casona San Miguel', tipo: 'casa', zona: 'Centro', colonia: 'San Miguel', precio: 4300000, rec: 4, banos: 3, m2: 220, terreno: 250, cochera: 2,
    estatus: 'Disponible', captador: 'emilio', creditos: ['Bancario', 'Contado'], minimo: 4100000, comisionPct: 3, propietario: 'Familia Urrutia',
    datos: { precio: ['CRM', '24 nov'], estatus: ['CRM', '24 nov'], ficha: ['Drive', '15 nov'] }, fotos: casa(9),
    desc: 'Casona de cuatro recámaras con corredor y huerto.', extras: ['Corredor', 'Huerto'] },
  { id: 'jardines-valle', nombre: 'Jardines del Valle 18', tipo: 'casa', zona: 'Zona Sur', colonia: 'Jardines del Valle', precio: 6900000, rec: 4, banos: 4, m2: 280, terreno: 300, cochera: 3,
    estatus: 'Disponible', captador: 'valeria', creditos: ['Bancario', 'Contado'], minimo: 6600000, comisionPct: 3, propietario: 'Sr. Fabián Olmos',
    datos: { precio: ['CRM', '26 nov'], estatus: ['CRM', '26 nov'], ficha: ['Drive', '20 nov'] }, fotos: casa(7),
    desc: 'Residencia con cuatro recámaras y jardín de 120 m².', extras: ['Jardín amplio', 'Tres autos'] },
  { id: 'quinta-mercedes', nombre: 'Quinta Las Mercedes', tipo: 'casa', zona: 'Zona Sur', colonia: 'Las Mercedes', precio: 3950000, rec: 3, banos: 3, m2: 190, terreno: 380, cochera: 3,
    estatus: 'Disponible', captador: 'lucia', creditos: TODOS, minimo: 3750000, comisionPct: 3, propietario: 'Sra. Mercedes Alanís',
    datos: { precio: ['Drive', '19 nov'], estatus: ['CRM', '19 nov'], ficha: ['Drive', '19 nov'] }, fotos: casa(10),
    desc: 'Quinta de tres recámaras con terreno de 380 m².', extras: ['Terreno amplio', 'Árboles frutales'] },
  { id: 'lote-cumbres-8', nombre: 'Lote Cumbres 8', tipo: 'terreno', zona: 'Zona Norte', colonia: 'Fracc. Cumbres', precio: 890000, rec: 0, m2: 300, frente: 12, fondo: 25, uso: 'Habitacional',
    servicios: 'Agua, luz, drenaje y pavimento', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'javier', creditos: ['Bancario', 'Contado'], minimo: 840000, comisionPct: 4, propietario: 'Desarrolladora Cumbres',
    datos: { precio: ['Drive', '22 nov'], estatus: ['CRM', '22 nov'], ficha: ['Drive', '22 nov'] }, fotos: terr(11),
    desc: 'Lote plano en fraccionamiento con todos los servicios.', extras: ['Terreno plano', 'Esquina con parque'] },
  { id: 'loma-dorada', nombre: 'Terreno Loma Dorada', tipo: 'terreno', zona: 'Zona Norte', colonia: 'Loma Dorada', precio: 4200000, rec: 0, m2: 1000, frente: 25, fondo: 40, uso: 'Mixto',
    servicios: 'Luz y agua en la calle', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'javier', creditos: ['Bancario', 'Contado'], minimo: 3950000, comisionPct: 4, propietario: 'Sr. Rogelio Sáenz',
    datos: { precio: ['Drive', '23 nov'], estatus: ['CRM', '23 nov'], ficha: ['Drive', '23 nov'] }, fotos: terr(14), desc: 'Terreno de uso mixto sobre avenida.', extras: ['Sobre avenida'] },
  { id: 'valle-verde', nombre: 'Terreno Valle Verde', tipo: 'terreno', zona: 'Zona Norte', colonia: 'Valle Verde', precio: 3100000, rec: 0, m2: 800, frente: 20, fondo: 40, uso: 'Habitacional campestre',
    servicios: 'Agua, luz y drenaje', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'camila', creditos: ['Bancario', 'Contado'], minimo: 2900000, comisionPct: 4, propietario: 'Familia Zárate',
    datos: { precio: ['CRM', '22 nov'], estatus: ['CRM', '22 nov'], ficha: ['Drive', '16 nov'] }, fotos: terr(15), desc: 'Terreno campestre con arbolado.', extras: ['Arbolado'] },
  { id: 'huerta-alta', nombre: 'Lote Huerta Alta', tipo: 'terreno', zona: 'Centro', colonia: 'Huerta Alta', precio: 1900000, rec: 0, m2: 500, frente: 16, fondo: 31, uso: 'Habitacional',
    servicios: 'Agua y luz', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'andres', creditos: ['Bancario', 'Contado'], minimo: 1780000, comisionPct: 4, propietario: 'Sr. Benito Cuevas',
    datos: { precio: ['CRM', '21 nov'], estatus: ['CRM', '21 nov'], ficha: ['Drive', '21 nov'] }, fotos: terr(17), desc: 'Lote a diez minutos de la plaza.', extras: ['Cerca del Centro'] },
  { id: 'los-pinos', nombre: 'Lote Los Pinos', tipo: 'terreno', zona: 'Zona Sur', colonia: 'Los Pinos', precio: 1350000, rec: 0, m2: 450, frente: 15, fondo: 30, uso: 'Habitacional',
    servicios: 'Agua, luz y drenaje', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'lucia', creditos: ['Bancario', 'Contado'], minimo: 1270000, comisionPct: 4, propietario: 'Sra. Pilar Ochoa',
    datos: { precio: ['CRM', '25 nov'], estatus: ['CRM', '25 nov'], ficha: ['Drive', '20 nov'] }, fotos: terr(12), desc: 'Lote habitacional con servicios.', extras: ['Calle pavimentada'] },
  { id: 'las-palmas', nombre: 'Lote Las Palmas', tipo: 'terreno', zona: 'Zona Sur', colonia: 'Las Palmas', precio: 1480000, rec: 0, m2: 600, frente: 20, fondo: 30, uso: 'Habitacional',
    servicios: 'Agua y luz; drenaje en proyecto', escritura: 'Escritura en trámite', estatus: 'Disponible', captador: 'lucia', creditos: ['Contado'], minimo: 1380000, comisionPct: 4, propietario: 'Sr. Anselmo Rivas',
    datos: { precio: ['CRM', '24 nov'], estatus: ['CRM', '24 nov'], ficha: ['Drive', '24 nov'] }, fotos: terr(13),
    aviso: 'La escritura sigue en trámite con el notario. Puedes mostrarlo, pero no prometas fecha de escrituración.', desc: 'Lote amplio; el drenaje está en proyecto.', extras: ['600 m²'] },
  { id: 'sabana-grande', nombre: 'Terreno Sabana Grande', tipo: 'terreno', zona: 'Zona Sur', colonia: 'Sabana Grande', precio: 2900000, rec: 0, m2: 1200, frente: 30, fondo: 40, uso: 'Residencial campestre',
    servicios: 'Agua y luz', escritura: 'Escritura individual', estatus: 'Disponible', captador: 'valeria', creditos: ['Bancario', 'Contado'], minimo: 2700000, comisionPct: 4, propietario: 'Familia Bustos',
    datos: { precio: ['Drive', '20 nov'], estatus: ['CRM', '20 nov'], ficha: ['Drive', '20 nov'] }, fotos: terr(16), desc: 'Terreno campestre de 1,200 m².', extras: ['1,200 m²'] },
];

// ---------- Leads (CRM) ----------
// `tras`: en modo misiones, el lead aparece cuando la asesora completa esa misión.
export const LEADS = [
  { id: 'L-201', nombre: 'Andrea Duarte', tel: '555 010 0148', canal: 'WhatsApp', tipo: 'casa', zona: 'Zona Norte', rec: 3, presupuesto: 3500000, credito: 'Infonavit', perfil: 'Familia', etapa: 'Nuevo', asesor: 'maria',
    creado: '30 nov · 9:10', respondido: false, primero: true, nota: 'Preguntó por casas de 3 recámaras en Zona Norte con crédito Infonavit.' },
  { id: 'L-202', nombre: 'Jorge Palacios', tel: '555 010 0133', canal: 'Portal inmobiliario', tipo: 'casa', zona: 'Zona Norte', rec: 3, presupuesto: 3100000, credito: 'Contado', perfil: 'Inversionista', etapa: 'Nuevo', asesor: 'maria',
    creado: '30 nov · 9:30', respondido: false, tras: 3, nota: 'Compra de contado; quiere ver dos casas el sábado.' },
  { id: 'L-203', nombre: 'Sofía Mendoza', tel: '555 010 0160', canal: 'Sitio web', tipo: 'terreno', zona: 'Zona Norte', rec: 0, presupuesto: 950000, credito: 'Contado', perfil: 'Primera vivienda', etapa: 'Nuevo', asesor: 'maria',
    creado: '30 nov · 10:05', respondido: false, tras: 3, nota: 'Preguntó por el Lote Cumbres 8; quiere construir en 2027.' },
  { id: 'L-190', nombre: 'Elena Vargas', canal: 'WhatsApp', tipo: 'casa', zona: 'Zona Norte', rec: 3, presupuesto: 3400000, credito: 'Infonavit', perfil: 'Familia', etapa: 'Oferta', asesor: 'camila', creado: '11 nov', respondido: true, interes: 'roble-48', nota: 'Hizo una oferta por Paseo del Roble 48 el 27 nov.' },
  { id: 'L-185', nombre: 'Roberto Salinas', canal: 'Referido', tipo: 'casa', zona: 'Zona Norte', rec: 4, presupuesto: 4900000, credito: 'Bancario', perfil: 'Familia', etapa: 'Apartado', asesor: 'camila', creado: '2 nov', respondido: true, interes: 'cantiles', nota: 'Apartó Residencial Los Cantiles 7; firma esta semana.' },
  { id: 'L-192', nombre: 'Marco Gil', canal: 'Sitio web', tipo: 'casa', zona: 'Zona Norte', rec: 3, presupuesto: 3000000, credito: 'Fovissste', perfil: 'Primera vivienda', etapa: 'Visita realizada', asesor: 'renata', creado: '19 nov', respondido: true, nota: 'Visitó dos casas; espera aprobación de crédito.' },
  { id: 'L-195', nombre: 'Daniela Cruz', canal: 'Portal inmobiliario', tipo: 'casa', zona: 'Zona Norte', rec: 4, presupuesto: 5500000, credito: 'Bancario', perfil: 'Familia', etapa: 'Contactado', asesor: 'renata', creado: '24 nov', respondido: true, nota: 'Interesada en Villa Cumbres del Sol.' },
  { id: 'L-188', nombre: 'Laura Peña', canal: 'Referido', tipo: 'casa', zona: 'Zona Norte', rec: 4, presupuesto: 5300000, credito: 'Contado', perfil: 'Familia', etapa: 'Visita realizada', asesor: 'javier', creado: '18 nov', respondido: true, nota: 'Pide segunda visita a Villa Cumbres del Sol.' },
  { id: 'L-197', nombre: 'Iván Torres', canal: 'Sitio web', tipo: 'terreno', zona: 'Zona Norte', rec: 0, presupuesto: 900000, credito: 'Contado', perfil: 'Inversionista', etapa: 'Nuevo', asesor: 'javier', creado: '28 nov · 19:45', respondido: false, nota: 'Dejó sus datos en el sitio; sin respuesta.' },
  { id: 'L-199', nombre: 'Claudia Reyes', canal: 'Sitio web', tipo: 'casa', zona: 'Zona Norte', rec: 3, presupuesto: 3000000, credito: 'Infonavit', perfil: 'Familia', etapa: 'Nuevo', asesor: null, creado: '30 nov · 7:50', respondido: false, nota: 'Pidió visita a Los Almendros 21; todavía no tiene asesor.' },
  { id: 'L-191', nombre: 'Patricia León', canal: 'WhatsApp', tipo: 'casa', zona: 'Centro', rec: 3, presupuesto: 3100000, credito: 'Contado', perfil: 'Familia', etapa: 'Visita agendada', asesor: 'andres', creado: '23 nov', respondido: true, nota: 'Visita a Casa Plaza 33 el miércoles.' },
  { id: 'L-198', nombre: 'Pablo Rivas', canal: 'WhatsApp', tipo: 'casa', zona: 'Centro', rec: 3, presupuesto: 3000000, credito: 'Infonavit', perfil: 'Primera vivienda', etapa: 'Nuevo', asesor: 'andres', creado: '29 nov · 20:30', respondido: false, nota: 'Escribió por la noche; sin respuesta.' },
  { id: 'L-193', nombre: 'Ernesto Vela', canal: 'Referido', tipo: 'casa', zona: 'Centro', rec: 2, presupuesto: 2700000, credito: 'Bancario', perfil: 'Inversionista', etapa: 'Visita agendada', asesor: 'emilio', creado: '25 nov', respondido: true, nota: 'Busca casa para rentar.' },
  { id: 'L-180', nombre: 'Gabriel Soto', canal: 'Referido', tipo: 'casa', zona: 'Zona Sur', rec: 4, presupuesto: 6800000, credito: 'Bancario', perfil: 'Familia', etapa: 'Contrato', asesor: 'valeria', creado: '30 oct', respondido: true, nota: 'Contrato en revisión legal.' },
  { id: 'L-194', nombre: 'Mónica Luna', canal: 'WhatsApp', tipo: 'casa', zona: 'Zona Sur', rec: 3, presupuesto: 4000000, credito: 'Contado', perfil: 'Familia', etapa: 'Contactado', asesor: 'valeria', creado: '26 nov', respondido: true, nota: 'Pide planos de Quinta Las Mercedes.' },
  { id: 'L-196', nombre: 'Hugo Ramos', canal: 'WhatsApp', tipo: 'terreno', zona: 'Zona Sur', rec: 0, presupuesto: 1400000, credito: 'Bancario', perfil: 'Primera vivienda', etapa: 'Nuevo', asesor: 'lucia', creado: '29 nov · 8:15', respondido: false, nota: 'Preguntó si sigue disponible el Lote Los Pinos; sin respuesta.' },
];

// ---------- WhatsApp ----------
// La conversación de Andrea con Maria es la base de la misión 3. `de`: lead | asesor.
export const CHATS = {
  'L-201': { lead: 'L-201', asesor: 'maria', mensajes: [
    { id: 'm1', de: 'lead', hora: '9:10', texto: 'Hola, buenos días. Vi sus casas en Zona Norte. ¿Tienen de 3 recámaras hasta 3.5 millones? Sería con crédito Infonavit.' },
    { id: 'm2', de: 'asesor', hora: '9:34', texto: 'Hola, Andrea. Soy Maria, de Alero Properties. Sí tenemos: Los Almendros 21 en $3,200,000 y Mirador 12 en $2,980,000, las dos de 3 recámaras. ¿Ya cuentas con tu precalificación de Infonavit?' },
    { id: 'm3', de: 'lead', hora: '9:36', texto: 'Sí, ya la tengo. Sumando el crédito de mi esposo y nuestros ahorros llegamos a 3.5 millones como máximo.' },
    { id: 'm4', de: 'asesor', hora: '9:38', texto: 'Perfecto. ¿Qué es lo más importante para ustedes en la casa?' },
    { id: 'm5', de: 'lead', hora: '9:40', texto: 'Que esté cerca de escuelas, tenemos dos hijos de 6 y 9 años. Y que tenga patio o jardín.' },
    { id: 'm6', de: 'lead', hora: '9:41', texto: 'Nos urge un poco: queremos cambiarnos antes de que termine enero. ¿Podríamos verlas este fin de semana?' },
    { id: 'm7', de: 'asesor', hora: '9:42', texto: 'Claro que sí. Te confirmo horarios en un momento.' },
  ] },
  'L-190': { lead: 'L-190', asesor: 'camila', mensajes: [
    { id: 'e1', de: 'lead', fecha: '27 nov', hora: '17:20', texto: 'Camila, ya firmamos la oferta por Paseo del Roble 48. ¿Cuándo nos confirma el propietario?' },
    { id: 'e2', de: 'asesor', fecha: '27 nov', hora: '17:31', texto: 'La recibió hoy mismo, Elena. Tiene hasta el martes para responder; te aviso en cuanto conteste.' },
  ] },
  'L-197': { lead: 'L-197', asesor: 'javier', mensajes: [{ id: 'i1', de: 'lead', fecha: '28 nov', hora: '19:45', texto: 'Quiero información del Lote Cumbres 8.' }] },
  'L-198': { lead: 'L-198', asesor: 'andres', mensajes: [{ id: 'p1', de: 'lead', fecha: '29 nov', hora: '20:30', texto: 'Buenas noches, ¿aún tienen casas en el Centro con Infonavit?' }] },
  'L-196': { lead: 'L-196', asesor: 'lucia', mensajes: [{ id: 'h1', de: 'lead', fecha: '29 nov', hora: '8:15', texto: 'Hola, ¿sigue disponible el lote de Los Pinos?' }] },
};

// ---------- Correo ----------
export const CORREOS = [
  { id: 'C-31', fecha: '30 nov', de: 'Héctor Ibarra', asunto: 'Metas de la semana 49', resumen: 'Meta por asesor: 12 leads atendidos, 8 fichas aprobadas y 4 visitas. Prioridad: responder a todo lead en menos de una hora.', ve: 'todos' },
  { id: 'C-30', fecha: '30 nov', de: 'Sitio web', asunto: 'Solicitud de visita: Los Almendros 21', resumen: 'Claudia Reyes pidió visitar Los Almendros 21. Todavía no tiene asesor asignado.', ve: 'todos', prop: 'almendros-21' },
  { id: 'C-28', fecha: '27 nov', de: 'Octavio Lira (propietario)', asunto: 'Oferta recibida por Paseo del Roble 48', resumen: 'El propietario confirma que recibió una oferta formal y que responderá a más tardar el martes 1 de diciembre.', ve: 'todos', prop: 'roble-48' },
  { id: 'C-27', fecha: '27 nov', de: 'Ana Paula Rojas', asunto: 'Sesión de fotos Casa Plaza 33', resumen: 'La sesión se reprogramó al 3 de diciembre. Mientras tanto la ficha lleva ilustración.', ve: 'todos', prop: 'plaza-33' },
  { id: 'C-25', fecha: '26 nov', de: 'Tomás Medina', asunto: 'Contrato de Gabriel Soto en revisión', resumen: 'El contrato de Jardines del Valle 18 está en revisión legal; faltan dos anexos del banco.', ve: 'todos', prop: 'jardines-valle' },
  { id: 'C-22', fecha: '24 nov', de: 'Tomás Medina', asunto: 'Escritura del Lote Las Palmas', resumen: 'La escritura sigue en trámite con el notario. Fecha estimada: febrero de 2027. No comprometer fecha con clientes.', ve: 'todos', prop: 'las-palmas' },
  { id: 'C-19', fecha: '20 nov', de: 'Raúl Esquivel (propietario)', asunto: 'Ajuste de precio de Mirador 12', resumen: 'El propietario acepta publicar Mirador 12 en $2,980,000 (antes $3,100,000).', ve: 'todos', prop: 'mirador-12' },
  { id: 'C-15', fecha: '15 nov', de: 'Ana Paula Rojas', asunto: 'Guía de créditos 2026 actualizada', resumen: 'Se subió a Drive la guía con los pasos para validar Infonavit, Fovissste y crédito bancario.', ve: 'todos' },
];

// ---------- Drive ----------
// `ve`: todos | mando (solo broker y gerente).
export const DOCS = [
  { id: 'D-01', nombre: 'Proceso de venta Alero.pdf', carpeta: 'Procesos', fecha: '3 nov', ve: 'todos', temas: ['proceso', 'apartado', 'contrato', 'etapas', 'visita', 'primer contacto'],
    resumen: 'Lead, primer contacto en menos de una hora, visita en 5 días, apartado y contrato en 38 días. El apartado es de $20,000 con vigencia de 7 días y lo registra el broker.' },
  { id: 'D-02', nombre: 'Guía de créditos 2026.pdf', carpeta: 'Procesos', fecha: '15 nov', ve: 'todos', temas: ['infonavit', 'fovissste', 'bancario', 'credito', 'precalificacion', 'contado', 'hipoteca'],
    resumen: 'Antes de la primera visita se valida: tipo de crédito, precalificación vigente con su monto y si suma otro crédito o ahorros. Infonavit y Fovissste se confirman con la constancia; el bancario, con la preaprobación.' },
  { id: 'D-03', nombre: 'Política de comisiones 2026.pdf', carpeta: 'Dirección', fecha: '5 ene', ve: 'mando', temas: ['comision', 'comisiones', 'pago'], resumen: 'Porcentajes de comisión por tipo de operación y reparto entre asesor y broker.' },
  { id: 'D-04', nombre: 'Precios mínimos por propiedad.xlsx', carpeta: 'Dirección', fecha: '18 nov', ve: 'mando', temas: ['precio minimo', 'propietario', 'negociacion'], resumen: 'Precio mínimo que acepta cada propietario y su margen de negociación.' },
  { id: 'D-05', nombre: 'Ficha Los Almendros 21.pdf', carpeta: 'Inventario · Zona Norte', fecha: '24 nov', ve: 'todos', prop: 'almendros-21', temas: ['ficha'], resumen: 'Ficha con medidas, fotos y distancia a escuelas.' },
  { id: 'D-06', nombre: 'Ficha Mirador 12.pdf', carpeta: 'Inventario · Zona Norte', fecha: '20 nov', ve: 'todos', prop: 'mirador-12', temas: ['ficha'], resumen: 'Ficha con el precio ajustado y fotos nuevas.' },
  { id: 'D-07', nombre: 'Ficha Paseo del Roble 48.pdf', carpeta: 'Inventario · Zona Norte', fecha: '22 nov', ve: 'todos', prop: 'roble-48', temas: ['ficha'], resumen: 'Ficha con medidas y fotos.' },
  { id: 'D-08', nombre: 'Plano Lote Cumbres 8.pdf', carpeta: 'Inventario · Zona Norte', fecha: '22 nov', ve: 'todos', prop: 'lote-cumbres-8', temas: ['plano', 'medidas'], resumen: 'Plano con medidas: 12 m de frente por 25 m de fondo.' },
  { id: 'D-09', nombre: 'Reglamento Fracc. Cumbres.pdf', carpeta: 'Inventario · Zona Norte', fecha: '10 oct', ve: 'todos', prop: 'lote-cumbres-8', temas: ['reglamento', 'construccion'], resumen: 'Reglamento de construcción: dos niveles máximo y 3 m de restricción frontal.' },
  { id: 'D-10', nombre: 'Estatus de escrituras.xlsx', carpeta: 'Legal', fecha: '24 nov', ve: 'todos', temas: ['escritura', 'tramite', 'notario'], resumen: 'Lote Las Palmas: en trámite, estimado febrero de 2027. El resto del inventario tiene escritura individual.' },
  { id: 'D-11', nombre: 'Escuelas por fraccionamiento.pdf', carpeta: 'Inventario · Zona Norte', fecha: '2 sep', ve: 'todos', temas: ['escuela', 'escuelas', 'primaria', 'secundaria'], resumen: 'Los Almendros y El Mirador tienen primaria a menos de 10 minutos; Paseo del Roble queda a 20.' },
  { id: 'D-12', nombre: 'Guion de primera llamada.pdf', carpeta: 'Procesos', fecha: '8 oct', ve: 'todos', temas: ['guion', 'llamada', 'primer contacto', 'mensaje'], resumen: 'Preséntate, confirma qué busca, valida el crédito y propón dos horarios de visita.' },
];

// ---------- Historial de operaciones (CRM) ----------
// Con esto aprende la memoria: cierres ganados, operaciones caídas y días hasta el contrato.
// f: factores presentes en la operación. motivo: por qué se cayó.
export const FACTORES = {
  precal: 'Validaron la precalificación antes de la primera visita',
  dos: 'Mostraron máximo 2 casas por visita',
  seg24: 'Dieron seguimiento por WhatsApp en menos de 24 horas',
  escuelas: 'Mostraron opciones cerca de escuelas',
  primera: 'Agendaron la visita en la primera conversación',
  plano: 'Enviaron plano y medidas antes de la visita',
  suelo: 'Aclararon uso de suelo y escritura desde el primer mensaje',
  dentro: 'Presentaron opciones dentro del presupuesto',
};
export const MOTIVOS = {
  credito: 'El crédito no se aprobó a tiempo',
  conflicto: 'Se mostró una casa que ya tenía oferta',
  sinseg: 'No hubo seguimiento después de la visita',
  presupuesto: 'Las opciones se pasaron del presupuesto',
  escritura: 'La escritura estaba en trámite y no se explicaron los tiempos',
  competencia: 'Compró con otra inmobiliaria',
};
const op = (id, cliente, tipo, zona, credito, perfil, ok, dias, asesor, fecha, prop, f, motivo) => ({ id, cliente, tipo, zona, credito, perfil, ok, dias, asesor, fecha, prop, f, motivo });
export const OPERACIONES = [
  op('OP-2611', 'Familia Herrera', 'casa', 'Zona Norte', 'Infonavit', 'Familia', true, 34, 'camila', '12 oct 2026', 'Mirador 9', ['precal', 'dos', 'seg24', 'escuelas']),
  op('OP-2598', 'Familia Ochoa', 'casa', 'Zona Norte', 'Infonavit', 'Familia', true, 29, 'camila', '3 sep 2026', 'Los Almendros 14', ['precal', 'seg24', 'primera', 'dos']),
  op('OP-2574', 'Familia Lara', 'casa', 'Zona Norte', 'Infonavit', 'Familia', true, 41, 'renata', '20 jul 2026', 'Paseo del Roble 31', ['precal', 'dos', 'seg24', 'escuelas']),
  op('OP-2551', 'Familia Quintero', 'casa', 'Zona Norte', 'Infonavit', 'Familia', true, 36, 'paola', '2 jun 2026', 'Mirador 4', ['precal', 'dos', 'seg24']),
  op('OP-2533', 'Familia Bravo', 'casa', 'Zona Norte', 'Infonavit', 'Familia', true, 45, 'renata', '14 abr 2026', 'Los Almendros 8', ['seg24', 'escuelas']),
  op('OP-2605', 'Familia Rosales', 'casa', 'Zona Norte', 'Infonavit', 'Familia', false, null, 'javier', '25 sep 2026', 'Mirador 15', [], 'credito'),
  op('OP-2587', 'Familia Méndez', 'casa', 'Zona Norte', 'Infonavit', 'Familia', false, null, 'renata', '18 ago 2026', 'Bosques de la Cañada 3', ['dos'], 'credito'),
  op('OP-2562', 'Familia Cano', 'casa', 'Zona Norte', 'Infonavit', 'Familia', false, null, 'javier', '30 jun 2026', 'Los Almendros 2', [], 'credito'),
  op('OP-2540', 'Familia Ibáñez', 'casa', 'Zona Norte', 'Infonavit', 'Familia', false, null, 'camila', '9 may 2026', 'Paseo del Roble 12', ['precal'], 'conflicto'),
  op('OP-2608', 'Sr. Aldo Peña', 'casa', 'Zona Norte', 'Bancario', 'Familia', true, 31, 'camila', '1 oct 2026', 'Los Cantiles 3', ['dentro', 'seg24', 'dos']),
  op('OP-2579', 'Sra. Irene Sosa', 'casa', 'Zona Norte', 'Bancario', 'Primera vivienda', true, 38, 'renata', '4 ago 2026', 'Bosques de la Cañada 11', ['precal', 'dentro', 'seg24']),
  op('OP-2556', 'Sr. Noé Barrios', 'casa', 'Zona Norte', 'Bancario', 'Familia', false, null, 'javier', '11 jun 2026', 'Cumbres del Sol 4', [], 'presupuesto'),
  op('OP-2601', 'Sr. Saúl Tapia', 'casa', 'Zona Norte', 'Fovissste', 'Primera vivienda', true, 43, 'renata', '16 sep 2026', 'Mirador 20', ['precal', 'dentro', 'primera']),
  op('OP-2545', 'Sra. Nora Lugo', 'casa', 'Zona Norte', 'Fovissste', 'Familia', false, null, 'renata', '22 may 2026', 'Los Almendros 5', ['dos'], 'sinseg'),
  op('OP-2603', 'Sr. Iker Franco', 'terreno', 'Zona Norte', 'Contado', 'Inversionista', true, 22, 'javier', '21 sep 2026', 'Lote Cumbres 3', ['plano', 'suelo']),
  op('OP-2570', 'Sra. Alma Vidal', 'terreno', 'Zona Norte', 'Contado', 'Primera vivienda', false, null, 'javier', '13 jul 2026', 'Lote Cumbres 5', [], 'competencia'),
  op('OP-2609', 'Familia Serrano', 'casa', 'Centro', 'Fovissste', 'Familia', true, 40, 'andres', '6 oct 2026', 'Plaza 19', ['precal', 'dentro', 'seg24']),
  op('OP-2590', 'Sr. Hernán Cota', 'casa', 'Centro', 'Bancario', 'Inversionista', true, 35, 'emilio', '24 ago 2026', 'Portal del Ángel 2', ['dentro', 'primera']),
  op('OP-2566', 'Sra. Lilia Nava', 'casa', 'Centro', 'Infonavit', 'Primera vivienda', false, null, 'andres', '5 jul 2026', 'San Miguel 8', [], 'credito'),
  op('OP-2548', 'Sr. Efraín Polo', 'casa', 'Centro', 'Contado', 'Inversionista', true, 27, 'emilio', '28 may 2026', 'Portal del Ángel 9', ['dentro', 'seg24']),
  op('OP-2610', 'Familia Garza', 'casa', 'Zona Sur', 'Bancario', 'Familia', true, 37, 'valeria', '9 oct 2026', 'Jardines del Valle 6', ['dentro', 'dos', 'seg24']),
  op('OP-2584', 'Sr. Tadeo Ruiz', 'casa', 'Zona Sur', 'Contado', 'Familia', true, 30, 'valeria', '12 ago 2026', 'Las Mercedes 4', ['dos', 'seg24']),
  op('OP-2559', 'Sra. Paz Molina', 'casa', 'Zona Sur', 'Bancario', 'Familia', false, null, 'valeria', '18 jun 2026', 'Jardines del Valle 2', ['dos'], 'sinseg'),
  op('OP-2606', 'Sr. Joel Arias', 'terreno', 'Zona Sur', 'Bancario', 'Primera vivienda', true, 33, 'lucia', '27 sep 2026', 'Lote Los Pinos 4', ['plano', 'suelo', 'seg24']),
  op('OP-2577', 'Sra. Dalia Ponce', 'terreno', 'Zona Sur', 'Bancario', 'Inversionista', true, 48, 'lucia', '29 jul 2026', 'Sabana Grande 2', ['plano', 'suelo']),
  op('OP-2553', 'Sr. Rubén Ávila', 'terreno', 'Zona Sur', 'Contado', 'Inversionista', false, null, 'lucia', '4 jun 2026', 'Las Palmas 3', ['plano'], 'escritura'),
  op('OP-2537', 'Sr. Omar Solís', 'terreno', 'Zona Sur', 'Bancario', 'Primera vivienda', false, null, 'valeria', '20 abr 2026', 'Las Palmas 1', [], 'escritura'),
];

// ---------- Objeciones (aprendidas de chats y operaciones) ----------
export const OBJECIONES = [
  { id: 'credito', texto: '«Mi crédito todavía no está aprobado»', veces: 7, respuesta: 'Validar la precalificación antes de la primera visita.', fuente: 'WhatsApp y CRM' },
  { id: 'opciones', texto: '«Quiero ver más opciones antes de decidir»', veces: 6, respuesta: 'Mostrar máximo 2 casas por visita y cerrar con un siguiente paso.', fuente: 'WhatsApp' },
  { id: 'presupuesto', texto: '«Se sale de mi presupuesto»', veces: 5, respuesta: 'Presentar solo opciones dentro del monto confirmado.', fuente: 'WhatsApp y CRM' },
  { id: 'lejos', texto: '«Queda lejos de la escuela o del trabajo»', veces: 4, respuesta: 'Llevar la ficha de escuelas por fraccionamiento.', fuente: 'WhatsApp y Drive' },
  { id: 'escritura', texto: '«¿Por qué la escritura sigue en trámite?»', veces: 3, respuesta: 'Explicar tiempos con el estatus de Legal, sin prometer fecha.', fuente: 'Correo y Drive' },
];

// ---------- Fuentes conectadas ----------
export const FUENTES = [
  { id: 'crm', nombre: 'CRM de Alero', mcp: 'mcp · crm', estado: 'ok', sync: 'hace 2 min', aprende: 'Propiedades, leads, etapas, operaciones y quién atiende a quién.', limite: 'Comisiones ajenas y precios mínimos solo para broker y gerente.' },
  { id: 'wa', nombre: 'WhatsApp Business', mcp: 'mcp · whatsapp', estado: 'ok', sync: 'hace 1 min', aprende: 'Lo que pide cada cliente y lo que se le prometió.', limite: 'Lee completos los chats de tus leads; de los demás, solo el resumen. Nunca escribe sin tu aprobación.' },
  { id: 'correo', nombre: 'Correo corporativo', mcp: 'mcp · correo', estado: 'ok', sync: 'hace 12 min', aprende: 'Solicitudes del sitio, avisos de propietarios, Legal y Marketing.', limite: 'No abre correos personales ni los de dirección.' },
  { id: 'drive', nombre: 'Google Drive', mcp: 'mcp · drive', estado: 'aviso', sync: 'hace 1 h', aprende: 'Fichas, planos, guías de crédito y estatus de escrituras.', limite: 'Las carpetas de Dirección solo las ven broker y gerente.', nota: '1 ficha sin actualizar: Casa Plaza 33 (12 nov).' },
];

// ---------- Mapa de la información de ventas ----------
// La memoria no copia la información: guarda dónde vive cada cosa, quién puede verla y qué tan fresca está.
export const MAPA_INFO = [
  { que: 'Inventario, precios y estatus', donde: ['CRM'], ve: 'Todo el equipo de ventas', fresco: 'Al momento' },
  { que: 'Fichas, planos y fotos de cada propiedad', donde: ['Drive'], ve: 'Todo el equipo de ventas', fresco: '24 nov' },
  { que: 'Lo que pide cada cliente y lo que se le prometió', donde: ['WhatsApp'], ve: 'Su asesor completo; los demás, en resumen', fresco: 'Al momento' },
  { que: 'Solicitudes del sitio y avisos de propietarios', donde: ['Correo'], ve: 'Todo el equipo de ventas', fresco: 'Hace 12 min' },
  { que: 'Estatus de escrituras y contratos en revisión', donde: ['Drive', 'Correo'], ve: 'Todo el equipo; los contratos firmados, solo Legal', fresco: '26 nov' },
  { que: 'Cierres, operaciones caídas y sus motivos', donde: ['CRM', 'WhatsApp'], ve: 'Todo el equipo de ventas', fresco: 'Oct 2026' },
  { que: 'Precio mínimo que acepta cada propietario', donde: ['Drive'], ve: 'Solo broker y gerente', fresco: '18 nov', restringido: true },
  { que: 'Comisiones', donde: ['CRM'], ve: 'Cada quien las suyas; broker y gerente, las de su equipo', fresco: 'Al momento', restringido: true },
];

// ---------- Onboarding ----------
export const PERFILES = [
  { id: 'sin', titulo: 'Es mi primer trabajo en bienes raíces', corto: 'Sin experiencia inmobiliaria', detalle: 'paso a paso',
    d: 'Te explico cada paso y cada término la primera vez que aparece.',
    agenda: ['Recorrido con Brisa por el proceso de venta', 'Tu primer lead, con Paola revisando tu mensaje antes de enviarlo', 'Glosario de créditos: Infonavit, Fovissste y bancario'] },
  { id: 'egresada', titulo: 'Acabo de egresar', corto: 'Recién egresada', detalle: 'con contexto',
    d: 'Conoces la teoría. Te muestro cómo se hace en la práctica y por qué.',
    agenda: ['Cómo se ve el proceso de venta en la práctica', 'Tu primer lead, con casos reales de respaldo', 'Acompañar una visita de Camila esta semana'] },
  { id: 'experiencia', titulo: 'Ya vendí en otra agencia', corto: 'Con experiencia en otra agencia', detalle: 'directo',
    d: 'Ya sabes vender. Voy directo al inventario, los procesos internos y la gente.',
    agenda: ['El inventario de tu zona, con fuente y fecha', 'Tu primer lead hasta agendar la visita', 'A quién acudir sin interrumpir al broker'] },
];

export const PREGUNTAS = [
  { id: 'experiencia', q: '¿Cuántos años llevas en bienes raíces y en qué tipo de operación: venta, renta o ambas?',
    op: { experiencia: ['4 años, sobre todo en venta', '2 años, en renta', '6 años, en venta y renta'], egresada: ['Hice prácticas 6 meses, en venta', 'Todavía ninguno'], sin: ['Todavía ninguno, es mi primer trabajo', 'Vendía seguros, no inmuebles'] } },
  { id: 'zonas', q: '¿En qué zonas de la ciudad has trabajado?', qAlt: '¿Qué zonas de la ciudad conoces mejor?',
    op: { experiencia: ['En el sur de la ciudad', 'En el centro', 'En fraccionamientos nuevos del norte'], egresada: ['En ninguna todavía', 'En el centro, durante mis prácticas'], sin: ['En ninguna todavía', 'El norte, porque ahí vivo'] } },
  { id: 'cliente', q: '¿Qué tipo de cliente atendían más: familias, inversionistas o primera vivienda?',
    op: { experiencia: ['Familias', 'Inversionistas', 'Primera vivienda'], egresada: ['Primera vivienda, en mis prácticas', 'Todavía no he atendido clientes'], sin: ['Todavía no he atendido clientes', 'Familias, en mi trabajo anterior'] } },
  { id: 'creditos', q: '¿Con qué esquemas de crédito has trabajado: Infonavit, Fovissste, bancario o contado?',
    op: { experiencia: ['Bancario y contado', 'Infonavit y bancario', 'Con los cuatro'], egresada: ['Los conozco en teoría', 'Infonavit, en mis prácticas'], sin: ['Con ninguno todavía', 'Solo he oído de Infonavit'] } },
  { id: 'reto', q: '¿Qué te costaba más trabajo en tu agencia anterior?', qAlt: '¿Qué es lo que más te preocupa de empezar?',
    op: { experiencia: ['Saber qué propiedades seguían disponibles', 'Dar seguimiento a tiempo', 'Encontrar a quién preguntarle'], egresada: ['No saber a quién preguntarle', 'Hablar con mi primer cliente'], sin: ['No conocer los términos', 'Hablar con mi primer cliente'] } },
  { id: 'modo', q: '¿Prefieres trabajar en modo misiones o en modo profesional?',
    op: { experiencia: ['Modo misiones', 'Modo profesional'], egresada: ['Modo misiones', 'Modo profesional'], sin: ['Modo misiones', 'Modo profesional'] },
    ayuda: 'Misiones: te guío con pasos y una barra de avance. Profesional: sin juego, solo tus metas, tus pendientes y el siguiente paso. Puedes cambiarlo cuando quieras.' },
];

export const MISIONES = [
  { n: 1, titulo: 'Encuentra qué ofrecerle', tipo: 'Pregunta puntual', d: 'Pregúntale a Brisa por el inventario que encaja con tu lead.', abre: 'Tu primer lead completo en el CRM',
    pregunta: '¿Qué casas en venta tenemos en Zona Norte de 3 recámaras hasta $3.5 millones?' },
  { n: 2, titulo: 'Aprende de casos parecidos', tipo: 'Síntesis', d: 'Revisa qué funcionó y qué no con clientes como el tuyo.', abre: 'El historial de casos parecidos',
    pregunta: 'Mi lead busca casa familiar en Zona Norte con crédito Infonavit, ¿qué funcionó en casos parecidos?' },
  { n: 3, titulo: 'Deja lista la ficha y la visita', tipo: 'Acción con aprobación', d: 'Brisa arma la ficha y el mensaje. Tú revisas y apruebas.', abre: 'La cartera completa de tu zona',
    pregunta: 'Arma la ficha de Andrea y el mensaje para agendar la visita.' },
];
