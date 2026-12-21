import test from 'node:test';
import assert from 'node:assert/strict';
import { moveBody } from '../src/game/physics.js';
import { Game } from '../src/game/game.js';

const noInput = () => ({
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  jumpPressed: false,
  attack: false,
  attackPressed: false,
  upPressed: false,
});

const step = (g, input = noInput(), frames = 1) => {
  for (let i = 0; i < frames; i++) g.update(1 / 60, input);
};

test('física: el cuerpo cae y aterriza sobre un solid', () => {
  const body = { x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 100 };
  const solids = [{ x: 0, y: 50, w: 100, h: 10 }];
  for (let i = 0; i < 60; i++) moveBody(body, solids, [], 1 / 60);
  assert.equal(body.y, 40);
  assert.equal(body.grounded, true);
  assert.equal(body.vy, 0);
});

test('física: collision horizontal detiene el cuerpo', () => {
  const body = { x: 0, y: 0, w: 10, h: 10, vx: 100, vy: 0 };
  const solids = [{ x: 50, y: 0, w: 10, h: 100 }];
  for (let i = 0; i < 60; i++) {
    body.vx = 100;
    moveBody(body, solids, [], 1 / 60);
  }
  assert.equal(body.x, 40);
  assert.equal(body.hitWall, true);
});

test('física: plataforma one-way se atraviesa hacia arriba y se aterriza hacia abajo', () => {
  const platforms = [{ x: 0, y: 50, w: 100, h: 6 }];
  const up = { x: 0, y: 100, w: 10, h: 10, vx: 0, vy: -100 };
  for (let i = 0; i < 30; i++) moveBody(up, [], platforms, 1 / 60);
  assert.equal(up.grounded, false);
  assert.equal(up.vy, -100);

  const down = { x: 0, y: 0, w: 10, h: 10, vx: 0, vy: 100 };
  for (let i = 0; i < 60; i++) moveBody(down, [], platforms, 1 / 60);
  assert.equal(down.y, 40);
  assert.equal(down.grounded, true);
});

test('física: dropThrough atraviesa la plataforma one-way', () => {
  const platforms = [{ x: 0, y: 50, w: 100, h: 6 }];
  const body = { x: 0, y: 40, w: 10, h: 10, vx: 0, vy: 100 };
  for (let i = 0; i < 30; i++) moveBody(body, [], platforms, 1 / 60, { dropThrough: true });
  assert.ok(body.y > 40);
  assert.equal(body.grounded, false);
});

test('jugador: queda en el suelo y salta con impulso negativo', () => {
  const g = new Game();
  g.player.x = 100;
  g.player.y = 224;
  step(g, noInput(), 10);
  assert.equal(g.player.grounded, true);
  assert.equal(g.player.y, 224);

  const jumpInput = { ...noInput(), jump: true, jumpPressed: true };
  g.update(1 / 60, jumpInput);
  assert.ok(g.player.vy < 0);
});

test('combate: 3 golfos derrotan a un restero y otorgan brasa', () => {
  const g = new Game();
  const e = g.room.enemies[0];
  e.speed = 0;
  g.player.x = e.x - 12;
  g.player.y = e.y;
  g.player.facing = 1;

  for (let swing = 0; swing < 3; swing++) {
    g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
    step(g, noInput(), 25);
  }

  assert.equal(e.dead, true);
  assert.ok(g.player.soul > 0);
  assert.equal(g.player.hp, g.player.maxHp);
});

test('daño: el contacto hiere al jugador y respeta la invulnerabilidad', () => {
  const g = new Game();
  const e = g.room.enemies[0];
  e.speed = 0;
  g.player.x = e.x;
  g.player.y = e.y;
  const hpBefore = g.player.hp;

  g.update(1 / 60, noInput());
  assert.equal(g.player.hp, hpBefore - e.damage);
  assert.ok(g.player.invuln > 0);

  g.update(1 / 60, noInput());
  assert.equal(g.player.hp, hpBefore - e.damage);
});

test('salas: cruzar una salida cambia de habitación', () => {
  const g = new Game();
  const exit = g.room.exits[0];
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'umbral_corredor');
});

test('habilidades: el doble salto requiere desbloqueo', () => {
  const g = new Game();
  g.player.x = 100;
  g.player.y = 224;
  step(g, noInput(), 10);

  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  step(g, { ...noInput(), jump: true }, 10);
  const vyBefore = g.player.vy;
  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.ok(g.player.vy > vyBefore, 'sin doble salto el segundo salto no reinicia el impulso');

  const g2 = new Game();
  g2.player.abilities.add('doubleJump');
  g2.player.x = 100;
  g2.player.y = 224;
  step(g2, noInput(), 10);
  g2.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  const vyFirstJump = g2.player.vy;
  step(g2, { ...noInput(), jump: true }, 10);
  g2.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.equal(g2.player.vy, vyFirstJump, 'el doble salto reinicia el impulso de salto');
});

test('pickups: tocar una reliquia desbloquea la habilidad', () => {
  const g = new Game();
  g.loadRoom('umbral_corredor', 'left');
  const pk = g.room.pickups[0];
  g.player.x = pk.x;
  g.player.y = pk.y;
  g.update(1 / 60, noInput());
  assert.ok(g.player.abilities.has('doubleJump'));
  assert.ok(g.message.includes('Habilidad'));
});

test('impulso: el dash rompe la pared quebrada y abre la ruta', () => {
  const g = new Game();
  g.loadRoom('umbral_pozo', 'fromHondonada');
  g.player.abilities.add('dash');
  g.player.x = 440;
  g.player.y = 494;
  step(g, noInput(), 5);

  const xBefore = g.player.x;
  let maxX = xBefore;
  g.update(1 / 60, { ...noInput(), right: true, dashPressed: true, dash: true });
  assert.ok(g.player.dashTimer > 0);
  maxX = Math.max(maxX, g.player.x);
  for (let i = 0; i < 20; i++) {
    g.update(1 / 60, { ...noInput(), right: true, dash: true });
    maxX = Math.max(maxX, g.player.x);
    if (g.room.id !== 'umbral_pozo') break;
  }

  assert.ok(maxX > xBefore + 10, 'el dash desplaza al jugador');
  assert.ok(g.brokenWalls.has('umbral_pozo:464,450'));
  assert.equal(g.room.id, 'umbral_hondonada');
});

test('impulso: sin desbloqueo el dash no se activa', () => {
  const g = new Game();
  g.update(1 / 60, { ...noInput(), dashPressed: true, dash: true });
  assert.equal(g.player.dashTimer, 0);
});

test('pared: el salto de pared impulse hacia el lado contrario', () => {
  const g = new Game();
  g.player.abilities.add('wallJump');
  g.player.x = 8;
  g.player.y = 100;
  g.player.vx = 0;
  g.player.vy = 0;
  step(g, { ...noInput(), left: true }, 5);
  assert.equal(g.player.hitWall, true);

  g.update(1 / 60, { ...noInput(), left: true, jump: true, jumpPressed: true });
  assert.ok(g.player.vy < 0);
  assert.ok(g.player.vx > 0);
});

test('enemigo volador: la luminaria oscila y se mueve', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const e = createEnemy('luminaria', 100, 100);
  const room = { width: 480, height: 270 };
  for (let i = 0; i < 30; i++) e.update(1 / 60, room, null);
  assert.ok(e.x !== 100 || e.y !== 100);
  assert.equal(e.hp, 2);
});

