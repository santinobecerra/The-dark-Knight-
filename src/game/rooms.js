import { createEnemy } from './enemy.js';
import { createBoss } from './boss.js';
import { pointInRect } from '../core/math.js';
import { ROOM_DEFS_MORE, ROOM_EXIT_PATCHES } from './rooms-more.js';

export const VIEW_W = 480;
export const VIEW_H = 270;

/**
 * Datos de salas. Fase 7 expandirá esto a las 120+ habitaciones
 * de las 8 regiones con conexiones, puertas y secretos.
 *
 * Sólidos con brittle:true se rompen con el Impulso de Brasa (dash).
 * Pickups desbloquean habilidades del jugador.
 * npcs: diálogo + tienda. boss: encuentro con fases. exits con
 * requiresBoss permanecen sellados hasta derrotar al jefe de la sala.
 */
export const ROOM_DEFS = {
  umbral_entrada: {
    id: 'umbral_entrada',
    region: 'El Umbral',
    name: 'Boca de las Ruinas',
    width: 960,
    height: 270,
    spawns: {
      start: { x: 40, y: 200 },
      fromCorredor: { x: 900, y: 200 },
      fromCienaga: { x: 40, y: 200 },
    },
    solids: [
      { x: 0, y: 240, w: 960, h: 30 },
      { x: 0, y: 0, w: 8, h: 240 },
    ],
    platforms: [
      { x: 200, y: 206, w: 60, h: 6 },
      { x: 340, y: 172, w: 60, h: 6 },
      { x: 520, y: 206, w: 80, h: 6 },
      { x: 700, y: 172, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 300, y: 230 },
      { type: 'restero', x: 620, y: 230 },
      { type: 'luminaria', x: 800, y: 120 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    npcs: [
      {
        id: 'brom',
        name: 'Brom, el Herrero',
        x: 120,
        y: 224,
        w: 12,
        h: 16,
        shop: { item: 'vitality', cost: 50 },
        lines: [
          'Otra alma con brasa. Bienvenida a las ruinas, Portadora.',
          'El Vacío come nombres. Tu llama es lo único que lo detiene.',
          'Trae brasa y te vendo un Fragmento de vitalidad. 50 de brasa.',
        ],
        linesAfterBoss: [
          'Oíste al Guardián caer... El sello del este se rompió. Mirallamas te espera.',
        ],
      },
    ],
    lore: [],
    pickups: [],
    exits: [
      { x: 944, y: 180, w: 16, h: 60, to: 'umbral_corredor', spawn: 'left' },
      { x: 8, y: 180, w: 16, h: 60, to: 'ciénaga_entrada', spawn: 'right' },
    ],
  },
  umbral_corredor: {
    id: 'umbral_corredor',
    region: 'El Umbral',
    name: 'Corredor de Hilos Rotos',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 440, y: 200 },
      archivo: { x: 425, y: 54 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 120, y: 206, w: 70, h: 6 },
      { x: 280, y: 172, w: 70, h: 6 },
      { x: 380, y: 110, w: 50, h: 6 },
      { x: 420, y: 70, w: 50, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 360, y: 230 },
      { type: 'luminaria', x: 200, y: 120 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Registro del Telar: el nombre de Oruel aparece roto en todos los archivos.»',
      },
    ],
    pickups: [
      { id: 'doubleJump', x: 395, y: 92, w: 10, h: 10 },
      { id: 'nudoSangre', x: 140, y: 190, w: 10, h: 10 },
      { id: 'hilo', x: 300, y: 156, w: 10, h: 10 },
    ],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'umbral_entrada', spawn: 'fromCorredor' },
      { x: 464, y: 180, w: 16, h: 60, to: 'umbral_pozo', spawn: 'top' },
      { x: 440, y: 40, w: 16, h: 60, to: 'archivo_entrada', spawn: 'left' },
    ],
  },
  umbral_pozo: {
    id: 'umbral_pozo',
    region: 'El Umbral',
    name: 'Pozo de los Susurros',
    width: 480,
    height: 540,
    spawns: {
      top: { x: 32, y: 40 },
      fromHondonada: { x: 430, y: 480 },
      start: { x: 32, y: 40 },
    },
    solids: [
      { x: 0, y: 510, w: 480, h: 30 },
      { x: 0, y: 0, w: 8, h: 540 },
      { x: 464, y: 450, w: 16, h: 60, brittle: true },
    ],
    platforms: [
      { x: 300, y: 455, w: 70, h: 6 },
      { x: 190, y: 400, w: 70, h: 6 },
      { x: 300, y: 345, w: 70, h: 6 },
      { x: 190, y: 290, w: 70, h: 6 },
      { x: 300, y: 235, w: 70, h: 6 },
      { x: 190, y: 180, w: 70, h: 6 },
      { x: 300, y: 125, w: 70, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 200, y: 500 },
      { type: 'restero', x: 380, y: 500 },
      { type: 'luminaria', x: 240, y: 300 },
      { type: 'spitter', x: 320, y: 333 },
    ],
    bench: { x: 60, y: 494, w: 16, h: 16 },
    lore: [],
    pickups: [
      { id: 'dash', x: 420, y: 490, w: 10, h: 10 },
      { id: 'corazonBrasa', x: 200, y: 384, w: 10, h: 10 },
      { id: 'slot', x: 100, y: 494, w: 10, h: 10 },
      { id: 'hilo', x: 310, y: 329, w: 10, h: 10 },
    ],
    exits: [
      { x: 0, y: 40, w: 16, h: 60, to: 'umbral_corredor', spawn: 'right' },
      { x: 464, y: 450, w: 16, h: 60, to: 'umbral_hondonada', spawn: 'left' },
    ],
  },
  umbral_hondonada: {
    id: 'umbral_hondonada',
    region: 'El Umbral',
    name: 'Hondonada del Ancla',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 440, y: 200 },
      cripta: { x: 60, y: 120 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
      { x: 40, y: 140, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 350, y: 230 },
      { type: 'luminaria', x: 250, y: 120 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Oruel no murió: su nombre se rompió al hilar. El Telar aún espera un ancla.»',
      },
    ],
    pickups: [
      { id: 'wallJump', x: 320, y: 152, w: 10, h: 10 },
      { id: 'pasoLigero', x: 170, y: 190, w: 10, h: 10 },
    ],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'umbral_pozo', spawn: 'fromHondonada' },
      { x: 464, y: 180, w: 16, h: 60, to: 'umbral_arena', spawn: 'left' },
      { x: 40, y: 100, w: 60, h: 16, to: 'umbral_cripta', spawn: 'left' },
    ],
  },
  umbral_arena: {
    id: 'umbral_arena',
    region: 'El Umbral',
    name: 'Arena del Guardián',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      fromMirror: { x: 440, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 100, y: 190, w: 60, h: 6 },
      { x: 320, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'guardian', x: 300, y: 212 },
    bench: null,
    lore: [],
    pickups: [],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'umbral_hondonada', spawn: 'right' },
      { x: 464, y: 180, w: 16, h: 60, to: 'mirallamas_entrada', spawn: 'left', requiresBoss: true },
    ],
  },
  mirallamas_entrada: {
    id: 'mirallamas_entrada',
    region: 'Mirallamas',
    name: 'Escalinata de Cristal',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 440, y: 200 },
      nido: { x: 425, y: 70 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
      { x: 380, y: 130, w: 50, h: 6 },
      { x: 420, y: 90, w: 50, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 350, y: 230 },
      { type: 'spitter', x: 320, y: 160 },
      { type: 'luminaria', x: 200, y: 120 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Mirallamas: aquí los Tejedores quemaban cristal para hilar luz sólida. Aún se oye cantar a la Cantora de Vidrio.»',
      },
    ],
    pickups: [
      { id: 'corazaHilo', x: 320, y: 156, w: 10, h: 10 },
      { id: 'slot', x: 120, y: 224, w: 10, h: 10 },
      { id: 'hilo', x: 160, y: 190, w: 10, h: 10 },
      {
        id: 'relic',
        relId: 'frag_mirallamas',
        x: 250,
        y: 224,
        w: 10,
        h: 10,
        text: 'Reliquia: «Fragmento de nombre: el canto de la luz sólida.»',
      },
    ],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'umbral_arena', spawn: 'fromMirror' },
      { x: 464, y: 180, w: 16, h: 60, to: 'mirallamas_canto', spawn: 'left' },
      { x: 440, y: 40, w: 16, h: 60, to: 'nido_entrada', spawn: 'left' },
    ],
  },
  mirallamas_canto: {
    id: 'mirallamas_canto',
    region: 'Mirallamas',
    name: 'Catedral de la Cantora',
    width: 640,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 640, h: 30 }],
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'cantora', x: 320, y: 150 },
    bench: null,
    lore: [],
    pickups: [{ id: 'hilo', x: 560, y: 224, w: 10, h: 10 }],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'mirallamas_entrada', spawn: 'right' },
      { x: 624, y: 180, w: 16, h: 60, to: 'forjas_entrada', spawn: 'left', requiresFlag: 'cantorDefeated' },
    ],
  },
  forjas_entrada: {
    id: 'forjas_entrada',
    region: 'Forjas de Khep',
    name: 'Portón de Fundición',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 440, y: 200 },
      cumbre: { x: 420, y: 110 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
      { x: 400, y: 130, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 350, y: 230 },
      { type: 'spitter', x: 320, y: 160 },
      { type: 'acechador', x: 200, y: 100 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Forjas de Khep: aquí se forjaron las llaves de los sellos. El fuego ya no es luz: es trabajo.»',
      },
    ],
    pickups: [{ id: 'hilo', x: 320, y: 156, w: 10, h: 10 }],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'mirallamas_canto', spawn: 'right' },
      { x: 464, y: 180, w: 16, h: 60, to: 'forjas_forja', spawn: 'left' },
      { x: 400, y: 90, w: 60, h: 16, to: 'forjas_cripta', spawn: 'left' },
    ],
  },
  forjas_forja: {
    id: 'forjas_forja',
    region: 'Forjas de Khep',
    name: 'La Gran Forja',
    width: 640,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 640, h: 30 }],
    platforms: [
      { x: 100, y: 180, w: 60, h: 6 },
      { x: 480, y: 180, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'forjador', x: 400, y: 212 },
    bench: null,
    lore: [],
    pickups: [],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'forjas_entrada', spawn: 'right' },
      { x: 624, y: 180, w: 16, h: 60, to: 'jardines_entrada', spawn: 'left', requiresFlag: 'boss_forjador_khep' },
    ],
  },
  jardines_entrada: {
    id: 'jardines_entrada',
    region: 'Jardín de Esporas',
    name: 'Umbral de Esporas',
    width: 480,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 440, y: 200 },
      ccripta: { x: 420, y: 110 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 480, h: 30 }],
    platforms: [
      { x: 150, y: 206, w: 70, h: 6 },
      { x: 300, y: 172, w: 70, h: 6 },
      { x: 400, y: 130, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'restero', x: 350, y: 230 },
      { type: 'esporero', x: 320, y: 160 },
      { type: 'luminaria', x: 200, y: 120 },
    ],
    bench: { x: 60, y: 224, w: 16, h: 16 },
    lore: [
      {
        x: 200,
        y: 224,
        w: 12,
        h: 16,
        text: '«Jardín de Esporas: los hongos comieron los nombres caídos. Por eso sus frutos saben a recuerdos.»',
      },
    ],
    pickups: [
      { id: 'garraAfila', x: 170, y: 190, w: 10, h: 10 },
      { id: 'ladronBrasa', x: 320, y: 156, w: 10, h: 10 },
      { id: 'hilo', x: 250, y: 224, w: 10, h: 10 },
    ],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'forjas_forja', spawn: 'right' },
      { x: 464, y: 180, w: 16, h: 60, to: 'jardines_invernadero', spawn: 'left' },
      { x: 400, y: 90, w: 60, h: 16, to: 'jardines_ccripta', spawn: 'left' },
    ],
  },
  jardines_invernadero: {
    id: 'jardines_invernadero',
    region: 'Jardín de Esporas',
    name: 'Invernadero de Silex',
    width: 640,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 640, h: 30 }],
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'madre', x: 320, y: 140 },
    bench: null,
    lore: [],
    pickups: [{ id: 'corazonLargo', x: 560, y: 224, w: 10, h: 10 }],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'jardines_entrada', spawn: 'right' },
      { x: 624, y: 180, w: 16, h: 60, to: 'espejo_arena', spawn: 'left', requiresFlag: 'boss_madre_espora' },
    ],
  },
  corona_vacia: {
    id: 'corona_vacia',
    region: 'Corona Vacía',
    name: 'Corona Vacía — El Gran Telar',
    width: 640,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      secreto: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [
      { x: 0, y: 240, w: 640, h: 30 },
      { x: 624, y: 100, w: 16, h: 60, brittle: true },
    ],
    platforms: [
      { x: 120, y: 190, w: 60, h: 6 },
      { x: 460, y: 190, w: 60, h: 6 },
      { x: 540, y: 130, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'oruel', x: 320, y: 150 },
    bench: null,
    lore: [],
    pickups: [],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'mente_sombra', spawn: 'right' },
      { x: 624, y: 100, w: 16, h: 60, to: 'corona_secreta', spawn: 'left' },
    ],
  },
  espejo_arena: {
    id: 'espejo_arena',
    region: 'Corona Vacía',
    name: 'Arena del Espejo',
    width: 640,
    height: 270,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 640, h: 30 }],
    platforms: [
      { x: 100, y: 180, w: 60, h: 6 },
      { x: 480, y: 180, w: 60, h: 6 },
    ],
    enemies: [],
    boss: { type: 'sombra', x: 400, y: 208 },
    bench: null,
    lore: [],
    pickups: [],
    exits: [{ x: 0, y: 180, w: 16, h: 60, to: 'jardines_invernadero', spawn: 'right' }],
  },
  mente_sombra: {
    id: 'mente_sombra',
    region: 'Mente de la Sombra',
    name: 'Mente de la Sombra',
    width: 640,
    height: 270,
    mind: true,
    spawns: {
      left: { x: 32, y: 200 },
      right: { x: 600, y: 200 },
      start: { x: 32, y: 200 },
    },
    solids: [{ x: 0, y: 240, w: 640, h: 30 }],
    platforms: [
      { x: 150, y: 190, w: 60, h: 6 },
      { x: 450, y: 190, w: 60, h: 6 },
    ],
    enemies: [
      { type: 'luminaria', x: 250, y: 120 },
      { type: 'luminaria', x: 400, y: 100 },
    ],
    bench: null,
    lore: [
      {
        x: 300,
        y: 224,
        w: 12,
        h: 16,
        text: '«Susurro: eres lo que harás si absorbes su poder. Dos caminos, un mismo rostro.»',
      },
    ],
    pickups: [],
    exits: [
      { x: 0, y: 180, w: 16, h: 60, to: 'espejo_arena', spawn: 'right' },
      { x: 624, y: 180, w: 16, h: 60, to: 'corona_vacia', spawn: 'left' },
    ],
  },
};

