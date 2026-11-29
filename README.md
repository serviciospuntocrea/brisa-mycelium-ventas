# Brisa · el primer día con el segundo cerebro de la empresa

Prototipo navegable para el **Reto Mycelium · No code: «Comienza con tu segundo cerebro»** del Hackathon 30X Makers (noviembre de 2026). Equipo **Feedback Loop**.

- **Demo:** https://serviciospuntocrea.github.io/brisa-mycelium-ventas/
- **Pitch:** https://serviciospuntocrea.github.io/brisa-mycelium-ventas/pitch.html
- **Área elegida:** ventas (una inmobiliaria de ejemplo, Alero Properties)

Todos los datos son ficticios.

## El problema

En una inmobiliaria la información de ventas vive en cuatro lugares que no se hablan: el CRM, WhatsApp, el correo y Drive. La persona nueva sabe vender, pero no conoce el inventario, los procesos ni a la gente, así que resuelve cada duda interrumpiendo a su broker. A veces ofrece una casa que ya tiene oferta.

## La solución

Mycelium es el segundo cerebro de la empresa. Primero conoce a la persona con una entrevista corta que conduce Myko, la voz de Mycelium. Después la empresa le presenta a **Brisa**, su agente de ventas, que trabaja sobre ese cerebro: sabe dónde vive cada dato, quién puede verlo y qué tan fresco está.

Mycelium pide «un honguito para una industria que conozcas». El nuestro tiene alas: Brisa ocupa en la colonia el puesto de ventas, con el oficio de una inmobiliaria (inventario, créditos, visitas, escrituras). Alero tiene 13 personas y pertenece a una de las industrias que Mycelium nombra en su presentación: construcción e inmobiliarias.

**Brisa contesta con IA en vivo.** Un modelo de lenguaje entiende la pregunta y redacta la respuesta, pero solo con lo que el cerebro le entrega, ya filtrado por los permisos de quien pregunta. Si el dato no está, lo dice en vez de inventarlo.

La protagonista es **Maria**, una asesora con experiencia que entra hoy a una agencia nueva. Su reto de la primera semana es atender bien a su primer lead hasta agendar la visita, sin interrumpir a su broker. En el prototipo lo logra a las 9:58 de su primer día.

## Cómo responde al reto

### ¿Cómo arranca? El onboarding

| Paso | Qué pasa | Pantalla |
|---|---|---|
| Entrevista | Mycelium hace 6 preguntas con respuestas sugeridas para entender quién es la persona y qué necesita. El panel «Lo que Mycelium entendió» se llena en vivo. Hay tres perfiles (sin experiencia, recién egresada, con experiencia) y dos modos (misiones o profesional). | Bienvenida y Entrevista |
| Mapa | Se muestra el estado de las 4 fuentes, la tabla «Dónde vive la información de ventas» (qué, en qué fuente, quién lo ve, qué tan fresco) y el mapa de entidades: propiedad, zona, lead, cliente, objeción, contrato y persona. | Fuentes y mapa |
| Primer día | Tres misiones sobre un lead real, cada una abre trabajo de verdad, y «¿Con quién hablo?» dice a quién acudir. | Primer día |

### ¿Para qué lo usaría todos los días? Tres casos de uso

| Caso | Pregunta real | Qué hace Mycelium |
|---|---|---|
| 1. Pregunta puntual | «¿Qué casas en venta tenemos en Zona Norte de 3 recámaras hasta $3.5 millones?» | Lista las propiedades con la fuente y la fecha de cada dato y quién captó cada una. Si el CRM dice «disponible» y un chat dice que ya hay oferta, avisa del conflicto. |
| 2. Síntesis | «Mi lead busca casa familiar en Zona Norte con crédito Infonavit, ¿qué funcionó en casos parecidos?» | Resume 9 operaciones pasadas: qué hicieron las que cerraron, por qué se cayeron las otras, días promedio hasta el contrato y quién cerró cada caso. |
| 3. Acción con aprobación | «Arma la ficha de Andrea y el mensaje para agendar la visita.» | Lee el chat de WhatsApp, propone la ficha para el CRM indicando de qué mensaje salió cada dato y redacta el mensaje. Lo que prepara llega a la Bandeja y espera el sí de la persona: nada sale sin aprobación. |

### Además