test('npc: Brom dialoga y evolve con el progreso', () => {
  const g = new Game();
  const n = g.room.npcs[0];
  g.player.x = n.x;
  g.player.y = n.y;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.ok(g.message.includes('Brom'));
  g.flags.bossDefeated = true;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.ok(g.message.includes('Mirallamas'));
});

test('tienda: Brom vende un fragmento de vitalidad por brasa', () => {
  const g = new Game();
  const n = g.room.npcs[0];
  g.player.x = n.x;
  g.player.y = n.y;
  g.player.soul = 60;
  const maxHp = g.player.maxHp;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.player.maxHp, maxHp + 1);
  assert.equal(g.player.soul, 10);
  assert.equal(g.flags.shop_brom, true);
});

test('proyectiles: el escupidor dispara y el proyectil hiere al jugador', () => {
  const g = new Game();
  g.loadRoom('mirallamas_entrada', 'left');
  const sp = g.room.enemies.find((e) => e.type === 'spitter');
  g.player.x = sp.x - 100;
  g.player.y = 224;
  let shot = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.length > 0) {
      shot = true;
      break;
    }
  }
  assert.ok(shot, 'el escupidor genera proyectiles');

  const g2 = new Game();
  g2.player.x = 100;
  g2.player.y = 224;
  const hp = g2.player.hp;
  g2.spawnProjectile(102, 230, 0, 0, 1);
  g2.update(1 / 60, noInput());
  assert.ok(g2.player.hp < hp);
});

test('jefe: el Guardián cambia de fase y su sello se rompe al morir', () => {
  const g = new Game();
  g.loadRoom('umbral_arena', 'left');
  const boss = g.room.boss;
  assert.ok(boss && boss.isBoss);

  const exit = g.room.exits.find((e) => e.requiresBoss);
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'umbral_arena', 'el sello bloquea el paso');

  boss.hp = 5;
  g.update(1 / 60, noInput());
  assert.equal(boss.phase, 2);

  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.flags.bossDefeated, true);
  assert.equal(g.room.id, 'mirallamas_entrada', 'el sello roto abre la ruta a Mirallamas');
});

test('amuletos: se obtienen, equipan y modifican estadísticas', () => {
  const g = new Game();
  g.loadRoom('umbral_corredor', 'left');
  const pk = g.room.pickups.find((p) => p.id === 'nudoSangre');
  g.player.x = pk.x;
  g.player.y = pk.y;
  g.update(1 / 60, noInput());
  assert.ok(g.player.inventory.has('nudoSangre'));

  const baseMax = g.player.maxHp;
  assert.ok(g.player.toggleEquip('nudoSangre'));
  assert.equal(g.player.attackDamage, 2);
  assert.equal(g.player.maxHp, baseMax - 1);
  g.player.toggleEquip('nudoSangre');
  assert.equal(g.player.maxHp, baseMax);
  assert.equal(g.player.attackDamage, 1);
});

test('amuletos: las ranuras limitan las combinaciones', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('nudoSangre');
  p.inventory.add('corazonBrasa');
  assert.equal(p.amuletSlots, 1);
  assert.ok(p.toggleEquip('nudoSangre'));
  assert.equal(p.toggleEquip('corazonBrasa'), false);
  assert.deepEqual(p.equipped, ['nudoSangre']);
  p.amuletSlots = 2;
  assert.ok(p.toggleEquip('corazonBrasa'));
  assert.equal(p.soulMultiplier, 1.5);
});

test('amuletos: la coraza reduce daño y el paso ligero acelera', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('corazaHilo');
  p.toggleEquip('corazaHilo');
  const hp = p.hp;
  assert.equal(p.hurt(1, p.x + 10), false);
  assert.equal(p.hp, hp);
  assert.ok(p.hurt(2, p.x + 10));
  assert.equal(p.hp, hp - 1);

  const g2 = new Game();
  const p2 = g2.player;
  p2.inventory.add('pasoLigero');
  p2.toggleEquip('pasoLigero');
  assert.ok(Math.abs(p2.speed - p2.baseSpeed * 1.2) < 0.001);
});

test('menú: I abre el amuletario y pausa el mundo', () => {
  const g = new Game();
  g.player.inventory.add('nudoSangre');
  const b = g.room.bench;
  g.player.x = b.x;
  g.player.y = b.y;
  g.update(1 / 60, { ...noInput(), down: true, downPressed: true });
  g.update(1 / 60, { ...noInput(), menuPressed: true });
  assert.equal(g.amuletMenuOpen, true);
  const x = g.player.x;
  g.update(1 / 60, { ...noInput(), right: true });
  assert.equal(g.player.x, x);
  g.update(1 / 60, { ...noInput(), menuPressed: true });
  assert.equal(g.amuletMenuOpen, false);
});

test('esquiva: el dash otorga invulnerabilidad temporal', () => {
  const g = new Game();
  g.player.abilities.add('dash');
  g.update(1 / 60, { ...noInput(), dashPressed: true, dash: true });
  assert.ok(g.player.invuln > 0);
});

test('ataque cargado: mantener X carga y soltar golpea con +1 daño', () => {
  const g = new Game();
  const e = g.room.enemies[0];
  e.speed = 0;
  g.player.x = e.x - 12;
  g.player.y = e.y;
  g.player.facing = 1;

  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  step(g, noInput(), 25);
  assert.equal(e.hp, 2, 'el golpe normal hace 1 daño');

  for (let i = 0; i < 60; i++) g.update(1 / 60, { ...noInput(), attack: true });
  assert.equal(g.player.charged, true, 'mantener el boton carga el ataque');

  g.update(1 / 60, noInput());
  assert.equal(g.player.attackCharged, true, 'soltar dispara el golpe cargado');
  step(g, noInput(), 12);
  assert.equal(e.dead, true, 'el golpe cargado hace 2 daño y remata al restero');
});

test('jefe 2: la Cantora vuela, dispara ventilos y cambia de fase', () => {
  const g = new Game();
  g.loadRoom('mirallamas_canto', 'left');
  const boss = g.room.boss;
  assert.ok(boss && boss.isBoss && boss.type === 'cantora');

  let volley = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.length >= 8) {
      volley = true;
      break;
    }
  }
  assert.ok(volley, 'la Cantora dispara un ventilo radial');

  boss.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(boss.phase, 2);
  g.update(1 / 60, noInput());
  assert.ok(
    g.room.enemies.some((e) => e.type === 'luminaria'),
    'en fase 2 invoca Luminarias'
  );
});

test('jefe 2: derrotar a la Cantora otorga fragmento de vitalidad', () => {
  const g = new Game();
  g.loadRoom('mirallamas_canto', 'left');
  const boss = g.room.boss;
  const baseMax = g.player.maxHp;
  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.flags.boss_cantora_vidrio, true);
  assert.equal(g.player.hpBonus, 1);
  assert.equal(g.player.maxHp, baseMax + 1);
});

test('acechador: oculto es intangible; al acercarse se lanza', () => {
  const g = new Game();
  g.loadRoom('forjas_entrada', 'left');
  const a = g.room.enemies.find((e) => e.type === 'acechador');
  a.stun = 999; // fuerza a permanecer oculto durante el test
  assert.equal(a.targetable, false);

  g.player.x = a.x;
  g.player.y = a.y;
  const hp = g.player.hp;
  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  step(g, noInput(), 12);
  assert.equal(g.player.hp, hp, 'oculto no hiere por contacto');
  assert.equal(a.hp, 4, 'oculto no puede ser golpeado');

  a.stun = 0;
  g.player.x = a.x;
  g.player.y = a.y;
  g.update(1 / 60, noInput());
  assert.notEqual(a.state, 'hidden', 'al acercarse el jugador emerge');
  assert.equal(a.targetable, true);
});

