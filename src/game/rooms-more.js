/**
 * Salas adicionales de Nido de Tormentas y Ciénaga de Nómadas.
 * Helpers para definir muchas habitaciones por zona de forma compacta.
 */

const side = (x, y, to, spawn, extra = {}) => ({ x, y, w: 16, h: 60, to, spawn, ...extra });

const stdSpawns = (width, height) => ({
  left: { x: 32, y: height - 70 },
  right: { x: width - 40, y: height - 70 },
  start: { x: 32, y: height - 70 },
});

const room = (id, region, name, width, height, extra = {}) => ({
  id,
  region,
  name,
  width,
  height,
  spawns: stdSpawns(width, height),
  solids: [{ x: 0, y: height - 30, w: width, h: 30 }],
  platforms: [],
  enemies: [],
  bench: null,
  lore: [],
  pickups: [],
  exits: [],
  ...extra,
});

const NIDO = 'Nido de Tormentas';
const CIENAGA = 'Ciénaga de Nómadas';
const ARCHIVO = 'Archivo de Hilos';

export const ROOM_DEFS_MORE = {
  // ---------- NIDO DE TORMENTAS ----------
  nido_entrada: room('nido_entrada', NIDO, 'Umbral de las Tormentas', 480, 270, {
    spawns: {
      ...stdSpawns(480, 270),
      fromPuente: { x: 430, y: 200 },
    },
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
    ],
    enemies: [{ type: 'luminaria', x: 200, y: 120 }],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    exits: [
      side(0, 180, 'mirallamas_entrada', 'nido'),
      side(464, 180, 'nido_eje', 'bottom'),
    ],
  }),
  nido_eje: room('nido_eje', NIDO, 'Eje de los Juramentos', 480, 540, {
    spawns: {
      bottom: { x: 32, y: 470 },
      top: { x: 310, y: 105 },
      torre: { x: 310, y: 219 },
      start: { x: 32, y: 470 },
    },
    solids: [
      { x: 0, y: 510, w: 480, h: 30 },
      { x: 0, y: 0, w: 8, h: 540 },
      { x: 472, y: 0, w: 8, h: 540 },
    ],
    platforms: [
      { x: 300, y: 455, w: 70, h: 6 },
      { x: 190, y: 400, w: 70, h: 6 },
      { x: 300, y: 345, w: 70, h: 6 },
      { x: 190, y: 290, w: 70, h: 6 },
      { x: 300, y: 235, w: 70, h: 6 },
      { x: 190, y: 180, w: 70, h: 6 },
      { x: 300, y: 125, w: 70, h: 6 },
      { x: 190, y: 70, w: 70, h: 6 },
      { x: 380, y: 70, w: 70, h: 6 },
    ],
    enemies: [
      { type: 'luminaria', x: 240, y: 300 },
      { type: 'acechador', x: 240, y: 200 },
    ],
    hazards: [{ x: 200, y: 506, w: 80, h: 4 }],
    bench: { x: 60, y: 494, w: 16, h: 16 },
    exits: [
      side(0, 440, 'nido_entrada', 'right'),
      side(464, 40, 'nido_camaras', 'left'),
      side(464, 180, 'nido_torre', 'left'),
    ],
  }),
  nido_camaras: room('nido_camaras', NIDO, 'Cámaras de las Espinas', 640, 270, {
    spawns: {
      ...stdSpawns(640, 270),
      secret: { x: 600, y: 200 },
    },
    platforms: [
      { x: 190, y: 200, w: 80, h: 6 },
      { x: 390, y: 200, w: 80, h: 6 },
      { x: 480, y: 150, w: 60, h: 6 },
      { x: 540, y: 110, w: 60, h: 6 },
    ],
    solids: [
      { x: 0, y: 240, w: 640, h: 30 },
      { x: 624, y: 40, w: 16, h: 60, brittle: true },
    ],
    enemies: [
      { type: 'restero', x: 500, y: 230 },
      { type: 'acechador', x: 320, y: 100 },
    ],
    hazards: [
      { x: 200, y: 236, w: 60, h: 4 },
      { x: 400, y: 236, w: 60, h: 4 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    exits: [
      side(0, 180, 'nido_eje', 'top'),
      side(624, 180, 'nido_cumbre', 'left'),
      side(624, 40, 'nido_secreto', 'left'),
    ],
  }),
  nido_cumbre: room('nido_cumbre', NIDO, 'Cumbre de los Guardianes', 480, 270, {
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    enemies: [
      { type: 'luminaria', x: 200, y: 120 },
      { type: 'luminaria', x: 350, y: 100 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Los Guardianes huyeron hacia arriba para escapar del Vacío. Aquí guardan sus juramentos.»',
      },
    ],
    pickups: [
      { id: 'depositoBrasa', x: 320, y: 156, w: 10, h: 10 },
      { id: 'hilo', x: 400, y: 224, w: 10, h: 10 },
    ],
    exits: [side(0, 180, 'nido_camaras', 'right'), side(464, 180, 'nido_puente', 'left')],
  }),
  nido_puente: room('nido_puente', NIDO, 'Puente de Raíces', 640, 270, {
    platforms: [
      { x: 150, y: 200, w: 80, h: 6 },
      { x: 320, y: 200, w: 80, h: 6 },
      { x: 480, y: 200, w: 80, h: 6 },
    ],
    enemies: [
      { type: 'acechador', x: 320, y: 100 },
      { type: 'restero', x: 500, y: 230 },
    ],
    hazards: [{ x: 250, y: 236, w: 140, h: 4 }],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    exits: [side(0, 180, 'nido_cumbre', 'right'), side(624, 180, 'nido_entrada', 'fromPuente')],
  }),
  nido_secreto: room('nido_secreto', NIDO, 'Cámara Oculta del Cielo', 480, 270, {
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Juramento de la torre: mientras quede una brasa, el Vacío no nos borra del todo.»',
      },
    ],
    spawns: { ...stdSpawns(480, 270), right: { x: 440, y: 200 } },
    pickups: [{ id: 'corazonRegenerante', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'nido_camaras', 'secret'), side(464, 180, 'nido_cripta', 'left')],
  }),

  // ---------- CIÉNAGA DE NÓMADAS ----------
  ciénaga_entrada: room('ciénaga_entrada', CIENAGA, 'Orilla de los Nómadas', 640, 270, {
    waters: [{ x: 200, y: 200, w: 240, h: 70 }],
    platforms: [
      { x: 150, y: 180, w: 60, h: 6 },
      { x: 420, y: 180, w: 60, h: 6 },
    ],
    enemies: [{ type: 'nado', x: 300, y: 220 }],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    npcs: [
      {
        id: 'nomada',
        name: 'Nómada Errante',
        x: 120,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'El agua guarda recuerdos. Nada despacio y verás más.',
          'Si quieres Brasa, bucea en las profundidades.',
        ],
        linesAfterBoss: ['El lodo se asseca... el camino sigue.'],
      },
    ],
    exits: [
      side(0, 180, 'ciénaga_aguas', 'right'),
      side(624, 180, 'umbral_entrada', 'fromCienaga'),
    ],
  }),
  ciénaga_aguas: room('ciénaga_aguas', CIENAGA, 'Aguas de Recuerdo', 640, 270, {
    spawns: {
      ...stdSpawns(640, 270),
      secret: { x: 600, y: 200 },
    },
    waters: [{ x: 0, y: 180, w: 640, h: 90 }],
    solids: [
      { x: 0, y: 240, w: 640, h: 30 },
      { x: 624, y: 40, w: 16, h: 60, brittle: true },
    ],
    platforms: [
      { x: 150, y: 160, w: 60, h: 6 },
      { x: 350, y: 140, w: 60, h: 6 },
      { x: 500, y: 100, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'nado', x: 200, y: 220 },
      { type: 'nado', x: 450, y: 220 },
      { type: 'luminaria', x: 300, y: 100 },
    ],
    exits: [
      side(0, 180, 'ciénaga_profundidades', 'right'),
      side(624, 180, 'ciénaga_entrada', 'left'),
      side(624, 40, 'ciénaga_secreto', 'left'),
    ],
  }),
  ciénaga_profundidades: room('ciénaga_profundidades', CIENAGA, 'Profundidades del Lodo', 640, 270, {
    waters: [{ x: 0, y: 120, w: 640, h: 150 }],
    enemies: [
      { type: 'nado', x: 200, y: 200 },
      { type: 'nado', x: 350, y: 180 },
      { type: 'nado', x: 500, y: 220 },
    ],
    pickups: [{ id: 'slot', x: 560, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'ciénaga_ruinas', 'right'), side(624, 180, 'ciénaga_aguas', 'left')],
  }),
  ciénaga_ruinas: room('ciénaga_ruinas', CIENAGA, 'Ruinas Sumergidas', 480, 270, {
    enemies: [
      { type: 'acechador', x: 200, y: 100 },
      { type: 'restero', x: 350, y: 230 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Los Nómadas no quisieron quedarse: balsa, trueque y el camino sigue.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_trueque', 'right'), side(464, 180, 'ciénaga_profundidades', 'left')],
  }),
  ciénaga_trueque: room('ciénaga_trueque', CIENAGA, 'Puesto de Trueque', 480, 270, {
    enemies: [{ type: 'restero', x: 350, y: 230 }],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    npcs: [
      {
        id: 'sedge',
        name: 'Sedge, el Nómada',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        shop: { item: 'soul', cost: 60 },
        lines: [
          'Balsa, trueque, camino. Tú también vas, ¿verdad, Portadora?',
          'Trae brasa y te cambio un Depósito de brasa. 60 de brasa.',
        ],
        linesAfterBoss: ['El Jardín florece otra vez... el trueque nunca se detiene.'],
      },
    ],
    exits: [side(0, 180, 'ciénaga_ruinas', 'left')],
  }),
  nido_cripta: room('nido_cripta', NIDO, 'Cripta del Viento', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'luminaria', x: 300, y: 120 }],
    pickups: [
      { id: 'desliz', x: 320, y: 224, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_nido',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el juramento de la torre.»',
      },
    ],
    exits: [side(0, 180, 'nido_secreto', 'right'), side(464, 180, 'nido_cripta2', 'left')],
  }),
  nido_cripta2: room('nido_cripta2', NIDO, 'Nido Superior', 480, 270, {
    pickups: [{ id: 'uroboros', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'nido_cripta', 'right'), side(464, 180, 'nido_guardia', 'left')],
  }),
  nido_torre: room('nido_torre', NIDO, 'Torre del Terceo Impulso', 480, 270, {
    enemies: [{ type: 'acechador', x: 300, y: 100 }],
    pickups: [{ id: 'saltoTriple', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'nido_eje', 'torre'), side(464, 180, 'nido_conducto', 'left')],
  }),
  ciénaga_cripta: room('ciénaga_cripta', CIENAGA, 'Cripta del Lodo', 480, 270, {
    waters: [{ x: 200, y: 210, w: 200, h: 60 }],
    enemies: [{ type: 'nado', x: 300, y: 230 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_ciénaga',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la promesa nómada.»',
      },
    ],
    exits: [side(464, 180, 'ciénaga_secreto', 'left'), side(0, 180, 'ciénaga_cripta2', 'right')],
  }),
  ciénaga_cripta2: room('ciénaga_cripta2', CIENAGA, 'Fondo de la Ciénaga', 480, 270, {
    waters: [{ x: 0, y: 180, w: 480, h: 90 }],
    enemies: [{ type: 'nado', x: 240, y: 220 }],
    pickups: [{ id: 'pesadumbre', x: 400, y: 224, w: 10, h: 10 }],
    exits: [side(464, 180, 'ciénaga_cripta', 'left'), side(0, 180, 'ciénaga_titan', 'right')],
  }),
  archivo_cripta: room('archivo_cripta', ARCHIVO, 'Cripta del Índice', 480, 270, {
    enemies: [{ type: 'bibliofago', x: 320, y: 160 }],
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_archivo',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la catalogación del Vacío.»',
      },
    ],
    exits: [side(464, 180, 'archivo_secreto', 'left'), side(0, 180, 'archivo_cripta2', 'right')],
  }),
  archivo_cripta2: room('archivo_cripta2', ARCHIVO, 'Sala de los Cortes', 480, 270, {
    pickups: [{ id: 'corteAscendente', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(464, 180, 'archivo_cripta', 'left'), side(0, 180, 'archivo_ultima', 'right')],
  }),
  umbral_cripta: room('umbral_cripta', 'El Umbral', 'Cripta de la Boca', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'restero', x: 350, y: 230 }],
    pickups: [
      { id: 'rafagaBrasa', x: 320, y: 224, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_umbral',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la primera puerta.»',
      },
    ],
    exits: [side(0, 180, 'umbral_hondonada', 'cripta'), side(464, 180, 'umbral_cripta2', 'left')],
  }),
  umbral_cripta2: room('umbral_cripta2', 'El Umbral', 'Cámara Gemela', 480, 270, {
    pickups: [{ id: 'corazonGemelo', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'umbral_cripta', 'right'), side(464, 180, 'umbral_ultima', 'left')],
  }),
  forjas_cripta: room('forjas_cripta', 'Forjas de Khep', 'Cripta de la Fundición', 480, 270, {
    enemies: [{ type: 'acechador', x: 300, y: 100 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_forjas',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la llave del primer sello.»',
      },
    ],
    exits: [side(0, 180, 'forjas_entrada', 'cumbre')],
  }),
  nido_guardia: room('nido_guardia', NIDO, 'Guardia Caída', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'susurrante', x: 300, y: 120 }],
    npcs: [
      {
        id: 'guardia_caido',
        name: 'Guardián Caído',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'Juramos guardiar las alturas... la Sombra nos superó a todos.',
          'Si entras en su mente, no creas todo lo que susurra.',
        ],
        linesAfterBoss: ['La torre sigue en pie. Tú también, Portadora.'],
      },
    ],
    exits: [side(0, 180, 'nido_cripta2', 'right'), side(464, 180, 'desafio_arena', 'left')],
  }),
  umbral_ultima: room('umbral_ultima', 'El Umbral', 'Cámara de Titanio', 480, 270, {
    enemies: [{ type: 'susurrante', x: 300, y: 120 }],
    pickups: [
      { id: 'corazonTitanio', x: 320, y: 224, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_umbral2',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la segunda puerta.»',
      },
    ],
    exits: [side(0, 180, 'umbral_cripta2', 'right'), side(464, 180, 'umbral_final', 'left')],
  }),
  archivo_ultima: room('archivo_ultima', ARCHIVO, 'Archivo Profundo', 480, 270, {
    enemies: [{ type: 'susurrante', x: 300, y: 120 }],
    pickups: [
      { id: 'brisaRapida', x: 320, y: 224, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_archivo2',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el índice prohibido.»',
      },
    ],
    exits: [side(464, 180, 'archivo_cripta2', 'left'), side(0, 180, 'archivo_final', 'right')],
  }),
  archivo_coleccion: room('archivo_coleccion', ARCHIVO, 'Galería del Coleccionista', 640, 270, {
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'coleccionista', x: 320, y: 140 },
    pickups: [
      {
        id: 'relic',
        relId: 'frag_coleccion',
        x: 560,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: lo que el Coleccionista no logró guardar.»',
      },
    ],
    exits: [side(0, 180, 'archivo_index', 'right')],
  }),
  ciénaga_titan: room('ciénaga_titan', CIENAGA, 'Foso del Titán', 640, 270, {
    waters: [{ x: 0, y: 210, w: 640, h: 60 }],
    enemies: [],
    boss: { type: 'titan', x: 400, y: 206 },
    pickups: [
      {
        id: 'relic',
        relId: 'frag_titan',
        x: 560,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el peso del lodo.»',
      },
    ],
    exits: [side(624, 180, 'ciénaga_cripta2', 'left')],
  }),
  nido_conducto: room('nido_conducto', NIDO, 'Conducto Bajo', 480, 270, {
    solids: [
      { x: 0, y: 240, w: 480, h: 30 },
      { x: 200, y: 220, w: 200, h: 8 },
    ],
    enemies: [{ type: 'bombero', x: 420, y: 228 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_conducto',
        x: 400,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el paso que solo se desliza.»',
      },
    ],
    exits: [side(0, 180, 'nido_torre', 'right'), side(464, 180, 'nido_extra', 'left')],
  }),
  corona_secreta: room('corona_secreta', 'Corona Vacía', 'Grieta del Vacío', 640, 270, {
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'vaciomenor', x: 320, y: 140 },
    exits: [side(0, 180, 'corona_vacia', 'secreto')],
  }),
  umbral_final: room('umbral_final', 'El Umbral', 'Cámara Final de la Boca', 480, 270, {
    enemies: [{ type: 'corredor', x: 350, y: 230 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_umbral3',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la tercera puerta.»',
      },
    ],
    exits: [side(0, 180, 'umbral_ultima', 'right'), side(464, 180, 'umbral_extra', 'left')],
  }),
  archivo_final: room('archivo_final', ARCHIVO, 'Sala Sin Catalogar', 480, 270, {
    enemies: [{ type: 'corredor', x: 350, y: 230 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_archivo3',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: lo que el índice no pudo catalogar.»',
      },
    ],
    exits: [side(464, 180, 'archivo_ultima', 'left'), side(0, 180, 'archivo_extra', 'right')],
  }),
  ciénaga_final: room('ciénaga_final', CIENAGA, 'Orilla Profunda', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'bombero', x: 350, y: 228 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_ciénaga3',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la orilla que no vuelve.»',
      },
    ],
    exits: [side(464, 180, 'ciénaga_titan', 'left')],
  }),
  desafio_arena: room('desafio_arena', NIDO, 'Arena de Desafío', 640, 270, {
    challenge: {
      altar: { x: 60, y: 224, w: 16, h: 16 },
      waves: [
        [
          { type: 'restero', x: 300, y: 230 },
          { type: 'restero', x: 420, y: 230 },
        ],
        [
          { type: 'luminaria', x: 200, y: 120 },
          { type: 'luminaria', x: 420, y: 120 },
        ],
        [
          { type: 'acechador', x: 320, y: 100 },
          { type: 'spitter', x: 500, y: 228 },
        ],
      ],
      rewardAmulet: 'pesadilla',
      rewardSoul: 50,
    },
    exits: [side(0, 180, 'nido_guardia', 'right'), side(624, 180, 'desafio_blancos', 'left')],
  }),
  desafio_blancos: room('desafio_blancos', NIDO, 'Campo de Blancos', 480, 270, {
    targets: [
      { id: 'b1', x: 100, y: 100, w: 10, h: 10 },
      { id: 'b2', x: 200, y: 80, w: 10, h: 10 },
      { id: 'b3', x: 300, y: 120, w: 10, h: 10 },
      { id: 'b4', x: 400, y: 90, w: 10, h: 10 },
      { id: 'b5', x: 250, y: 180, w: 10, h: 10 },
    ],
    exits: [side(0, 180, 'desafio_arena', 'right'), side(464, 180, 'desafio_arena2', 'left')],
  }),
  umbral_extra: room('umbral_extra', 'El Umbral', 'Taller Errante', 480, 270, {
    enemies: [{ type: 'centella', x: 300, y: 120 }],
    npcs: [
      {
        id: 'herrera',
        name: 'Herrera Errante',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        shop: { item: 'filo', cost: 80 },
        lines: ['Trae brasa y afilo tu filo. 80 de brasa por mejora.'],
      },
    ],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_umbral4',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el taller nómada.»',
      },
    ],
    exits: [side(0, 180, 'umbral_final', 'right'), side(464, 180, 'umbral_taller2', 'left')],
  }),
  archivo_extra: room('archivo_extra', ARCHIVO, 'Pasillo Silenciado', 480, 270, {
    enemies: [{ type: 'bibliofago', x: 320, y: 160 }],
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_archivo4',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el pasillo silenciado.»',
      },
    ],
    exits: [side(464, 180, 'archivo_final', 'left'), side(0, 180, 'archivo_extra2', 'right')],
  }),
  archivo_extra2: room('archivo_extra2', ARCHIVO, 'Célula del Ermo', 480, 270, {
    npcs: [
      {
        id: 'ermo',
        name: 'Ermo del Vacío',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'El Vacío no odia: simplemente olvida. Por eso duele tanto.',
          'Tu Sombra contiene a Oruel. ¿Y si la Sombra eres tú?',
        ],
      },
    ],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_archivo5',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la célula del ermo.»',
      },
    ],
    exits: [side(464, 180, 'archivo_extra', 'left'), side(0, 180, 'archivo_tejedora', 'right')],
  }),
  ciénaga_extra: room('ciénaga_extra', CIENAGA, 'Balsa Perdida', 480, 270, {
    waters: [{ x: 150, y: 200, w: 250, h: 70 }],
    enemies: [{ type: 'nado', x: 280, y: 230 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_ciénaga4',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la balsa perdida.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_final', 'right'), side(464, 180, 'ciénaga_extra2', 'left')],
  }),
  ciénaga_extra2: room('ciénaga_extra2', CIENAGA, 'Isla del Descanso', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    pickups: [
      {
        id: 'relic',
        relId: 'frag_ciénaga5',
        x: 240,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la isla del descanso.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_extra', 'right'), side(464, 180, 'ciénaga_tema', 'left')],
  }),
  nido_extra: room('nido_extra', NIDO, 'Nido Inferior', 480, 270, {
    enemies: [{ type: 'centella', x: 300, y: 120 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_nido2',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el nido inferior.»',
      },
    ],
    exits: [side(0, 180, 'nido_conducto', 'right'), side(464, 180, 'nido_extra2', 'left')],
  }),
  nido_extra2: room('nido_extra2', NIDO, 'Cúpula de Brasa', 480, 270, {
    pickups: [{ id: 'brisaEterna', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'nido_extra', 'right')],
  }),
  umbral_taller2: room('umbral_taller2', 'El Umbral', 'Mercader de Reliquias', 480, 270, {
    npcs: [
      {
        id: 'mercader',
        name: 'Mercader de Reliquias',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        shop: { item: 'soul', cost: 60 },
        lines: ['Reliquias, brasa, trueque. Todo tiene precio, Portadora.'],
      },
    ],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_umbral5',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el mercader de reliquias.»',
      },
    ],
    exits: [side(0, 180, 'umbral_extra', 'right'), side(464, 180, 'umbral_taller3', 'left')],
  }),
  umbral_taller3: room('umbral_taller3', 'El Umbral', 'Taller Profundo', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'escudo', x: 350, y: 226 }],
    pickups: [{ id: 'curacion', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'umbral_taller2', 'right'), side(464, 180, 'umbral_cama', 'left')],
  }),
  corona_extra: room('corona_extra', 'Corona Vacía', 'Antechamora del Eco', 480, 270, {
    enemies: [{ type: 'susurrante', x: 300, y: 120 }],
    pickups: [
      { id: 'corazonEscudo', x: 320, y: 224, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_corona',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la antecámara del eco.»',
      },
    ],
    exits: [side(0, 180, 'corona_secreta', 'right'), side(464, 180, 'corona_eco', 'left')],
  }),
  corona_eco: room('corona_eco', 'Corona Vacía', 'Arena del Eco', 640, 270, {
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'orueljoven', x: 400, y: 214 },
    exits: [side(0, 180, 'corona_extra', 'right'), side(464, 180, 'corona_madre', 'left')],
  }),
  archivo_tejedora: room('archivo_tejedora', ARCHIVO, 'Telar Roto', 640, 270, {
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'tejedora', x: 320, y: 140 },
    exits: [side(0, 180, 'archivo_extra2', 'right'), side(464, 180, 'archivo_nota', 'left')],
  }),
  archivo_nota: room('archivo_nota', ARCHIVO, 'Nota Marginal', 480, 270, {
    enemies: [{ type: 'centinela', x: 350, y: 226 }],
    pickups: [{ id: 'golpeGiratorio', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'archivo_tejedora', 'right'), side(464, 180, 'archivo_espectro', 'left')],
  }),
  forjas_forja2: room('forjas_forja2', 'Forjas de Khep', 'Forja Secundaria', 480, 270, {
    enemies: [
      { type: 'lanzador', x: 320, y: 160 },
      { type: 'centinela', x: 400, y: 226 },
    ],
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_forjas2',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la forja secundaria.»',
      },
    ],
    exits: [side(0, 180, 'forjas_cripta', 'right'), side(464, 180, 'forjas_forja3', 'left')],
  }),
  forjas_forja3: room('forjas_forja3', 'Forjas de Khep', 'Cámara de Escarcha', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    pickups: [{ id: 'corazonFragil', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'forjas_forja2', 'right'), side(464, 180, 'forjas_escena', 'left')],
  }),
  jardines_ccripta: room('jardines_ccripta', 'Jardín de Esporas', 'Cripta de Esporas', 480, 270, {
    npcs: [
      {
        id: 'nina',
        name: 'Niña de las Esporas',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'Los hongos me susurran nombres de personas que ya no están.',
          'Madre Espora no es mala: está sola.',
        ],
      },
    ],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_jardines',
        x: 100,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la cripta de esporas.»',
      },
    ],
    exits: [side(0, 180, 'jardines_entrada', 'ccripta'), side(464, 180, 'jardines_ccripta2', 'left')],
  }),
  jardines_ccripta2: room('jardines_ccripta2', 'Jardín de Esporas', 'Invernadero Menor', 480, 270, {
    enemies: [{ type: 'centinela', x: 350, y: 226 }],
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    pickups: [{ id: 'corazonRenacentista', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'jardines_ccripta', 'right'), side(464, 180, 'jardines_vivero', 'left')],
  }),
  nido_cumbre2: room('nido_cumbre2', NIDO, 'Cumbre Menor', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'centinela', x: 350, y: 226 }],
    npcs: [
      {
        id: 'viajero',
        name: 'Viajero Ciego',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: ['Oí la torre cantar una vez. Desde entonces camino hacia ella.'],
      },
    ],
    exits: [side(0, 180, 'nido_extra2', 'right'), side(464, 180, 'nido_cumbre3', 'left')],
  }),
  nido_cumbre3: room('nido_cumbre3', NIDO, 'Cumbre Alta', 480, 270, {
    enemies: [{ type: 'escudo', x: 350, y: 226 }],
    pickups: [{ id: 'impulsoVertical', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'nido_cumbre2', 'right'), side(464, 180, 'nido_vuelo', 'left')],
  }),
  ciénaga_tema: room('ciénaga_tema', CIENAGA, 'Templo Sumergido', 480, 270, {
    waters: [{ x: 0, y: 200, w: 480, h: 70 }],
    enemies: [{ type: 'lanzador', x: 320, y: 160 }],
    platforms: [{ x: 300, y: 172, w: 70, h: 6 }],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_ciénaga6',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el templo sumergido.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_extra2', 'right'), side(464, 180, 'ciénaga_tema2', 'left')],
  }),
  ciénaga_tema2: room('ciénaga_tema2', CIENAGA, 'Cámara de Escudo', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    pickups: [{ id: 'escudoBrasa', x: 240, y: 224, w: 10, h: 10 }],
    npcs: [
      {
        id: 'guia_ciénaga',
        name: 'Guía de la Ciénaga',
        x: 320,
        y: 224,
        w: 12,
        h: 16,
        lines: ['El foso de lava es antiguo. No te acerques a los volcanes.'],
      },
    ],
    exits: [side(0, 180, 'ciénaga_tema', 'right'), side(464, 180, 'ciénaga_volcan', 'left')],
  }),
  desafio_arena2: room('desafio_arena2', NIDO, 'Arena de Escudos', 480, 270, {
    enemies: [
      { type: 'escudo', x: 300, y: 226 },
      { type: 'escudo', x: 400, y: 226 },
    ],
    pickups: [
      {
        id: 'relic',
        relId: 'frag_desafio',
        x: 200,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: la arena de escudos.»',
      },
    ],
    exits: [side(0, 180, 'desafio_blancos', 'right')],
  }),
  umbral_cama: room('umbral_cama', 'El Umbral', 'Cámara de la Cama', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'perseguidor', x: 300, y: 230 },
      { type: 'perseguidor', x: 400, y: 230 },
    ],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Cámara de la Cama: aquí los Tejedores dormían antes de la Apagada.»',
      },
    ],
    exits: [side(0, 180, 'umbral_taller3', 'right'), side(464, 180, 'umbral_cama2', 'left')],
  }),
  umbral_cama2: room('umbral_cama2', 'El Umbral', 'Cámara Gemela Final', 480, 270, {
    enemies: [{ type: 'arcana', x: 300, y: 120 }],
    pickups: [{ id: 'segundoAire', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«La segunda puerta nunca se cerró del todo.»',
      },
    ],
    exits: [side(0, 180, 'umbral_cama', 'right')],
  }),
  forjas_escena: room('forjas_escena', 'Forjas de Khep', 'Escena de Lava', 480, 270, {
    enemies: [
      { type: 'volcan', x: 300, y: 226 },
      { type: 'volcan', x: 400, y: 226 },
    ],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«La lava de Khep aún arde bajo la fundición.»',
      },
    ],
    exits: [side(0, 180, 'forjas_forja3', 'right'), side(464, 180, 'forjas_escena2', 'left')],
  }),
  forjas_escena2: room('forjas_escena2', 'Forjas de Khep', 'Taller del Guía', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'morsa', x: 350, y: 228 }],
    npcs: [
      {
        id: 'guia_forjas',
        name: 'Guía de Forjas',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: ['Las moras se enrollan cuando se acercan. Espera a que se desenrollen.'],
      },
    ],
    pickups: [{ id: 'brasaInfinita', x: 320, y: 224, w: 10, h: 10 }],
    exits: [side(0, 180, 'forjas_escena', 'right')],
  }),
  archivo_espectro: room('archivo_espectro', ARCHIVO, 'Pasillo Espectral', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'espectro', x: 400, y: 100 },
    ],
    pickups: [{ id: 'agarrarse', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Los espectros solo existen cuando el Archivo los recuerda.»',
      },
    ],
    exits: [side(0, 180, 'archivo_nota', 'right'), side(464, 180, 'archivo_espectro2', 'left')],
  }),
  archivo_espectro2: room('archivo_espectro2', ARCHIVO, 'Cámara de Ecos', 480, 270, {
    enemies: [
      { type: 'arcana', x: 300, y: 120 },
      { type: 'perseguidor', x: 400, y: 230 },
    ],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Ecos de nombres que el índice no pudo almacenar.»',
      },
    ],
    exits: [side(0, 180, 'archivo_espectro', 'right')],
  }),
  jardines_vivero: room('jardines_vivero', 'Jardín de Esporas', 'Vivero Mayor', 480, 270, {
    enemies: [
      { type: 'morsa', x: 300, y: 228 },
      { type: 'volcan', x: 400, y: 226 },
    ],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«El vivero mayor cría lo que el Jardín no puede controlar.»',
      },
    ],
    exits: [side(0, 180, 'jardines_ccripta2', 'right')],
  }),
  nido_vuelo: room('nido_vuelo', NIDO, 'Vuelo Alto', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'arcana', x: 400, y: 100 },
    ],
    pickups: [{ id: 'contraataque', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«En las alturas se aprende a bloquear con el filo.»',
      },
    ],
    exits: [side(0, 180, 'nido_cumbre3', 'right'), side(464, 180, 'nido_vuelo2', 'left')],
  }),
  nido_vuelo2: room('nido_vuelo2', NIDO, 'Cumbre del Viajero', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'perseguidor', x: 350, y: 230 }],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Aquí el viento no deja cantar a nadie.»',
      },
    ],
    exits: [side(0, 180, 'nido_vuelo', 'right')],
  }),
  ciénaga_volcan: room('ciénaga_volcan', CIENAGA, 'Foso de Lava', 480, 270, {
    enemies: [
      { type: 'volcan', x: 300, y: 226 },
      { type: 'morsa', x: 400, y: 228 },
    ],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«El lodo hierve donde la forja gotea.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_tema2', 'right'), side(464, 180, 'ciénaga_volcan2', 'left')],
  }),
  ciénaga_volcan2: room('ciénaga_volcan2', CIENAGA, 'Isla de Ceniza', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'arcana', x: 300, y: 120 }],
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«La ceniza también guarda nombres.»',
      },
    ],
    exits: [side(0, 180, 'ciénaga_volcan', 'right')],
  }),
  corona_madre: room('corona_madre', 'Corona Vacía', 'Trono de la Madre', 640, 270, {
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'madrevacio', x: 320, y: 140 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«La Madre del Vacío no quiere borrar: quiere recordar todo a la vez.»',
      },
    ],
    exits: [side(0, 180, 'corona_eco', 'right')],
  }),
  archivo_entrada: room('archivo_entrada', ARCHIVO, 'Portal del Archivo', 480, 270, {
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
    ],
    enemies: [{ type: 'spitter', x: 320, y: 160 }],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Archivo de Hilos: la memoria técnica tejedora. El Indexador Ciego lo cataloga todo.»',
      },
    ],
    exits: [side(0, 180, 'umbral_corredor', 'archivo'), side(464, 180, 'archivo_pasillos', 'left')],
  }),
  archivo_pasillos: room('archivo_pasillos', ARCHIVO, 'Pasillos de la Tinta', 640, 270, {
    spawns: { ...stdSpawns(640, 270), secret: { x: 600, y: 200 } },
    solids: [
      { x: 0, y: 240, w: 640, h: 30 },
      { x: 624, y: 40, w: 16, h: 60, brittle: true },
    ],
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 350, y: 172, w: 70, h: 6 },
      { x: 500, y: 110, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'bibliofago', x: 350, y: 160 },
      { type: 'restero', x: 500, y: 230 },
    ],
    exits: [
      side(0, 180, 'archivo_entrada', 'right'),
      side(624, 180, 'archivo_prohibido', 'left'),
      side(624, 40, 'archivo_secreto', 'left'),
    ],
  }),
  archivo_prohibido: room('archivo_prohibido', ARCHIVO, 'Sala Prohibida', 480, 270, {
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Oruel no murió: su nombre se rompió al hilar. El Telar aún espera un ancla.»',
      },
    ],
    pickups: [{ id: 'apegoBrasa', x: 320, y: 224, w: 10, h: 10 }],
    exits: [
      side(0, 180, 'archivo_pasillos', 'right'),
      side(464, 180, 'archivo_index', 'left', { requiresHilos: 3 }),
    ],
  }),
  archivo_secreto: room('archivo_secreto', ARCHIVO, 'Cripta de los Nombres', 480, 270, {
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Aquí se guardan los nombres que el Vacío no logró borrar.»',
      },
    ],
    pickups: [{ id: 'slot', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(464, 180, 'archivo_pasillos', 'secret'), side(0, 180, 'archivo_cripta', 'right')],
  }),
  archivo_index: room('archivo_index', ARCHIVO, 'Índice del Ciego', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    npcs: [
      {
        id: 'indexador',
        name: 'El Indexador Ciego',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'Catalogando nombres que ya no existen. Tú tienes uno, Portadora: el tuyo arde.',
          'Oruel está en el Telar. La Sombra es su sello... y tu reflejo.',
        ],
        linesAfterBoss: ['He catalogado tu final. Todavía se está escribiendo.'],
      },
    ],
    exits: [side(0, 180, 'archivo_prohibido', 'right'), side(464, 180, 'archivo_coleccion', 'left')],
  }),
  ciénaga_secreto: room('ciénaga_secreto', CIENAGA, 'Gruta Sumergida', 480, 270, {
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Aquí los Nómadas escondieron lo que no querían perder: ranuras para amuletos.»',
      },
    ],
    pickups: [{ id: 'slot', x: 240, y: 224, w: 10, h: 10 }],
    exits: [side(464, 180, 'ciénaga_aguas', 'secret'), side(0, 180, 'ciénaga_cripta', 'right')],
  }),
};