- **Quién ve qué.** La asesora no ve comisiones ajenas ni el precio mínimo del propietario; el broker y el gerente sí. Cuando falta un dato por permisos, Brisa dice a quién pedirlo. Los leads de otros asesores se ven solo en resumen.
- **Seguimiento de gerencia.** Diario (leads atendidos, fichas aprobadas, leads sin respuesta) y semanal (avance contra metas, misiones, días a visita y a contrato), por asesor, por broker y de la empresa. Se da seguimiento a objetivos, no a cada mensaje.
- **El cerebro aprende de resultados.** Cierres, operaciones caídas y tiempo hasta el contrato. Cada ficha aprobada suma sin pedir trabajo extra.
- **Registro.** En la pantalla Cerebro queda anotado qué hizo Brisa, con qué permiso y quién lo aprobó, como hace Amanita en Mycelium.
- **Preguntas libres.** En «Pregúntale a Brisa» se puede preguntar cualquier cosa del negocio; la respuesta trae sus fuentes y dice si la redactó la IA en vivo o el buscador del cerebro.

## Flujos

```mermaid
flowchart TD
  A[Bienvenida de Mycelium] --> B[Entrevista: 6 preguntas sobre la persona]
  B --> C[Llega Brisa y da la bienvenida al CRM de la empresa]
  C --> D[Fuentes y mapa: dónde vive la información]
  D --> E{Modo elegido}
  E -->|Misiones| F[Primer día: 3 misiones con avance]
  E -->|Profesional| G[Mi día: metas, leads activos y siguiente paso]
  F --> H[Caso 1: inventario con fuente, fecha y conflictos]
  G --> H
  H --> I[Caso 2: casos parecidos]
  I --> J[Caso 3: ficha y mensaje para aprobar]
  J --> K[La clienta confirma: primera visita agendada]
  K --> L[Gerencia ve el objetivo cumplido, no los mensajes]
```

Roles de la demostración (menú de la cuenta, abajo a la izquierda): Maria Torres (asesora nueva), Paola Reyes (broker) y Héctor Ibarra (gerente).

## Arquitectura

El prototipo es un sitio estático: HTML, CSS y JavaScript en módulos, sin instalación ni servidor propio. La única llamada hacia afuera es la del modelo de lenguaje.

```mermaid
flowchart LR
  subgraph Fuentes[Fuentes de la empresa]
    CRM
    WhatsApp
    Correo
    Drive
  end
  Fuentes -->|un conector por fuente| M[Cerebro en Mycelium: mapa, permisos y fechas]
  M --> C[cerebro.js: busca, cruza fuentes, aplica permisos]
  C -->|solo lo que el rol puede ver| IA[ia.js: modelo de lenguaje en vivo]
  IA -->|texto revisado| R[Respuesta]
  C -->|tarjetas, tablas, avisos y fuentes| R
  R --> I[Interfaz: pantallas, chat y Brisa en 3D]
  I -->|aprobaciones y registro| M
```

| Archivo | Para qué sirve |
|---|---|
| `js/datos.js` | Los datos de ejemplo de las 4 fuentes: personas, inventario, leads, chats, correos, documentos, 27 operaciones pasadas y el mapa de dónde vive cada cosa. |
| `js/cerebro.js` | El buscador del cerebro: lee la pregunta, busca en todas las fuentes, detecta conflictos, aplica permisos y contesta con fuente y fecha. No toca la pantalla. |
| `js/ia.js` | La IA en vivo: arma lo que el modelo puede leer según el rol, hace la llamada, revisa lo que devuelve y, si algo falla, deja contestar al buscador. |
| `js/config.js` | A qué modelo se conecta Brisa. Cambiar de proveedor es cambiar este archivo. |
| `js/onboarding.js` | Bienvenida y entrevista de Mycelium, bienvenida al CRM y fuentes y mapa. |
| `js/trabajo.js` | Primer día y los tres casos de uso. |
| `js/vistas.js` | Leads, inventario, casos y seguimiento de gerencia. |
| `js/bloques.js` | Cómo se dibuja cada respuesta: propiedades, conflictos, patrones, personas y fuentes. |
| `js/ave.js` | Brisa en 3D: vuela, se posa, mira lo que señala, piensa y celebra. |
| `js/base.js`, `js/main.js` | Estado guardado en el navegador, rutas, menú y chat. |
| `css/app.css` | Diseño. La bienvenida y la entrevista usan la marca de Mycelium; desde la llegada de Brisa, la de la inmobiliaria. |
| `pruebas/cerebro.mjs` | 9 pruebas del buscador contra el brief. Se corren con `node pruebas/cerebro.mjs`. |
| `pruebas/ia.mjs` | 4 pruebas de la capa de IA: que el modelo no reciba lo que el rol no ve y que un precio inventado descarte la respuesta. Con `--vivo "pregunta"` hace una pregunta real. |