test('jefe 3: el Forjador genera ondas de choque al aterrizar', () => {
  const g = new Game();
  g.loadRoom('forjas_forja', 'left');
  const boss = g.room.boss;
  assert.ok(boss && boss.type === 'forjador');
  g.player.invuln = 9999;
  g.player.x = boss.x - 60;
  g.player.y = 224;

  let waves = false;
  for (let i = 0; i < 400; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.some((pr) => pr.vx !== 0 && pr.vy === 0)) {
      waves = true;
      break;
    }
  }
  assert.ok(waves, 'el impacto genera ondas laterales');

  boss.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(boss.phase, 2);
  let rain = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.some((pr) => pr.vy > 0 && pr.y < 10)) {
      rain = true;
      break;
    }
  }
  assert.ok(rain, 'en fase 2 llueve brasa desde el techo');
});

test('jefe 3: derrotar al Forjador mejora el filo permanentemente', () => {
  const g = new Game();
  g.loadRoom('forjas_forja', 'left');
  const boss = g.room.boss;
  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.flags.boss_forjador_khep, true);
  assert.equal(g.player.filoBonus, 1);
  assert.equal(g.player.attackDamage, 2);
});

test('ruta: el paso a Forjas requiere derrotar a la Cantora', () => {
  const g = new Game();
  g.loadRoom('mirallamas_canto', 'left');
  const exit = g.room.exits.find((e) => e.requiresFlag === 'cantorDefeated');
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'mirallamas_canto');

  g.flags.cantorDefeated = true;
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'forjas_entrada');
});

test('veneno: los proyectiles tóxicos envenenan y drenan vida', () => {
  const g = new Game();
  const p = g.player;
  p.x = 100;
  p.y = 224;
  g.spawnProjectile(102, 230, 0, 0, 1, true);
  g.update(1 / 60, noInput());
  assert.ok(p.poisonTimer > 0, 'el impacto aplica veneno');

  p.invuln = 9999; // aísla el drenaje del veneno del resto de enemigos
  const hp = p.hp;
  step(g, noInput(), 200);
  assert.ok(p.hp < hp, 'el veneno drena vida con el tiempo');

  const b = g.room.bench;
  p.x = b.x;
  p.y = b.y;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(p.poisonTimer, 0, 'la banca limpia el veneno');
});

test('esporero: lanza esporas venenosas en arco', () => {
  const g = new Game();
  g.loadRoom('jardines_entrada', 'left');
  g.player.invuln = 9999;
  const ex = g.room.enemies.find((e) => e.type === 'esporero');
  g.player.x = ex.x - 100;
  g.player.y = 224;
  let toxic = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.some((pr) => pr.poison)) {
      toxic = true;
      break;
    }
  }
  assert.ok(toxic);
});

test('jefe 4: Madre Espora siembra veneno, invoca y da ranura de amuleto', () => {
  const g = new Game();
  g.loadRoom('jardines_invernadero', 'left');
  const boss = g.room.boss;
  assert.ok(boss && boss.type === 'madre');
  g.player.invuln = 9999;

  let volley = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.some((pr) => pr.poison)) {
      volley = true;
      break;
    }
  }
  assert.ok(volley, 'dispara esporas venenosas');

  boss.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(boss.phase, 2);
  g.update(1 / 60, noInput());
  assert.ok(
    g.room.enemies.some((e) => e.type === 'esporero'),
    'en fase 2 invoca Esporeros'
  );

  const slots = g.player.amuletSlots;
  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.flags.boss_madre_espora, true);
  assert.equal(g.player.amuletSlots, slots + 1);
});

test('ruta: Forjas abre el Jardín al derrotar al Forjador', () => {
  const g = new Game();
  g.loadRoom('forjas_forja', 'left');
  const exit = g.room.exits.find((e) => e.requiresFlag === 'boss_forjador_khep');
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'forjas_forja');

  g.flags.boss_forjador_khep = true;
  g.player.x = exit.x + 2;
  g.player.y = exit.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'jardines_entrada');
});

test('amuletos nuevos: garra acelera, corazon amplía y ladron transforma la brasa', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('garraAfila');
  p.toggleEquip('garraAfila');
  assert.ok(Math.abs(p.attackDuration - 0.225) < 0.001);

  const g2 = new Game();
  const p2 = g2.player;
  const baseMax = p2.maxHp;
  p2.inventory.add('corazonLargo');
  p2.toggleEquip('corazonLargo');
  assert.equal(p2.maxHp, baseMax + 2);

  const g3 = new Game();
  const p3 = g3.player;
  p3.inventory.add('ladronBrasa');
  p3.toggleEquip('ladronBrasa');
  assert.equal(p3.soulMultiplier, 1.25);
  assert.equal(p3.maxSoul, 79);
});

test('mapa: todas las salidas apuntan a salas y spawns válidos', async () => {
  const { ROOM_DEFS } = await import('../src/game/rooms.js');
  for (const def of Object.values(ROOM_DEFS)) {
    for (const ex of def.exits) {
      const target = ROOM_DEFS[ex.to];
      assert.ok(target, `${def.id}: la salida hacia ${ex.to} existe`);
      assert.ok(target.spawns[ex.spawn], `${def.id}->${ex.to}: spawn ${ex.spawn} existe`);
    }
  }
});

test('mapa: cada zona tiene muchas salas', async () => {
  const { ROOM_DEFS } = await import('../src/game/rooms.js');
  const byRegion = {};
  for (const d of Object.values(ROOM_DEFS)) byRegion[d.region] = (byRegion[d.region] || 0) + 1;
  assert.ok(byRegion['Nido de Tormentas'] >= 6);
  assert.ok(byRegion['Ciénaga de Nómadas'] >= 6);
  assert.ok(Object.keys(ROOM_DEFS).length >= 23);
});

test('agua: el jugador flota con caída lenta y puede nadar hacia arriba', () => {
  const g = new Game();
  g.loadRoom('ciénaga_aguas', 'left');
  const p = g.player;
  p.x = 300;
  p.y = 200;
  p.vy = 0;
  for (let i = 0; i < 30; i++) g.update(1 / 60, noInput());
  assert.equal(p.inWater, true);
  assert.ok(p.vy <= 90, 'la caída en agua está limitada');

  g.update(1 / 60, { ...noInput(), jump: true });
  assert.ok(p.vy < 0, 'sostener salto nada hacia arriba');
});

test('espinas: el contacto con las espinas hiere al jugador', () => {
  const g = new Game();
  g.loadRoom('nido_camaras', 'left');
  const p = g.player;
  const h = g.room.hazards[0];
  p.x = h.x + 10;
  p.y = h.y - p.h;
  const hp = p.hp;
  g.update(1 / 60, noInput());
  assert.ok(p.hp < hp);
});

test('nado: el pez de la Ciénaga persigue al jugador', () => {
  const g = new Game();
  g.loadRoom('ciénaga_aguas', 'left');
  const n = g.room.enemies.find((e) => e.type === 'nado');
  g.player.x = n.x + 60;
  g.player.y = n.y;
  const x0 = n.x;
  for (let i = 0; i < 30; i++) g.update(1 / 60, noInput());
  assert.ok(Math.abs(n.x - x0) > 1 || Math.abs(n.y - 220) > 1);
});

