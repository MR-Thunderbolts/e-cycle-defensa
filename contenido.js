/* Contenido del pitch: 4 secciones y 9 momentos. Las transiciones grandes solo ocurren al cambiar de sección;
   dentro de una sección cambia el texto y el Liquid Pixel, así se sienten menos láminas. */
window.EC_SLOGAN = 'Sácalo del cajón. Dale un camino.';
window.EC_CIERRE = 'Que cada aparato tenga un camino.';
window.EC_SECCIONES = [
  { n: 'El problema', m: [0, 1, 2] },
  { n: 'e-cycle', m: [3, 4] },
  { n: 'Demo', m: [5] },
  { n: 'Lo que sigue', m: [6, 7, 8] }
];
window.EC_MOMENTOS = [
  { n: 'El gancho', st: 'reposo',
    d: ['', '¿Dónde está tu último celular?', ''],
    fa: ['', '', ''],
    fb: { k: 'reposo' } },
  { n: 'El dato', st: 'reposo',
    d: ['EL DATO', '3,4 %', 'de los residuos electrónicos en Chile recibe tratamiento formal.'],
    fa: ['EL DATO', '3,4 %', 'con tratamiento formal'],
    fv: { ch: 'cajon', t: ['LA INVESTIGACIÓN', 'Se quedan en la casa.', ''] },
    fb: { k: 'dato', ch: 'canal', num: '3,4%', x: 96, y: 330, t: ['EL CANAL', 'Casi nada llega desde el hogar.', ''] } },
  { n: 'Por qué es un problema', st: 'reposo',
    d: ['POR QUÉ IMPORTA', 'Mayo de 2028', 'Desde ahí el DS 22 exige metas: 3 % el primer año y 45 % al décimo.'],
    fa: ['DESDE 2028', 'Alguien tendrá que demostrarlo.', ''],
    fv: { num: '94%', t: ['LA INFORMACIÓN', 'Casi nadie sabe qué hacer.', 'Poco o nada informado sobre la Ley REP (IPP UNAB, 2024).'] },
    fb: { k: 'dato', ch: 'linea', x: 210, y: 380, t: ['LA FECHA', 'La ley ya tiene calendario.', ''] } },
  { n: 'El momento eureka', st: 'clasificando',
    d: ['EL GIRO', '¿Quién necesita saber dónde termina?', 'Lo que investigamos nos llevó del ciudadano al sistema.'],
    fa: ['', '¿Quién necesita saber dónde termina?', ''],
    fv: { ch: 'evo', t: ['EL PROCESO', 'Del boceto a la app.', ''] },
    fb: { k: 'mapa', ch: 'actores', x: 300, y: 210, t: ['MAPA DE ACTORES', '¿Quién necesita el dato?', ''] } },
  { n: 'Qué hacemos y cómo', st: 'clasificando',
    d: ['CÓMO', '', 'Test con usuarios en Maze: 91,7 % completó la tarea.'],
    fa: ['', 'Clasificar. Trazar. Educar.', ''],
    fv: { num: '11', t: ['EL PROTOTIPO', 'Puntos reales en el mapa.', 'En cinco comunas del sur de la Región Metropolitana.'] },
    fb: { k: 'bench', ch: 'bench', x: 560, y: 250, t: ['BENCHMARK', 'Nadie une al hogar con el dato.', ''], o: { l: 96, t: 300, w: 420, ey: 28, h: 64, s: 30 } } },
  { n: 'La demo', st: 'trazando',
    d: ['DEMO', 'Saquen el celular.', 'Entren a la app con el código de la Flip. Después, en Escanear, apunten a este punto y entreguen un aparato.'],
    fa: ['DEMO', 'Tu aparato, trazado.', 'Este código abre la app para todos'],
    fb: { k: 'vivo', t: ['EN VIVO', 'Lo que entrega el jurado', ''] } },
  { n: 'El otro lado', st: 'reposo',
    d: ['EL OTRO LADO', 'Gestión y Conductor', 'Diseñados en Figma, todavía sin código. Son la proyección para el operador.'],
    fa: ['PROYECCIÓN', 'Del cajón al operador.', ''],
    fb: { k: 'dato', ch: 'pasos', x: 110, y: 380, t: ['EL RECORRIDO', 'Lo que existe y lo que falta.', ''] } },
  { n: 'Cuánto y cuándo', st: 'reposo',
    d: ['LA PROPUESTA', 'Un piloto de 6 meses', '≈ $7 M de inversión. Se sostiene con 10 UF al mes.'],
    fa: ['PILOTO', '6 meses.', '≈ $7 M · 10 UF al mes'],
    fb: { k: 'dato', num: '10 UF', t: ['EQUILIBRIO', '10 UF al mes', 'y e-cycle se sostiene'] } },
  { n: 'El cierre', st: 'reposo',
    d: ['', '', ''],
    fa: ['', 'Que cada aparato tenga un camino.', ''],
    fb: { k: 'reposo', st: 'trazando' } }
];
/* Supuestos de la propuesta (finanzas/propuesta-cifras-14-12.md, aprobadas el 14-12). Precio sin validar con clientes. */
window.EC_FINANZAS = {
  inversion: [['Desarrollo: backend, Gestión y Conductor (3 meses)', 6.6], ['Infraestructura del piloto (3 meses)', 0.165], ['SMS de verificación', 0.195]],
  total: 6.96, margenMes: 0.247223, mesesPayback: 28
};