### Cómo contesta Brisa

1. **El buscador del cerebro** (`cerebro.js`) encuentra los datos exactos: propiedades que cumplen el filtro, conflictos entre fuentes, casos parecidos, personas indicadas. Esto no lo decide el modelo.
2. **El modelo de lenguaje** (`ia.js`) recibe la pregunta, el resultado del buscador y la parte del cerebro que viene al caso, y redacta la respuesta. También resuelve las preguntas libres que el buscador no entiende.
3. **Tres candados:**
   - El modelo solo recibe lo que el rol de quien pregunta puede ver. El precio mínimo del propietario, las comisiones ajenas y los chats de otros asesores no viajan, así que no puede filtrarlos.
   - Las tarjetas, tablas, avisos y fuentes que se ven en pantalla salen de los datos, no del modelo.
   - Si el modelo escribe un precio que no está en las fuentes, su respuesta se descarta y contesta el buscador.
4. Cada respuesta dice quién la redactó: «IA en vivo» o «Respuesta directa de la memoria».

### Qué es real y qué es simulado

- **Es real:** la IA en vivo (un modelo de lenguaje contesta cada pregunta con los datos del cerebro), los filtros de inventario, el cruce de fuentes para detectar conflictos, los patrones de casos, la lectura del chat para armar la ficha, los permisos por rol, el registro y el seguimiento de gerencia.
- **Es simulado:** las fuentes son archivos de muestra, no conexiones reales al CRM, WhatsApp, correo o Drive, y los mensajes «enviados» no salen a ningún teléfono.
- **Límite de la demostración:** el modelo se consume de un servicio público que no pide llave (Pollinations), para no publicar una llave privada en un sitio estático. Ese servicio contesta una vez cada 45 segundos por conexión; entre una y otra, Brisa responde con el buscador y lo indica. En producción la llamada sale de un servidor de la empresa con el modelo que ella elija (Mycelium trabaja con varias IAs sobre la misma memoria), y el límite desaparece. Lo único que se envía a ese servicio es la pregunta y datos ficticios de ejemplo.

### Cómo se conectaría a Mycelium

1. **Datos.** Cada bloque de `js/datos.js` equivale a una fuente. Se reemplaza por lo que entregue el conector de esa fuente, con los mismos campos.
2. **Respuestas.** `responderConIA(pregunta, contexto)` en `js/ia.js` devuelve `{ texto, bloques, sugerencias, efectos, gesto, motor }`. Si el agente de Mycelium devuelve ese formato, la interfaz no cambia.
3. **Modelo.** `js/config.js` dice a qué modelo se conecta Brisa. Para usar otro, se pone ahí la dirección de un servidor propio que guarde la llave; el resto del código no se toca.
4. **Otras áreas.** La bienvenida y la entrevista no mencionan a la empresa. Para finanzas, legal u operaciones cambian las preguntas (`PREGUNTAS`) y el mapa (`MAPA_INFO`); la estructura es la misma.

## Cómo abrirlo en tu computadora

```bash
python3 -m http.server 8131
```

y abre http://localhost:8131. El avance se guarda en el navegador; para empezar de cero, usa «Reiniciar la demostración» en el menú de la cuenta.

El servicio público de IA no acepta llamadas desde `localhost`, así que en tu computadora Brisa contesta con el buscador del cerebro. La IA en vivo se ve en la demo publicada o con `node pruebas/ia.mjs --vivo "tu pregunta"`.

## Créditos

- Equipo Feedback Loop, Hackathon 30X Makers, del 27 al 29 de noviembre de 2026.
- Marca y logotipo de Mycelium usados para el reto del patrocinador.
- Pollinations como servicio público del modelo de lenguaje de la demostración.
- La narración del pitch es una voz sintética (Kokoro).
- three.js (licencia MIT) para el personaje en 3D.
- Construido durante el hackathon con apoyo de herramientas de IA.