test('npc 2: Sedge vende depósito de brasa', () => {
  const g = new Game();
  g.loadRoom('ciénaga_trueque', 'left');
  const n = g.room.npcs[0];
  g.player.x = n.x;
  g.player.y = n.y;
  g.player.soul = 70;
  const base = g.player.baseMaxSoul;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.player.baseMaxSoul, base + 20);
  assert.equal(g.player.soul, 10);
});

test('amuletos finales: depósito de brasa y corazón regenerante', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('depositoBrasa');
  p.toggleEquip('depositoBrasa');
  assert.equal(p.maxSoul, 129);

  const g2 = new Game();
  const p2 = g2.player;
  p2.hp = 2;
  p2.inventory.add('corazonRegenerante');
  p2.toggleEquip('corazonRegenerante');
  p2.invuln = 9999;
  step(g2, noInput(), 950);
  assert.ok(p2.hp > 2, 'regenera vida con el tiempo');
});

test('final I: vencer a Oruel permite absorber su poder y gobernar', () => {
  const g = new Game();
  g.loadRoom('corona_vacia', 'left');
  const boss = g.room.boss;
  assert.ok(boss.isFinalBoss);

  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.finalChoice, true);

  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.equal(g.cinematic.id, 'absorcion');
  for (let i = 0; i < 10 && g.cinematic; i++)
    g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.equal(g.ending, 'absorcion');
  assert.ok(g.flags.endings.includes('absorcion'));
});

test('final III: con 7 Hilos se puede completar el Telar', () => {
  const g = new Game();
  g.loadRoom('corona_vacia', 'left');
  for (let i = 0; i < 7; i++) g.flags[`hilo_test_${i}`] = true;
  assert.equal(g.hiloCount(), 7);

  const boss = g.room.boss;
  boss.hp = 1;
  boss.takeHit(1, 0);
  g.update(1 / 60, noInput());
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.cinematic.id, 'telar');
  for (let i = 0; i < 10 && g.cinematic; i++)
    g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.ending, 'telar');
});

test('final II: morir en la Corona hace que Oruel absorba tu poder', () => {
  const g = new Game();
  g.loadRoom('corona_vacia', 'left');
  g.player.hurt(99, 0);
  assert.equal(g.player.dead, true);
  for (let i = 0; i < 80 && !g.cinematic; i++) g.update(1 / 60, noInput());
  assert.equal(g.cinematic.id, 'vacio');
  for (let i = 0; i < 10 && g.cinematic; i++)
    g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.equal(g.ending, 'vacio');
});

test('sombra: 5 fases, sello de 10s en fase 5 e invulnerable durante el sello', () => {
  const g = new Game();
  g.loadRoom('espejo_arena', 'left');
  const b = g.room.boss;
  assert.equal(b.type, 'sombra');

  b.hp = 33;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 1);
  b.hp = 25;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 2);
  b.hp = 17;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 3);
  b.hp = 9;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 4);

  b.hp = 9;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 5);
  assert.equal(b.state, 'sellarse');
  assert.ok(b.sealTimer > 9, 'ventana de sellado de 10 segundos');

  const hp = b.hp;
  assert.equal(b.takeHit(1, 0), false);
  assert.equal(b.hp, hp, 'invulnerable durante el sellado');
});

test('sombra: entrar en su mente durante el sello permite pelear contra Oruel', () => {
  const g = new Game();
  g.loadRoom('espejo_arena', 'left');
  const b = g.room.boss;
  b.hp = 9;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(b.state, 'sellarse');

  g.player.x = b.x;
  g.player.y = b.y;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.room.id, 'mente_sombra');
  assert.equal(g.flags.entradaMente, true);

  const ex = g.room.exits.find((e) => e.to === 'corona_vacia');
  g.player.x = ex.x + 2;
  g.player.y = ex.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'corona_vacia');
});

test('sombra: si se levanta y lo matas, te conviertes en el nuevo sello (Final IV)', () => {
  const g = new Game();
  g.loadRoom('espejo_arena', 'left');
  const b = g.room.boss;
  g.player.invuln = 9999;
  b.hp = 9;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(b.state, 'sellarse');

  for (let i = 0; i < 700 && !b.roseAgain; i++) g.update(1 / 60, noInput());
  assert.equal(b.roseAgain, true, 'la ventana pasa y la Sombra se levanta');

  for (let i = 0; i < 100 && b.state !== 'stalk'; i++) g.update(1 / 60, noInput());
  assert.equal(b.state, 'stalk', 'termina de levantarse y vuelve a combatir');

  b.hp = 1;
  b.takeHit(1, 0);
  assert.equal(b.dead, true);
  g.update(1 / 60, noInput());
  assert.equal(g.cinematic.id, 'sello');
  for (let i = 0; i < 10 && g.cinematic; i++)
    g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.equal(g.ending, 'sello');
});

test('bancas: estar sentado permite abrir el amuletario y equiparse', () => {
  const g = new Game();
  const b = g.room.bench;
  g.player.x = b.x;
  g.player.y = b.y;
  g.player.inventory.add('nudoSangre');

  g.update(1 / 60, { ...noInput(), down: true, downPressed: true });
  assert.equal(g.player.sitting, true);

  g.update(1 / 60, { ...noInput(), menuPressed: true });
  assert.equal(g.amuletMenuOpen, true, 'sentado sí puede abrir el amuletario');

  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.deepEqual(g.player.equipped, ['nudoSangre']);

  g.update(1 / 60, { ...noInput(), menuPressed: true });
  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.equal(g.player.sitting, false, 'saltar te levanta de la banca');
});

test('bancas: fuera de una banca no se pueden equipar amuletos', () => {
  const g = new Game();
  g.player.x = 400;
  g.player.y = 224;
  g.update(1 / 60, { ...noInput(), menuPressed: true });
  assert.equal(g.amuletMenuOpen, false);
  assert.ok(g.message.includes('banca'));
});

test('guardado: descansar guarda la partida y al recargar se restaura', () => {
  const store = {};
  globalThis.localStorage = {
    getItem: (k) => store[k] || null,
    setItem: (k, v) => {
      store[k] = v;
    },
  };
  try {
    const g = new Game();
    const b = g.room.bench;
    g.player.x = b.x;
    g.player.y = b.y;
    g.player.soul = 50;
    g.player.abilities.add('dash');
    g.player.inventory.add('nudoSangre');
    g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
    assert.equal(g.checkpoint.x, b.x);

    const g2 = new Game();
    assert.equal(g2.player.soul, 50);
    assert.ok(g2.player.abilities.has('dash'));
    assert.ok(g2.player.inventory.has('nudoSangre'));
    assert.equal(g2.room.id, 'umbral_entrada');
    assert.equal(g2.player.x, b.x, 'recarga en la banca guardada');
  } finally {
    delete globalThis.localStorage;
  }
});

test('tinta: el bibliófago aplica debuff de velocidad y la banca lo limpia', () => {
  const g = new Game();
  g.loadRoom('archivo_pasillos', 'left');
  const p = g.player;
  p.x = 100;
  p.y = 224;
  g.spawnProjectile(102, 230, 0, 0, 1, false, true);
  g.update(1 / 60, noInput());
  assert.ok(p.tintaTimer > 0);
  assert.ok(Math.abs(p.speed - p.baseSpeed * 0.5) < 0.001, 'la tinta reduce la velocidad a la mitad');

  g.loadRoom('archivo_entrada', 'left');
  const b = g.room.bench;
  g.player.x = b.x;
  g.player.y = b.y;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.player.tintaTimer, 0);
});