// ---------- EXPANSIÓN: MIRALLAMAS, FORJAS, JARDÍN, CORONA Y MENTE ----------
const MIRALLAMAS = 'Mirallamas';
const FORJAS = 'Forjas de Khep';
const JARDIN = 'Jardín de Esporas';
const CORONA = 'Corona Vacía';
const MENTE = 'Mente de la Sombra';

const shaftSolids = (width, height) => [
  { x: 0, y: height - 30, w: width, h: 30 },
  { x: 0, y: 0, w: 8, h: height },
  { x: width - 8, y: 0, w: 8, h: height },
];

const zigzag = (width, height) => {
  const platforms = [];
  let flip = false;
  for (let y = height - 85; y > 60; y -= 55) {
    platforms.push({ x: flip ? 190 : 300, y, w: 70, h: 6 });
    flip = !flip;
  }
  platforms.push({ x: width - 100, y: 70, w: 70, h: 6 });
  return platforms;
};

Object.assign(ROOM_DEFS_MORE, {
  // ---------- MIRALLAMAS ----------
  mirallamas_vitro: room('mirallamas_vitro', MIRALLAMAS, 'Ventanales de Cristal', 480, 270, {
    enemies: [
      { type: 'luminaria', x: 200, y: 120 },
      { type: 'luminaria', x: 350, y: 100 },
    ],
    exits: [side(0, 180, 'mirallamas_canto', 'right'), side(464, 180, 'mirallamas_oratorio', 'left')],
  }),
  mirallamas_oratorio: room('mirallamas_oratorio', MIRALLAMAS, 'Oratorio de la Luz', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'susurrante', x: 350, y: 228 }],
    lore: [
      {
        x: 200, y: 224, w: 12, h: 16,
        text: '«La Cantora afinó la catedral para que el Vacío no oyera los nombres.»',
      },
    ],
    exits: [side(0, 180, 'mirallamas_vitro', 'right'), side(464, 180, 'mirallamas_reliquario', 'left')],
  }),
  mirallamas_reliquario: room('mirallamas_reliquario', MIRALLAMAS, 'Reliquiario Ígneo', 480, 270, {
    enemies: [
      { type: 'escudo', x: 300, y: 228 },
      { type: 'centella', x: 400, y: 120 },
    ],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«Brasas de los primeros Portadores, apagadas una a una.»' },
    ],
    exits: [side(0, 180, 'mirallamas_oratorio', 'right'), side(464, 180, 'mirallamas_cupula', 'left')],
  }),
  mirallamas_cupula: room('mirallamas_cupula', MIRALLAMAS, 'Cúpula de Vitrales', 480, 540, {
    solids: shaftSolids(480, 540),
    platforms: zigzag(480, 540),
    enemies: [
      { type: 'luminaria', x: 240, y: 300 },
      { type: 'espectro', x: 240, y: 180 },
    ],
    pickups: [
      { id: 'relic', x: 390, y: 44, w: 10, h: 10, text: '«El vitral más alto mostraba un reino que ya no existe.»' },
    ],
    exits: [side(0, 420, 'mirallamas_reliquario', 'right'), side(464, 420, 'mirallamas_cristal', 'left')],
  }),
  mirallamas_cristal: room('mirallamas_cristal', MIRALLAMAS, 'Cámara del Cristal Vivo', 480, 270, {
    enemies: [
      { type: 'volcan', x: 300, y: 226 },
      { type: 'arcana', x: 400, y: 100 },
    ],
    exits: [side(0, 180, 'mirallamas_cupula', 'right'), side(464, 180, 'mirallamas_cripta', 'left')],
  }),
  mirallamas_cripta: room('mirallamas_cripta', MIRALLAMAS, 'Cripta de los Cantores', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'espectro', x: 400, y: 100 },
    ],
    lore: [
      {
        x: 200, y: 224, w: 12, h: 16,
        text: '«Aquí entonaban los nombres para que el Vacío no los devore.»',
      },
    ],
    exits: [side(0, 180, 'mirallamas_cristal', 'right'), side(464, 180, 'mirallamas_espejo', 'left')],
  }),
  mirallamas_espejo: room('mirallamas_espejo', MIRALLAMAS, 'Espejo Roto', 480, 270, {
    enemies: [{ type: 'perseguidor', x: 350, y: 228 }],
    lore: [
      {
        x: 200, y: 224, w: 12, h: 16,
        text: '«El espejo no reflejaba rostros: reflejaba juramentos rotos.»',
      },
    ],
    exits: [side(0, 180, 'mirallamas_cripta', 'right'), side(464, 180, 'mirallamas_coro', 'left')],
  }),
  mirallamas_coro: room('mirallamas_coro', MIRALLAMAS, 'Coro del Último Vitral', 480, 270, {
    enemies: [
      { type: 'arcana', x: 300, y: 100 },
      { type: 'espectro', x: 400, y: 120 },
    ],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«El último vitral guardaba la voz de la Cantora.»' },
    ],
    exits: [side(0, 180, 'mirallamas_espejo', 'right')],
  }),

  // ---------- FORJAS DE KHEP ----------
  forjas_horno: room('forjas_horno', FORJAS, 'Boca del Horno', 480, 270, {
    enemies: [
      { type: 'volcan', x: 300, y: 226 },
      { type: 'corredor', x: 400, y: 228 },
    ],
    exits: [side(0, 180, 'forjas_entrada', 'right'), side(464, 180, 'forjas_lingotes', 'left')],
  }),
  forjas_lingotes: room('forjas_lingotes', FORJAS, 'Pasillo de Lingotes', 480, 270, {
    enemies: [
      { type: 'lanzador', x: 350, y: 120 },
      { type: 'escudo', x: 250, y: 228 },
    ],
    exits: [side(0, 180, 'forjas_horno', 'right'), side(464, 180, 'forjas_abismo', 'left')],
  }),
  forjas_abismo: room('forjas_abismo', FORJAS, 'Abismo de Escarcha', 480, 540, {
    solids: shaftSolids(480, 540),
    platforms: zigzag(480, 540),
    hazards: [{ x: 200, y: 506, w: 80, h: 4 }],
    bench: { x: 60, y: 494, w: 16, h: 16 },
    enemies: [
      { type: 'centinela', x: 300, y: 480 },
      { type: 'bombero', x: 240, y: 300 },
    ],
    pickups: [
      { id: 'relic', x: 390, y: 44, w: 10, h: 10, text: '«La escarcha guarda el calor del primer horno.»' },
    ],
    exits: [side(0, 420, 'forjas_lingotes', 'right'), side(464, 420, 'forjas_sello', 'left')],
  }),
  forjas_sello: room('forjas_sello', FORJAS, 'Sello del Primer Martillo', 480, 270, {
    enemies: [{ type: 'centinela', x: 350, y: 228 }],
    pickups: [{ id: 'golpePoder', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«El Primer Martillo forjó el filo que lleva el último Portador.»',
      },
    ],
    exits: [side(0, 180, 'forjas_abismo', 'right')],
  }),

  // ---------- JARDÍN DE ESPORAS ----------
  jardines_hongo: room('jardines_hongo', JARDIN, 'Bosque de Hongos Luminosos', 480, 270, {
    enemies: [
      { type: 'esporero', x: 300, y: 226 },
      { type: 'morsa', x: 400, y: 228 },
    ],
    exits: [side(0, 180, 'jardines_entrada', 'right'), side(464, 180, 'jardines_simbiota', 'left')],
  }),
  jardines_simbiota: room('jardines_simbiota', JARDIN, 'Cámara Simbiota', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'arcana', x: 350, y: 100 },
      { type: 'volcan', x: 250, y: 226 },
    ],
    exits: [side(0, 180, 'jardines_hongo', 'right'), side(464, 180, 'jardines_laguna', 'left')],
  }),
  jardines_laguna: room('jardines_laguna', JARDIN, 'Laguna Subterránea', 480, 270, {
    enemies: [
      { type: 'nado', x: 300, y: 200 },
      { type: 'morsa', x: 400, y: 228 },
    ],
    exits: [
      side(0, 180, 'jardines_simbiota', 'right'),
      side(464, 180, 'jardines_vivero', 'left'),
      side(464, 60, 'jardines_corazon', 'left'),
    ],
  }),
  jardines_corazon: room('jardines_corazon', JARDIN, 'Corazón del Micelio', 480, 270, {
    enemies: [
      { type: 'morsa', x: 300, y: 228 },
      { type: 'espectro', x: 400, y: 120 },
    ],
    pickups: [{ id: 'rebotaje', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«El micelio recuerda cada paso que el Jardín olvidó.»',
      },
    ],
    exits: [side(0, 180, 'jardines_laguna', 'right')],
  }),

  // ---------- CORONA VACÍA ----------
  corona_velo: room('corona_velo', CORONA, 'Velo de Estrellas', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'espectro', x: 400, y: 100 },
    ],
    exits: [side(0, 180, 'corona_extra', 'right'), side(464, 180, 'corona_horo', 'left')],
  }),
  corona_horo: room('corona_horo', CORONA, 'Reloj de Arena Vacía', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'arcana', x: 350, y: 100 },
      { type: 'perseguidor', x: 250, y: 228 },
    ],
    exits: [side(0, 180, 'corona_velo', 'right'), side(464, 180, 'corona_cifrado', 'left')],
  }),
  corona_cifrado: room('corona_cifrado', CORONA, 'Cifrado del Nombre', 480, 270, {
    enemies: [
      { type: 'arcana', x: 300, y: 100 },
      { type: 'bibliofago', x: 400, y: 228 },
    ],
    lore: [
      {
        x: 200, y: 224, w: 12, h: 16,
        text: '«El Nombre verdadero de Iri está cifrado en siete hilos.»',
      },
    ],
    exits: [side(0, 180, 'corona_horo', 'right'), side(464, 180, 'corona_vacio', 'left')],
  }),
  corona_vacio: room('corona_vacio', CORONA, 'Ojo del Vacío', 480, 270, {
    enemies: [
      { type: 'volcan', x: 300, y: 226 },
      { type: 'espectro', x: 400, y: 120 },
    ],
    pickups: [
      { id: 'corazonAbsoluto', x: 240, y: 224, w: 10, h: 10 },
      { id: 'vicioVacio', x: 280, y: 224, w: 10, h: 10 },
    ],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«El Vacío no es un lugar: es el hambre entre los nombres.»',
      },
    ],
    exits: [side(0, 180, 'corona_cifrado', 'right')],
  }),

  // ---------- MENTE DE LA SOMBRA ----------
  mente_pasillo: room('mente_pasillo', MENTE, 'Pasillo de Recuerdos', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'susurrante', x: 400, y: 228 },
    ],
    exits: [side(0, 180, 'mente_sombra', 'right'), side(464, 180, 'mente_nucleo', 'left')],
  }),
  mente_nucleo: room('mente_nucleo', MENTE, 'Núcleo de la Sombra Portadora', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'arcana', x: 350, y: 100 }],
    pickups: [{ id: 'pesadilla', x: 240, y: 224, w: 10, h: 10 }],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«Cinco sellos sostienen el alma que la Sombra Portadora custodia.»',
      },
    ],
    exits: [side(0, 180, 'mente_pasillo', 'right')],
  }),
});