Object.assign(ROOM_DEFS, ROOM_DEFS_MORE);
for (const patch of ROOM_EXIT_PATCHES) ROOM_DEFS[patch.id]?.exits.push(patch.exit);

export class Room {
  constructor(def) {
    this.id = def.id;
    this.region = def.region;
    this.name = def.name;
    this.width = def.width;
    this.height = def.height;
    this.spawns = def.spawns;
    this.solids = def.solids;
    this.platforms = def.platforms;
    this.bench = def.bench;
    this.npcs = def.npcs || [];
    this.lore = def.lore || [];
    this.pickups = def.pickups || [];
    this.hazards = def.hazards || [];
    this.waters = def.waters || [];
    this.mind = !!def.mind;
    this.challenge = def.challenge || null;
    this.targets = (def.targets || []).map((t) => ({ ...t, hit: false }));
    this.exits = def.exits || [];
    this.enemies = def.enemies.map((e) => createEnemy(e.type, e.x, e.y));
    this.boss = null;
    if (def.boss) {
      this.boss = createBoss(def.boss.type, def.boss.x, def.boss.y);
      this.enemies.push(this.boss);
    }
  }

  groundAt(px, py) {
    return (
      this.solids.some((r) => pointInRect(px, py, r)) ||
      this.platforms.some((r) => pointInRect(px, py, r))
    );
  }
}