test('archivo: la sala del índice exige 3 Hilos de Nombre', () => {
  const g = new Game();
  g.loadRoom('archivo_prohibido', 'left');
  const ex = g.room.exits.find((e) => e.requiresHilos === 3);
  g.player.x = ex.x + 2;
  g.player.y = ex.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'archivo_prohibido');

  for (let i = 0; i < 3; i++) g.flags[`hilo_test_${i}`] = true;
  g.player.x = ex.x + 2;
  g.player.y = ex.y + 10;
  g.update(1 / 60, noInput());
  assert.equal(g.room.id, 'archivo_index');
});

test('amuleto apego: al morir conservas la mitad de la brasa', () => {
  const g = new Game();
  const p = g.player;
  p.soul = 50;
  p.respawn(0, 0);
  assert.equal(p.soul, 0);

  const g2 = new Game();
  const p2 = g2.player;
  p2.soul = 50;
  p2.inventory.add('apegoBrasa');
  p2.toggleEquip('apegoBrasa');
  p2.respawn(0, 0);
  assert.equal(p2.soul, 25);
});

test('npc 3: el Indexador Ciego dialoga', () => {
  const g = new Game();
  g.loadRoom('archivo_index', 'left');
  const n = g.room.npcs[0];
  g.player.x = n.x;
  g.player.y = n.y;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.ok(g.message.includes('Indexador'));
});

test('habilidad corte ascendente: golpear hacia arriba con Arriba + X', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('corteAscendente');
  p.x = 100;
  p.y = 224;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true, attack: true, attackPressed: true });
  step(g, noInput(), 6);
  const box = p.attackBox;
  assert.ok(box, 'hay golpe activo');
  assert.ok(box.y + box.h <= p.y + 2, 'el golpe está por encima del jugador');
});

test('habilidad ráfaga: cuesta 10 brasa y el projétil hiere enemigos', () => {
  const g = new Game();
  const p = g.player;
  p.x = 100;
  p.y = 224;
  g.update(1 / 60, { ...noInput(), abilityPressed: true, ability: true });
  assert.equal(g.projectiles.length, 0, 'sin habilidad no se lanza');

  p.abilities.add('rafagaBrasa');
  p.soul = 50;
  const e = g.room.enemies[0];
  e.speed = 0;
  e.x = 150;
  e.y = 224;
  p.facing = 1;
  g.update(1 / 60, { ...noInput(), abilityPressed: true, ability: true });
  assert.equal(p.soul, 40, 'cuesta 10 de brasa');
  assert.ok(g.projectiles.some((pr) => pr.friendly));

  const hp = e.hp;
  for (let i = 0; i < 30; i++) g.update(1 / 60, noInput());
  assert.ok(e.hp < hp || e.dead, 'la ráfaga daña al enemigo');
});

test('habilidad salto triplo: permite un tercer salto', () => {
  const g = new Game();
  const p = g.player;
  p.x = 100;
  p.y = 224;
  p.abilities.add('doubleJump');
  p.abilities.add('saltoTriple');
  step(g, noInput(), 10);

  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  const vy1 = p.vy;
  step(g, { ...noInput(), jump: true }, 10);
  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.equal(p.vy, vy1, 'segundo salto');
  step(g, { ...noInput(), jump: true }, 10);
  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.equal(p.vy, vy1, 'tercer salto con Salto Triplo');
});

test('amuletos nuevos: uroboros, pesadumbre y corazón gemelo', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('uroboros');
  p.toggleEquip('uroboros');
  assert.equal(p.soulOnKillBonus, 10);

  const g2 = new Game();
  const p2 = g2.player;
  p2.inventory.add('pesadumbre');
  p2.toggleEquip('pesadumbre');
  assert.equal(p2.attackDamage, 2);
  assert.ok(Math.abs(p2.speed - p2.baseSpeed * 0.9) < 0.001);

  const g3 = new Game();
  const p3 = g3.player;
  const base = p3.maxHp;
  p3.inventory.add('corazonGemelo');
  p3.toggleEquip('corazonGemelo');
  assert.equal(p3.maxHp, base + 1);
});

test('reliquias: se recogen y se cuentan', () => {
  const g = new Game();
  g.loadRoom('nido_cripta', 'left');
  const pk = g.room.pickups.find((p) => p.id === 'relic');
  g.player.x = pk.x;
  g.player.y = pk.y;
  g.update(1 / 60, noInput());
  assert.equal(g.relicCount(), 1);
  assert.ok(g.message.includes('Reliquia'));
});

test('jefes opcionales: Coleccionista invoca en fase 2 y da ranura', () => {
  const g = new Game();
  g.loadRoom('archivo_coleccion', 'left');
  const b = g.room.boss;
  assert.equal(b.type, 'coleccionista');
  assert.equal(b.optional, true);

  b.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 2);
  g.update(1 / 60, noInput());
  assert.ok(g.room.enemies.some((e) => e.type === 'bibliofago'));

  const slots = g.player.amuletSlots;
  b.hp = 1;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.player.amuletSlots, slots + 1);
});

test('jefe opcional: Titán de Lodo genera ondas y da vitalidad', () => {
  const g = new Game();
  g.loadRoom('ciénaga_titan', 'left');
  const b = g.room.boss;
  assert.equal(b.type, 'titan');
  g.player.invuln = 9999;
  g.player.x = b.x - 80;
  g.player.y = 224;

  let waves = false;
  for (let i = 0; i < 400; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.some((pr) => pr.vx !== 0 && pr.vy === 0)) {
      waves = true;
      break;
    }
  }
  assert.ok(waves, 'el Titán genera ondas de choque');

  b.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(b.phase, 2);
  g.update(1 / 60, noInput());
  assert.ok(g.room.enemies.some((e) => e.type === 'nado'));

  const baseMax = g.player.maxHp;
  b.hp = 1;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.equal(g.player.maxHp, baseMax + 1);
});

test('susurrante: parpadea junto al jugador', () => {
  const g = new Game();
  g.loadRoom('nido_guardia', 'left');
  const s = g.room.enemies.find((e) => e.type === 'susurrante');
  g.player.x = 100;
  g.player.y = 224;
  const x0 = s.x;
  for (let i = 0; i < 200; i++) g.update(1 / 60, noInput());
  assert.ok(Math.abs(s.x - x0) > 1 || Math.abs(s.y - 120) > 1);
});

test('amuletos titanio y brisa: vida y velocidad con tradeoff', () => {
  const g = new Game();
  const p = g.player;
  const baseMax = p.maxHp;
  p.inventory.add('corazonTitanio');
  p.toggleEquip('corazonTitanio');
  assert.equal(p.maxHp, baseMax + 2);
  assert.ok(Math.abs(p.speed - p.baseSpeed * 0.9) < 0.001);

  const g2 = new Game();
  const p2 = g2.player;
  const base2 = p2.maxHp;
  p2.inventory.add('brisaRapida');
  p2.toggleEquip('brisaRapida');
  assert.equal(p2.maxHp, base2 - 1);
  assert.ok(Math.abs(p2.speed - p2.baseSpeed * 1.1) < 0.001);
});

test('audio: el módulo es seguro sin WebAudio (node)', async () => {
  const audio = await import('../src/core/audio.js');
  audio.initAudio();
  audio.SFX.jump();
  audio.SFX.pickup();
  audio.playMusicRegion('El Umbral');
  audio.setMuted(true);
  assert.equal(audio.isMuted(), true);
  audio.setMuted(false);
});