export const ROOM_EXIT_PATCHES = [
  { id: 'mirallamas_canto', exit: side(624, 60, 'mirallamas_vitro', 'left') },
  { id: 'forjas_entrada', exit: side(464, 60, 'forjas_horno', 'left') },
  { id: 'jardines_entrada', exit: side(464, 60, 'jardines_hongo', 'left') },
  { id: 'corona_extra', exit: side(464, 60, 'corona_velo', 'left') },
  { id: 'mente_sombra', exit: side(624, 60, 'mente_pasillo', 'left') },
  { id: 'jardines_vivero', exit: side(0, 60, 'jardines_laguna', 'right') },
];

// ---------- EXPANSIÓN 2: CIERRES DE CADENA Y NPC ----------
Object.assign(ROOM_DEFS_MORE, {
  // ---------- EL UMBRAL ----------
  umbral_fuente: room('umbral_fuente', 'El Umbral', 'Fuente de Brasas', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'restero', x: 300, y: 228 },
      { type: 'centella', x: 400, y: 120 },
    ],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«La fuente aún gotea brasa: algo la alimenta bajo las ruinas.»',
      },
    ],
    exits: [side(0, 180, 'umbral_cama2', 'right'), side(464, 180, 'umbral_jardin', 'left')],
  }),
  umbral_jardin: room('umbral_jardin', 'El Umbral', 'Jardín Seco', 480, 270, {
    enemies: [
      { type: 'restero', x: 300, y: 228 },
      { type: 'acechador', x: 400, y: 228 },
    ],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«Un jardín que olvidó el sol y aún guarda semillas de luz.»' },
    ],
    exits: [side(0, 180, 'umbral_fuente', 'right')],
  }),

  // ---------- MIRALLAMAS ----------
  mirallamas_alta: room('mirallamas_alta', MIRALLAMAS, 'Altares Altos', 480, 270, {
    enemies: [{ type: 'espectro', x: 350, y: 120 }],
    npcs: [
      {
        id: 'eco_cantora',
        name: 'Eco de la Cantora',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          '…aaah… todavía afinamos para un público que ya no existe…',
          'La Sombra Portadora guarda el alma de Oruel. Cinco sellos, Portadora.',
        ],
        linesAfterBoss: ['…la nota final se apagó… gracias, Iri…'],
      },
    ],
    exits: [side(0, 180, 'mirallamas_coro', 'right'), side(464, 180, 'mirallamas_hondo', 'left')],
  }),
  mirallamas_hondo: room('mirallamas_hondo', MIRALLAMAS, 'Hondonada Alta', 480, 270, {
    enemies: [
      { type: 'arcana', x: 300, y: 100 },
      { type: 'perseguidor', x: 400, y: 228 },
    ],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«Partituras rotate que nadie se atrevió a cantar hasta el final.»' },
    ],
    exits: [side(0, 180, 'mirallamas_alta', 'right')],
  }),

  // ---------- FORJAS DE KHEP ----------
  forjas_cumbre: room('forjas_cumbre', FORJAS, 'Cumbre de Khep', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'centinela', x: 350, y: 228 }],
    npcs: [
      {
        id: 'hermano_escarcha',
        name: 'Hermano de la Escarcha',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'El Primer Martillo ya no existe. Solo queda el filo que aprendiste a llevar.',
          'Cuando forjes tu propio camino, recuerda: la fundición también enfría.',
        ],
      },
    ],
    exits: [side(0, 180, 'forjas_sello', 'right'), side(464, 180, 'forjas_nombre', 'left')],
  }),
  forjas_nombre: room('forjas_nombre', FORJAS, 'Cámara del Nombre Forjado', 480, 270, {
    enemies: [{ type: 'volcan', x: 350, y: 226 }],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«Aquí se forjaban los nombres de los Tejedores. El tuyo quedó a medias.»' },
    ],
    exits: [side(0, 180, 'forjas_cumbre', 'right')],
  }),

  // ---------- JARDÍN DE ESPORAS ----------
  jardines_techo: room('jardines_techo', JARDIN, 'Techo de Esporas', 480, 270, {
    enemies: [
      { type: 'arcana', x: 300, y: 100 },
      { type: 'morsa', x: 400, y: 228 },
    ],
    exits: [side(0, 180, 'jardines_corazon', 'right'), side(464, 180, 'jardines_fundo', 'left')],
  }),
  jardines_fundo: room('jardines_fundo', JARDIN, 'Fundo Micelial', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [
      { type: 'morsa', x: 300, y: 228 },
      { type: 'esporero', x: 400, y: 226 },
    ],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«El fondo del micelio late como un corazón que no quiere morir.»' },
    ],
    exits: [side(0, 180, 'jardines_techo', 'right')],
  }),

  // ---------- CORONA VACÍA ----------
  corona_ojo2: room('corona_ojo2', CORONA, 'Pupila del Vacío', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'espectro', x: 400, y: 100 },
    ],
    npcs: [
      {
        id: 'vigilante_ojo',
        name: 'Vigilante del Ojo',
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        lines: [
          'Miro el Vacío para que no te mire a ti. Sigue avanzando, Portadora.',
          'Detrás de mí no hay nada. Precisamente por eso vigilo.',
        ],
      },
    ],
    exits: [side(0, 180, 'corona_vacio', 'right'), side(464, 180, 'corona_hilo', 'left'), side(464, 60, 'corona_seraph', 'left')],
  }),
  corona_hilo: room('corona_hilo', CORONA, 'Hilo Perdido', 480, 270, {
    enemies: [{ type: 'arcana', x: 350, y: 100 }],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«Un octavo Hilo que la Apagada no logró tejer.»' },
    ],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«Los Hilos de Nombre no sellan al Vacío: le enseñan a recordar.»',
      },
    ],
    exits: [side(0, 180, 'corona_ojo2', 'right')],
  }),

  // ---------- MENTE DE LA SOMBRA ----------
  mente_cara: room('mente_cara', MENTE, 'Cara de la Sombra', 480, 270, {
    enemies: [
      { type: 'espectro', x: 300, y: 120 },
      { type: 'susurrante', x: 400, y: 228 },
    ],
    exits: [side(0, 180, 'mente_nucleo', 'right'), side(464, 180, 'mente_sello', 'left')],
  }),
  mente_sello: room('mente_sello', MENTE, 'Sello Quinto', 480, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    enemies: [{ type: 'arcana', x: 350, y: 100 }],
    pickups: [
      { id: 'relic', x: 240, y: 224, w: 10, h: 10, text: '«El quinto sello está a punto de romperse. O de elegirse.»' },
    ],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«Quien debilite la Sombra Portadora Will heredar su sello… o se convertirá en él.»',
      },
    ],
    exits: [side(0, 180, 'mente_cara', 'right')],
  }),
  // ---------- JEFE OPCIONAL: SERAPH, EL DIOS ANGELICAL ----------
  corona_seraph: room('corona_seraph', CORONA, 'Trono del Serafín', 640, 270, {
    bench: { x: 60, y: 224, w: 16, h: 16 },
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
      { x: 280, y: 150, w: 80, h: 6 },
    ],
    enemies: [],
    boss: { type: 'seraph', x: 320, y: 100 },
    pickups: [
      {
        id: 'relic',
        relId: 'frag_seraph',
        x: 560,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Pluma del Dios Caído: el cielo tiene dientes.»',
      },
    ],
    lore: [
      {
        x: 200, y: 180, w: 12, h: 16,
        text: '«El Serafín guarda el trono con ocho cuchillas y ocho rayos. Su corazón es un vacío con dos ojos de oro.»',
      },
    ],
    exits: [side(0, 180, 'corona_ojo2', 'right')],
  }),
});

ROOM_EXIT_PATCHES.push(
  { id: 'umbral_cama2', exit: side(464, 60, 'umbral_fuente', 'left') },
  { id: 'mirallamas_coro', exit: side(464, 60, 'mirallamas_alta', 'left') },
  { id: 'forjas_sello', exit: side(464, 60, 'forjas_cumbre', 'left') },
  { id: 'jardines_corazon', exit: side(464, 60, 'jardines_techo', 'left') },
  { id: 'corona_vacio', exit: side(464, 60, 'corona_ojo2', 'left') },
  { id: 'mente_nucleo', exit: side(464, 60, 'mente_cara', 'left') }
);
