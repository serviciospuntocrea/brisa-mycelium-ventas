// Conexión de Brisa con un modelo de lenguaje.
//
// Por defecto usa un servicio público que no pide llave (Pollinations). Sin llave contesta una vez
// cada 45 segundos por conexión; mientras tanto, Brisa responde con el buscador de la memoria.
// Para quitar ese límite hay dos caminos y ninguno cambia el resto del código:
//   1. Poner en `llave` una llave pública del mismo servicio (están hechas para ir en el navegador).
//   2. Poner en `url` la dirección de un servidor propio que hable el mismo formato y guarde ahí
//      la llave del modelo que elija la empresa. Una llave privada nunca va en este archivo.
// Con `activa: false`, Brisa contesta solo con el buscador de la memoria.
export const IA = {
  activa: true,
  url: 'https://text.pollinations.ai/openai',
  modelo: 'openai',
  llave: '',
  esperaMs: 22000,        // cuánto espera una respuesta antes de contestar sin el modelo
  maxCaracteres: 15000,   // el servicio sin llave acepta hasta 16,000 caracteres por pregunta; con llave puede subir
  pausaSinLlaveMs: 46000, // el servicio sin llave contesta una vez cada 45 segundos
};
// Para mostrar la demo sin conexión al modelo: añade ?ia=no a la dirección.
if (typeof location !== 'undefined' && /[?&]ia=no\b/.test(location.search)) IA.activa = false;