test('habilidad golpe de poder: Abajo + X en el suelo da área ancha y +1 daño', () => {
  const g = new Game();
  const p = g.player;
  p.x = 100;
  p.y = 224;
  step(g, noInput(), 10);
  p.abilities.add('golpePoder');
  g.update(1 / 60, { ...noInput(), down: true, downPressed: true, attack: true, attackPressed: true });
  step(g, noInput(), 8);
  const box = p.attackBox;
  assert.ok(box && box.w >= 24, 'área ancha');
  assert.ok(p.attackDamage >= 2, '+1 daño por golpe de poder');
});

test('habilidad desliz: permite pasar por un conducto bajo', () => {
  const g = new Game();
  g.loadRoom('nido_conducto', 'left');
  const p = g.player;
  p.x = 180;
  p.y = 224;
  step(g, noInput(), 10);

  // sin habilidad el dash choca contra el techo bajo
  g.update(1 / 60, { ...noInput(), right: true, dashPressed: true, dash: true });
  step(g, { ...noInput(), right: true, dash: true }, 30);
  assert.ok(p.x <= 190, 'sin desliz no pasa');

  // con desliz se desliza por debajo
  p.abilities.add('desliz');
  p.x = 180;
  p.y = 224;
  p.h = 16;
  p.vx = 0;
  p.vy = 0;
  step(g, noInput(), 10);
  g.update(1 / 60, { ...noInput(), right: true, down: true, downPressed: true, dashPressed: true, dash: true });
  assert.equal(p.sliding, true);
  assert.equal(p.h, 8);
  let maxX = p.x;
  for (let i = 0; i < 120; i++) {
    g.update(1 / 60, { ...noInput(), right: true });
    maxX = Math.max(maxX, p.x);
    if (g.room.id !== 'nido_conducto') break;
  }
  assert.ok(maxX > 400 || g.room.id === 'nido_extra', 'el desliz atraviesa el conducto');
});

test('enemigos nuevos: Corredor embiste y Bombero explota', () => {
  const g = new Game();
  g.loadRoom('umbral_final', 'left');
  const c = g.room.enemies.find((e) => e.type === 'corredor');
  g.player.x = c.x - 100;
  g.player.y = 224;
  let dashed = false;
  for (let i = 0; i < 200; i++) {
    g.update(1 / 60, noInput());
    if (Math.abs(c.vx) > 100) {
      dashed = true;
      break;
    }
  }
  assert.ok(dashed, 'el Corredor embiste rápido');

  const g2 = new Game();
  g2.loadRoom('ciénaga_final', 'left');
  const b = g2.room.enemies.find((e) => e.type === 'bombero');
  g2.player.x = b.x - 30;
  g2.player.y = 224;
  g2.player.invuln = 9999;
  for (let i = 0; i < 120; i++) g2.update(1 / 60, noInput());
  assert.equal(b.dead, true, 'el Bombero explota');
  assert.ok(g2.projectiles.length > 0 || g2.player.invuln > 0);
});

test('jefe secreto: Vacío Menor da el amuleto Vicio del Vacío', () => {
  const g = new Game();
  g.loadRoom('corona_secreta', 'left');
  const b = g.room.boss;
  assert.equal(b.type, 'vaciomenor');
  assert.equal(b.secret, true);
  b.hp = 1;
  b.takeHit(1, 0);
  g.update(1 / 60, noInput());
  assert.ok(g.player.inventory.has('vicioVacio'));

  const p = g.player;
  p.toggleEquip('vicioVacio');
  const hp = p.hp;
  p.invuln = 0;
  p.hurt(1, p.x + 10);
  assert.equal(p.hp, hp - 2, 'el amuleto aumenta el daño recibido');
});

test('desafío: arena por ondas completa y da recompensa', () => {
  const g = new Game();
  g.loadRoom('desafio_arena', 'left');
  const altar = g.room.challenge.altar;
  g.player.x = altar.x;
  g.player.y = altar.y;
  g.player.invuln = 9999;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.ok(g.challengeState, 'el desafío inicia');
  assert.equal(g.challengeState.wave, 0);

  for (let wave = 0; wave < 3; wave++) {
    for (const e of g.room.enemies) if (e.challenge) e.dead = true;
    g.update(1 / 60, noInput());
  }
  assert.equal(g.flags.challenge_desafio_arena, true, 'desafío completado');
  assert.ok(g.player.inventory.has('pesadilla'), 'recompensa de amuleto');
});

test('minijuego: los blancos se golpean y dan brasa', () => {
  const g = new Game();
  g.loadRoom('desafio_blancos', 'left');
  const p = g.player;
  const targets = g.room.targets;
  for (const t of targets.slice(0, -1)) t.hit = true;
  const last = targets[targets.length - 1];
  p.x = last.x - 12;
  p.y = last.y;
  p.facing = 1;
  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  step(g, noInput(), 8);
  assert.ok(last.hit, 'el blanco es golpeado');
  assert.equal(g.flags.blancos_desafio_blancos, true);
  assert.ok(p.soul >= 50);
});

test('npc herrera: vende mejoras de filo', () => {
  const g = new Game();
  g.loadRoom('umbral_extra', 'left');
  const n = g.room.npcs[0];
  g.player.x = n.x;
  g.player.y = n.y;
  g.player.soul = 100;
  g.update(1 / 60, { ...noInput(), up: true, upPressed: true });
  assert.equal(g.player.filoBonus, 1);
  assert.equal(g.player.soul, 20);
});

test('centella: telegrafía y se lanza en picado', () => {
  const g = new Game();
  g.loadRoom('umbral_extra', 'left');
  const c = g.room.enemies.find((e) => e.type === 'centella');
  g.player.x = c.x - 60;
  g.player.y = 224;
  let dived = false;
  for (let i = 0; i < 300; i++) {
    g.update(1 / 60, noInput());
    if (c.state === 'dive' && Math.hypot(c.vx, c.vy) > 200) {
      dived = true;
      break;
    }
  }
  assert.ok(dived);
});

test('amuletos brisa eterna y pesadilla', () => {
  const g = new Game();
  const p = g.player;
  p.inventory.add('brisaEterna');
  p.toggleEquip('brisaEterna');
  assert.equal(p.maxSoul, 119);
  assert.equal(p.soulMultiplier, 1.1);

  const g2 = new Game();
  const p2 = g2.player;
  const baseMax = p2.maxHp;
  p2.inventory.add('pesadilla');
  p2.toggleEquip('pesadilla');
  assert.equal(p2.attackDamage, 3);
  assert.equal(p2.maxHp, baseMax - 2);
});

test('habilidad impulso vertical: Arriba + dash impulsa hacia arriba', () => {
  const g = new Game();
  const p = g.player;
  p.x = 100;
  p.y = 224;
  p.abilities.add('impulsoVertical');
  step(g, noInput(), 10);
  g.update(1 / 60, { ...noInput(), up: true, dashPressed: true, dash: true });
  assert.ok(p.vy < 0 || p.verticalTimer > 0);
  assert.ok(p.vy < -100, 'impulso vertical hacia arriba');
});

test('habilidad curación: gasta 30 brasa y cura 1 vida', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('curacion');
  p.soul = 100;
  p.hp = 3;
  g.update(1 / 60, { ...noInput(), healPressed: true, heal: true });
  assert.equal(p.hp, 4);
  assert.equal(p.soul, 70);
  assert.ok(p.healCooldown > 0);
});

test('habilidad golpe giratorio: área 360 y costo de brasa', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('golpeGiratorio');
  p.soul = 50;
  p.x = 100;
  p.y = 224;
  g.update(1 / 60, { ...noInput(), abilityPressed: true, ability: true });
  assert.equal(p.soul, 35);
  step(g, noInput(), 6);
  const box = p.attackBox;
  assert.ok(box && box.w >= 30, 'área circular amplia');
});

test('enemigo escudo: bloquea golpes frontales débiles', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const e = createEnemy('escudo', 100, 100);
  e.facing = 1;
  const hp = e.hp;
  assert.equal(e.takeHit(1, 120), false, 'golpe frontal de 1 daño bloqueado');
  assert.equal(e.hp, hp);
  assert.ok(e.takeHit(1, 90), 'golpe por la espalda hace daño');
  assert.equal(e.hp, hp - 1);
});

test('enemigos lanzador y centinela disparan', () => {
  const g = new Game();
  g.loadRoom('forjas_forja2', 'left');
  g.player.invuln = 9999;
  g.player.x = 100;
  g.player.y = 224;
  let shots = 0;
  for (let i = 0; i < 250; i++) {
    g.update(1 / 60, noInput());
    shots = Math.max(shots, g.projectiles.length);
  }
  assert.ok(shots > 0, 'los enemigos artilleros disparan');
});

test('jefes secretos: Tejedora Rota y Oruel Joven', () => {
  const g = new Game();
  g.loadRoom('archivo_tejedora', 'left');
  const t = g.room.boss;
  assert.equal(t.type, 'tejedora');
  g.player.invuln = 9999;
  let spiral = false;
  for (let i = 0; i < 120; i++) {
    g.update(1 / 60, noInput());
    if (g.projectiles.length >= 2) {
      spiral = true;
      break;
    }
  }
  assert.ok(spiral, 'la Tejedora teje projétiles en espiral');
  t.hp = 10;
  g.update(1 / 60, noInput());
  assert.equal(t.phase, 2);
  g.update(1 / 60, noInput());
  assert.ok(g.room.enemies.some((e) => e.type === 'bibliofago'));

  const g2 = new Game();
  g2.loadRoom('corona_eco', 'left');
  const o = g2.room.boss;
  assert.equal(o.type, 'orueljoven');
  g2.player.invuln = 9999;
  let dashed = false;
  for (let i = 0; i < 200; i++) {
    g2.update(1 / 60, noInput());
    if (o.state === 'dash' && Math.abs(o.vx) > 200) {
      dashed = true;
      break;
    }
  }
  assert.ok(dashed, 'Oruel Joven embiste');
});

test('amuletos nuevos: frágil, escudo de brasa, escudo e renacentista', () => {
  const g = new Game();
  const p = g.player;
  const baseMax = p.maxHp;
  p.inventory.add('corazonFragil');
  p.toggleEquip('corazonFragil');
  assert.equal(p.attackDamage, 4);
  assert.equal(p.maxHp, baseMax - 3);

  const g2 = new Game();
  const p2 = g2.player;
  p2.abilities.add('rafagaBrasa');
  p2.inventory.add('escudoBrasa');
  p2.toggleEquip('escudoBrasa');
  p2.soul = 50;
  g2.update(1 / 60, { ...noInput(), abilityPressed: true, ability: true });
  assert.equal(p2.soul, 45, 'la ráfaga cuesta 5 con el amuleto');

  const g3 = new Game();
  const p3 = g3.player;
  p3.inventory.add('corazonEscudo');
  p3.toggleEquip('corazonEscudo');
  p3.hurt(1, p3.x + 10);
  assert.ok(p3.invuln >= 1.5, 'invulnerabilidad extendida');

  const g4 = new Game();
  const p4 = g4.player;
  p4.hp = 2;
  p4.inventory.add('corazonRenacentista');
  p4.toggleEquip('corazonRenacentista');
  p4.invuln = 9999;
  step(g4, noInput(), 500);
  assert.ok(p4.hp > 2, 'regeneración más rápida');
});

test('descanso: la banca cura y define checkpoint', () => {
  const g = new Game();
  g.player.hp = 2;
  const b = g.room.bench;
  g.player.x = b.x;
  g.player.y = b.y;
  g.update(1 / 60, { ...noInput(), upPressed: true, up: true });
  assert.equal(g.player.hp, g.player.maxHp);
  assert.equal(g.checkpoint.room, 'umbral_entrada');
});

test('movimiento: agarre de saliente suspende la caída en el borde de una plataforma', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('agarrarse');
  p.grounded = false;
  p.vy = 60;
  g.room.platforms.push({ x: p.x + p.w, y: p.y + p.h, w: 60, h: 6 });
  g.update(1 / 60, { ...noInput(), right: true });
  assert.ok(p.hanging, 'el jugador quedó colgado del saliente');
  assert.equal(p.vy, 0);
});

test('combate: el contratque abre ventana de paro y convierte el daño en contraataque', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('contraataque');
  g.update(1 / 60, { ...noInput(), attackPressed: true, attack: true });
  assert.ok(p.parryTimer > 0, 'ventana de paro activa');
  p.invuln = 0;
  const hp = p.hp;
  assert.equal(p.hurt(1, p.x + 30), false);
  assert.equal(p.hp, hp, 'no recibe daño');
  assert.ok(p.counterRequested, 'se solicita el contratque');
});

test('rebotaje: golpear un blanco hacia abajo impulsor al jugador', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('rebotaje');
  p.grounded = false;
  p.swingDuration = 0.3;
  p.attackTimer = 0.18;
  p.attackDot = true;
  p.vy = 80;
  const t = { x: p.x - 10, y: p.y + p.h, w: p.w + 20, h: 24, hit: false };
  g.room.targets.push(t);
  g.update(1 / 60, noInput());
  assert.ok(t.hit, 'el blanco fue golpeado');
  assert.equal(p.vy, -260, 'rebote hacia arriba');
});

test('rebotaje: el golpe hacia abajo daña al enemigo y rebota', () => {
  const g = new Game();
  const p = g.player;
  p.invuln = 9999;
  p.grounded = false;
  p.swingDuration = 0.3;
  p.attackTimer = 0.18;
  p.attackDot = true;
  const e = g.room.enemies[0];
  e.x = p.x;
  e.y = p.y + p.h;
  const hp = e.hp;
  g.update(1 / 60, noInput());
  assert.ok(e.hp < hp || e.dead, 'enemigo dañado');
  assert.equal(p.vy, -220);
});

test('enemigos nuevos: volcan erupciona tres proyectiles cerca del jugador', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const g = new Game();
  const e = createEnemy('volcan', g.player.x + 40, g.player.y);
  e.eruptTimer = 0.01;
  e.update(1 / 60, g.room, g.player, g);
  assert.equal(g.projectiles.length, 3);
});

test('enemigos nuevos: spectre alterna entre material y etéreo', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const g = new Game();
  const e = createEnemy('espectro', 100, 100);
  assert.equal(e.targetable, true);
  e.cycle = 3.1;
  e.update(1 / 60, g.room, g.player);
  assert.equal(e.material, false);
  assert.equal(e.targetable, false);
});

test('enemigos nuevos: perseguidor corre hacia el jugador', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const g = new Game();
  const e = createEnemy('perseguidor', 300, g.player.y);
  e.update(1 / 60, g.room, g.player);
  assert.ok(e.vx < 0, 'se dirige hacia la izquierda');
});

test('enemigos nuevos: arcana dispara un abanico radial de cuatro projétiles', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const g = new Game();
  const e = createEnemy('arcana', g.player.x + 50, g.player.y);
  e.shootTimer = 0.01;
  e.update(1 / 60, g.room, g.player, g);
  assert.equal(g.projectiles.length, 4);
});

test('enemigos nuevos: morsa se enrolla al acercarse el jugador', async () => {
  const { createEnemy } = await import('../src/game/enemy.js');
  const g = new Game();
  const e = createEnemy('morsa', g.player.x + 30, g.player.y);
  e.update(1 / 60, g.room, g.player);
  assert.equal(e.state, 'roll');
  assert.equal(e.targetable, false);
});

test('jefe opcional: la Madre del Vacío cambia de fase, combine ataques e invoca espectros', async () => {
  const { createBoss } = await import('../src/game/boss.js');
  const g = new Game();
  const b = createBoss('madrevacio', 200, 100);
  g.room.boss = b;
  b.hp = 20;
  b.radialTimer = 0.01;
  b.rainTimer = 0.01;
  b.update(1 / 60, g.room, g.player, g);
  assert.equal(b.phase, 2);
  assert.ok(g.projectiles.length >= 12, 'abanico radial más lluvia de projétiles');
  b.hp = 10;
  b.update(1 / 60, g.room, g.player, g);
  assert.equal(b.phase, 3);
  assert.ok(g.room.enemies.some((e) => e.type === 'espectro'), 'invoca espectros');
  b.takeHit(99);
  assert.ok(b.dead);
});

test('amuletos finales: corazon Absoluto aumenta el daño', () => {
  const g = new Game();
  const p = g.player;
  const base = p.attackDamage;
  p.inventory.add('corazonAbsoluto');
  p.toggleEquip('corazonAbsoluto');
  assert.equal(p.attackDamage, base + 1);
});

test('amuletos finales: brisa Infinita hace gratuita la ráfaga de brasa', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('rafagaBrasa');
  p.inventory.add('brasaInfinita');
  p.toggleEquip('brasaInfinita');
  p.soul = 50;
  g.update(1 / 60, { ...noInput(), abilityPressed: true, ability: true });
  assert.equal(p.soul, 50, 'la ráfaga no consume brasa');
});

test('amuletos finales: segundo Aire reinicia el impulso tras el doble salto', () => {
  const g = new Game();
  const p = g.player;
  p.abilities.add('doubleJump');
  p.inventory.add('segundoAire');
  p.toggleEquip('segundoAire');
  p.grounded = false;
  p.jumpsUsed = 1;
  p.vy = 0;
  p.dashCooldown = 1;
  g.update(1 / 60, { ...noInput(), jump: true, jumpPressed: true });
  assert.equal(p.jumpsUsed, 2);
  assert.equal(p.dashCooldown, 0, 'el impulso se reinicia');
});

test('mapa: todas las salas cargan y simulan sin errores', async () => {
  const { ROOM_DEFS } = await import('../src/game/rooms.js');
  const g = new Game();
  for (const def of Object.values(ROOM_DEFS)) {
    const spawn = Object.keys(def.spawns)[0];
    g.loadRoom(def.id, spawn);
    step(g, noInput(), 5);
    assert.equal(g.room.id, def.id, `${def.id} cargó correctamente`);
  }
});

test('progresión: las habilidades y amuletos clave tienen punto de obtención', async () => {
  const { ROOM_DEFS } = await import('../src/game/rooms.js');
  const { AMULETS } = await import('../src/game/amulets.js');
  const { ABILITY_NAMES } = await import('../src/game/player.js');
  const placed = new Set();
  for (const d of Object.values(ROOM_DEFS)) for (const pk of d.pickups) placed.add(pk.id);
  for (const id of Object.keys(ABILITY_NAMES)) {
    assert.ok(placed.has(id), `habilidad ${id} obtenible en el mapa`);
  }
  for (const id of Object.keys(AMULETS)) {
    assert.ok(placed.has(id), `amuleto ${id} obtenible en el mapa`);
  }
});

test('jefe Seraph: lanza ocho cuchillas con trayectorias curvadas', () => {
  const g = new Game();
  g.loadRoom('corona_seraph', 'left');
  const b = g.room.boss;
  g.player.invuln = 9999;
  b.warningTimer = 999;
  b.horizontalBeamTimer = 999;
  b.homingOrbTimer = 999;
  b.curvedKnifeTimer = 0;
  g.update(1 / 60, noInput());
  const knives = g.projectiles.filter((pr) => pr.shape === 'knife');
  assert.equal(knives.length, 8);
  const velocities = knives.map((pr) => [pr.vx, pr.vy]);
  b.curvedKnifeTimer = 999;
  g.update(1 / 60, noInput());
  knives.forEach((pr, i) => {
    assert.ok(pr.vx !== velocities[i][0] || pr.vy !== velocities[i][1]);
  });
});

test('jefe Seraph: ocho advertencias se transforman en rayos durante cinco segundos', () => {
  const g = new Game();
  g.loadRoom('corona_seraph', 'left');
  const b = g.room.boss;
  g.player.invuln = 9999;
  b.curvedKnifeTimer = 999;
  b.horizontalBeamTimer = 999;
  b.homingOrbTimer = 999;
  b.warningTimer = 0;
  g.update(1 / 60, noInput());
  assert.equal(b.warningPhase, 'warning');
  assert.equal(b.warningLines.length, 8);
  b.warningPhaseTimer = 0;
  g.update(1 / 60, noInput());
  assert.equal(b.warningPhase, 'active');
  assert.equal(b.warningPhaseTimer, 5);
  assert.ok(b.warningLines.every((line) => line.visible));
  const line = b.warningLines[0];
  const previous = { x: line.x, y: line.y };
  line.timer = 0;
  b.warningPhaseTimer = 4;
  b.updateWarning(1 / 60, g.room, g.player);
  assert.equal(line.visible, false);
  assert.ok(line.x !== previous.x || line.y !== previous.y);
});

test('jefe Seraph: el rayo horizontal se desplaza por la arena', () => {
  const g = new Game();
  g.loadRoom('corona_seraph', 'left');
  const b = g.room.boss;
  g.player.invuln = 9999;
  b.curvedKnifeTimer = 999;
  b.warningTimer = 999;
  b.homingOrbTimer = 999;
  b.horizontalBeamTimer = 0;
  g.update(1 / 60, noInput());
  assert.equal(b.beamActive, true);
  const x = b.beamX;
  g.update(1 / 60, noInput());
  assert.notEqual(b.beamX, x);
});

test('jefe Seraph: las bolas homing aparecen una a la vez', () => {
  const g = new Game();
  g.loadRoom('corona_seraph', 'left');
  const b = g.room.boss;
  g.player.invuln = 9999;
  b.curvedKnifeTimer = 999;
  b.warningTimer = 999;
  b.horizontalBeamTimer = 999;
  b.homingOrbTimer = 0;
  g.update(1 / 60, noInput());
  const orbs = () => g.projectiles.filter((pr) => pr.homing);
  assert.equal(orbs().length, 1);
  const first = orbs()[0];
  assert.equal(first.target, g.player);
  assert.ok(first.life > 2.9 && first.life <= 3);
  b.homingOrbTimer = 0;
  g.update(1 / 60, noInput());
  assert.equal(orbs().length, 1);
  assert.equal(orbs()[0], first);
  first.life = 0;
  g.update(1 / 60, noInput());
  assert.equal(orbs().length, 1);
  assert.notEqual(orbs()[0], first);
});
