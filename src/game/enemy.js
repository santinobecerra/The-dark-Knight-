import { moveBody } from './physics.js';
import { clamp, sign } from '../core/math.js';

export const ENEMY_TYPES = {
  restero: {
    w: 12,
    h: 10,
    hp: 3,
    speed: 30,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 20,
    name: 'Restero',
  },
  luminaria: {
    w: 10,
    h: 10,
    hp: 2,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 15,
    name: 'Luminaria',
  },
  spitter: {
    w: 12,
    h: 12,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 18,
    name: 'Escupidor',
  },
  acechador: {
    w: 12,
    h: 14,
    hp: 4,
    speed: 0,
    damage: 1,
    soulOnHit: 14,
    soulOnKill: 25,
    name: 'Acechador',
  },
  esporero: {
    w: 12,
    h: 12,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 18,
    name: 'Esporero',
  },
  nado: {
    w: 12,
    h: 8,
    hp: 2,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 15,
    name: 'Nado',
  },
  bibliofago: {
    w: 12,
    h: 12,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 18,
    name: 'Bibliófago',
  },
  susurrante: {
    w: 12,
    h: 16,
    hp: 2,
    speed: 0,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 18,
    name: 'Susurrante',
  },
  corredor: {
    w: 12,
    h: 10,
    hp: 3,
    speed: 45,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 18,
    name: 'Corredor',
  },
  bombero: {
    w: 12,
    h: 12,
    hp: 2,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 15,
    name: 'Bombero',
  },
  centella: {
    w: 10,
    h: 10,
    hp: 2,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 15,
    name: 'Centella',
  },
  escudo: {
    w: 14,
    h: 14,
    hp: 5,
    speed: 25,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 20,
    name: 'Escudo de Hilo',
  },
  lanzador: {
    w: 12,
    h: 12,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 18,
    name: 'Lanzador de Lodo',
  },
  centinela: {
    w: 12,
    h: 14,
    hp: 4,
    speed: 0,
    damage: 1,
    soulOnHit: 10,
    soulOnKill: 18,
    name: 'Centinela de Hilos',
  },
  volcan: {
    w: 16,
    h: 14,
    hp: 6,
    speed: 0,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 20,
    name: 'Volcán',
  },
  espectro: {
    w: 12,
    h: 16,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 18,
    name: 'Espectro',
  },
  perseguidor: {
    w: 12,
    h: 10,
    hp: 4,
    speed: 80,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 18,
    name: 'Perseguidor',
  },
  arcana: {
    w: 12,
    h: 12,
    hp: 3,
    speed: 0,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 18,
    name: 'Arcana',
  },
  morsa: {
    w: 14,
    h: 12,
    hp: 5,
    speed: 30,
    damage: 1,
    soulOnHit: 12,
    soulOnKill: 20,
    name: 'Morsa',
  },
};

class EnemyBase {
  constructor(type, x, y) {
    const t = ENEMY_TYPES[type];
    this.type = type;
    this.name = t.name;
    this.x = x;
    this.y = y;
    this.w = t.w;
    this.h = t.h;
    this.vx = 0;
    this.vy = 0;
    this.speed = t.speed;
    this.maxHp = t.hp;
    this.hp = t.hp;
    this.damage = t.damage;
    this.soulOnHit = t.soulOnHit;
    this.soulOnKill = t.soulOnKill;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.stun = 0;
    this.dead = false;
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.25;
    const dir = this.x + this.w / 2 < fromX ? -1 : 1;
    this.x += dir * 4;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }
}

/**
 * Restero: reptil ciego de las ruinas. Patrola plataforma,
 * gira al llegar a un borde o pared.
 */
export class Restero extends EnemyBase {
  constructor(x, y) {
    super('restero', x, y);
    this.vx = this.speed;
  }

  update(dt, room) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);

    if (this.stun <= 0 && this.speed > 0) {
      if (this.vx === 0) this.vx = this.speed;
      const aheadX = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
      const floorAhead = room.groundAt(aheadX, this.y + this.h + 4);
      if (this.hitWall || (this.grounded && !floorAhead)) {
        this.vx = -this.vx;
      }
    } else if (this.speed === 0) {
      this.vx = 0;
    }

    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);

    if (this.x <= 0) this.vx = Math.abs(this.vx) || this.speed;
    if (this.x + this.w >= room.width) this.vx = -Math.abs(this.vx) || -this.speed;
  }
}

/**
 * Luminaria: gusano de luz flotante. Oscila alrededor de su nido
 * y persigue al jugador si está cerca. No colisiona con el escenario.
 */
export class Luminaria extends EnemyBase {
  constructor(x, y) {
    super('luminaria', x, y);
    this.phase = Math.random() * Math.PI * 2;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase += dt;

    let vx = Math.cos(this.phase) * 12;
    let vy = Math.sin(this.phase * 2) * 18;

    if (player && !player.dead && this.stun <= 0) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      if (Math.hypot(dx, dy) < 160) {
        vx += sign(dx) * 30;
        vy += sign(dy) * 20;
      }
    }
    if (this.stun > 0) {
      vx = 0;
      vy = 0;
    }

    this.x = clamp(this.x + vx * dt, 0, room.width - this.w);
    this.y = clamp(this.y + vy * dt, 0, room.height - this.h);
  }
}

/**
 * Escupidor: planta sésil de las grietas. Escupe proyectiles
 * de brasa ácida hacia el jugador si está a menos de 220px.
 */
export class Spitter extends EnemyBase {
  constructor(x, y) {
    super('spitter', x, y);
    this.shootTimer = 1.5;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);

    if (this.stun > 0 || !game || !player || player.dead) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    if (Math.hypot(dx, dy) > 220) return;

    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 2.2;
      const len = Math.hypot(dx, dy) || 1;
      game.spawnProjectile(this.x + this.w / 2, this.y + 2, (dx / len) * 120, (dy / len) * 120, 1);
    }
  }
}

/**
 * Acechador: depredador de las grietas. Permanece oculto e
 * intangible hasta que el jugador se acerca; entonces se lanza,
 * persigue a toda velocidad y queda vulnerable al recuperarse.
 */
export class Acechador extends EnemyBase {
  constructor(x, y) {
    super('acechador', x, y);
    this.state = 'hidden';
    this.timer = 0;
  }

  get targetable() {
    return this.state !== 'hidden';
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.timer -= dt;

    const dist = player ? Math.hypot(player.x - this.x, player.y - this.y) : 9999;

    switch (this.state) {
      case 'hidden':
        this.vx = 0;
        this.vy = 0;
        if (dist < 120 && this.stun <= 0 && player) {
          this.state = 'lunge';
          this.timer = 0.6;
          const dx = player.x - this.x;
          const dy = player.y - this.y;
          const len = Math.hypot(dx, dy) || 1;
          this.vx = (dx / len) * 200;
          this.vy = (dy / len) * 200 - 100;
        }
        break;
      case 'lunge':
        this.vy = Math.min(this.vy + 1500 * dt, 420);
        moveBody(this, room.solids, room.platforms, dt);
        if (this.timer <= 0 || this.grounded) {
          this.state = 'chase';
          this.timer = 1.5;
        }
        break;
      case 'chase':
        this.vx = player && this.stun <= 0 ? sign(player.x - this.x) * 140 : 0;
        this.vy = Math.min(this.vy + 1500 * dt, 420);
        moveBody(this, room.solids, room.platforms, dt);
        if (this.timer <= 0) {
          this.state = 'recover';
          this.timer = 1;
          this.vx = 0;
        }
        break;
      case 'recover':
        this.vx = 0;
        this.vy = Math.min(this.vy + 1500 * dt, 420);
        moveBody(this, room.solids, room.platforms, dt);
        if (this.timer <= 0) this.state = 'hidden';
        break;
    }
  }
}

/**
 * Esporero: hongo sésil del Jardín. Lanza esporas venenosas en
 * arco que envenenan al jugador al impactar.
 */
export class Esporero extends EnemyBase {
  constructor(x, y) {
    super('esporero', x, y);
    this.shootTimer = 1.5;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);

    if (this.stun > 0 || !game || !player || player.dead) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    if (Math.hypot(dx, dy) > 240) return;

    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 2.5;
      const len = Math.hypot(dx, dy) || 1;
      game.spawnProjectile(
        this.x + this.w / 2,
        this.y,
        (dx / len) * 90,
        -160,
        1,
        true
      );
    }
  }
}

/**
 * Nado: pez de brasa de la Ciénaga. Nada en oscilación y persigue
 * al jugador si está cerca, dentro del agua.
 */
export class Nado extends EnemyBase {
  constructor(x, y) {
    super('nado', x, y);
    this.phase = Math.random() * Math.PI * 2;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase += dt;

    let vx = Math.cos(this.phase) * 15;
    let vy = Math.sin(this.phase * 2) * 10;

    if (player && !player.dead && this.stun <= 0) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      if (Math.hypot(dx, dy) < 140) {
        vx += sign(dx) * 40;
        vy += sign(dy) * 30;
      }
    }
    if (this.stun > 0) {
      vx = 0;
      vy = 0;
    }

    this.x = clamp(this.x + vx * dt, 0, room.width - this.w);
    this.y = clamp(this.y + vy * dt, 0, room.height - this.h);
  }
}

/**
 * Bibliófago: gusano de libros del Archivo. Escupe tinta que
 * deja al jugador con el debuff "tinta" (velocidad reducida).
 */
export class Bibliofago extends EnemyBase {
  constructor(x, y) {
    super('bibliofago', x, y);
    this.shootTimer = 1.5;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);

    if (this.stun > 0 || !game || !player || player.dead) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    if (Math.hypot(dx, dy) > 240) return;

    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 2.4;
      const len = Math.hypot(dx, dy) || 1;
      game.spawnProjectile(
        this.x + this.w / 2,
        this.y + 2,
        (dx / len) * 110,
        (dy / len) * 110 - 60,
        1,
        false,
        true
      );
    }
  }
}

/**
 * Susurrante: fantasma que parpadea (teletransporta) junto al jugador.
 * Flota, susurra y ataca por contacto.
 */
export class Susurrante extends EnemyBase {
  constructor(x, y) {
    super('susurrante', x, y);
    this.blinkTimer = 2;
    this.t = 0;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.t += dt;
    this.y += Math.sin(this.t * 3) * 8 * dt;

    if (this.stun > 0 || !player || player.dead) return;
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 2.5;
      if (game) game.spawnParticles(this.x + this.w / 2, this.y, '#b9a7ff', 6);
      this.x = clamp(player.x + (Math.random() > 0.5 ? 40 : -40), 0, room.width - this.w);
      this.y = clamp(player.y - 20, 0, room.height - this.h);
    }
  }
}

/**
 * Corredor: reptil veloz que alterna patrulla con embestidas
 * rápidas hacia el jugador.
 */
export class Corredor extends EnemyBase {
  constructor(x, y) {
    super('corredor', x, y);
    this.vx = this.speed;
    this.dashTimer = 2;
    this.dashing = 0;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.dashTimer -= dt;

    if (this.dashing > 0) {
      this.dashing -= dt;
    } else if (this.dashTimer <= 0 && player && this.stun <= 0) {
      this.dashing = 0.4;
      this.dashTimer = 2.5;
      this.vx = sign(player.x - this.x) * 200;
    } else if (this.stun <= 0) {
      if (this.vx === 0 || Math.abs(this.vx) < this.speed) this.vx = sign(this.vx || 1) * this.speed;
      const aheadX = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
      if (this.hitWall || (this.grounded && !room.groundAt(aheadX, this.y + this.h + 4))) {
        this.vx = -this.vx;
      }
    }

    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * Bombero: planta explosiva. Si el jugador se acerca, enciende la mecha
 * y explota en un anillo de projétiles, muriendo en el proceso.
 */
export class Bombero extends EnemyBase {
  constructor(x, y) {
    super('bombero', x, y);
    this.fuse = -1;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);

    if (this.fuse < 0 && player && !player.dead && this.stun <= 0) {
      if (Math.hypot(player.x - this.x, player.y - this.y) < 70) this.fuse = 1.2;
    }
    if (this.fuse >= 0) {
      this.fuse -= dt;
      if (this.fuse <= 0 && game) {
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8;
          game.spawnProjectile(
            this.x + this.w / 2,
            this.y + this.h / 2,
            Math.cos(a) * 100,
            Math.sin(a) * 100,
            1
          );
        }
        this.hp = 0;
        this.dead = true;
      }
    }
  }
}

/**
 * Centella: chispa voladora que telegrafía y se lanza en picado
 * hacia el jugador, luego regresa a flotar.
 */
export class Centella extends EnemyBase {
  constructor(x, y) {
    super('centella', x, y);
    this.state = 'float';
    this.timer = 2;
    this.t = 0;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.t += dt;
    this.timer -= dt;

    if (this.state === 'float') {
      this.x += Math.cos(this.t * 2) * 15 * dt;
      this.y += Math.sin(this.t * 3) * 12 * dt;
      if (this.timer <= 0 && player && !player.dead && this.stun <= 0) {
        this.state = 'telegraph';
        this.timer = 0.4;
      }
    } else if (this.state === 'telegraph') {
      if (this.timer <= 0 && player) {
        this.state = 'dive';
        this.timer = 0.5;
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const len = Math.hypot(dx, dy) || 1;
        this.vx = (dx / len) * 240;
        this.vy = (dy / len) * 240;
      }
    } else if (this.state === 'dive') {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.timer <= 0) {
        this.state = 'float';
        this.timer = 2;
        this.vx = 0;
        this.vy = 0;
      }
    }

    this.x = clamp(this.x, 0, room.width - this.w);
    this.y = clamp(this.y, 0, room.height - this.h);
  }
}

/**
 * Escudo de Hilo: guerrero con escudo frontal. Los golpes de frente
 * reducen su daño en 1 (pueden bloquearse); hay que golpear por la espalda
 * o usar ataques cargados/poder.
 */
export class Escudo extends EnemyBase {
  constructor(x, y) {
    super('escudo', x, y);
    this.vx = this.speed;
    this.facing = 1;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    if (player && this.stun <= 0) this.facing = sign(player.x - this.x) || this.facing;
    if (this.stun <= 0) {
      if (this.vx === 0) this.vx = this.speed * this.facing;
      const aheadX = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
      if (this.hitWall || (this.grounded && !room.groundAt(aheadX, this.y + this.h + 4))) {
        this.vx = -this.vx;
        this.facing = -this.facing;
      }
    } else {
      this.vx = 0;
    }
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    const fromFront = sign(fromX - (this.x + this.w / 2)) === this.facing;
    const finalDamage = fromFront ? Math.max(0, damage - 1) : damage;
    if (finalDamage <= 0) {
      this.stun = 0.1;
      return false;
    }
    this.hp -= finalDamage;
    this.stun = 0.2;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }
}

/** Lanzador de Lodo: artillero que lanza projétiles en arco de largo alcance. */
export class Lanzador extends EnemyBase {
  constructor(x, y) {
    super('lanzador', x, y);
    this.shootTimer = 1.5;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
    if (this.stun > 0 || !game || !player || player.dead) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    if (Math.hypot(dx, dy) > 320) return;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 2.8;
      const len = Math.hypot(dx, dy) || 1;
      const pr = {
        x: this.x + this.w / 2,
        y: this.y,
        w: 5,
        h: 5,
        vx: (dx / len) * 130,
        vy: -220,
        damage: 1,
        life: 4,
        poison: false,
        tinta: false,
        friendly: false,
        gravity: 500,
      };
      game.projectiles.push(pr);
    }
  }
}

/** Centinela de Hilos: torreta que dispara ráfagas de 3 projétiles dirigidos. */
export class Centinela extends EnemyBase {
  constructor(x, y) {
    super('centinela', x, y);
    this.shootTimer = 2;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
    if (this.stun > 0 || !game || !player || player.dead) return;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    if (Math.hypot(dx, dy) > 260) return;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 2.8;
      const base = Math.atan2(dy, dx);
      for (const off of [-0.12, 0, 0.12]) {
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + 4,
          Math.cos(base + off) * 150,
          Math.sin(base + off) * 150,
          1
        );
      }
    }
  }
}

/** Volcán: structure que erupciona projétiles de lava en arco periódicamente. */
export class Volcan extends EnemyBase {
  constructor(x, y) {
    super('volcan', x, y);
    this.eruptTimer = 2;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.vx = 0;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
    if (this.stun > 0 || !game || !player || player.dead) return;
    if (Math.hypot(player.x - this.x, player.y - this.y) > 300) return;
    this.eruptTimer -= dt;
    if (this.eruptTimer <= 0) {
      this.eruptTimer = 3;
      for (const vx of [-70, 0, 70]) {
        game.projectiles.push({
          x: this.x + this.w / 2,
          y: this.y,
          w: 5,
          h: 5,
          vx,
          vy: -220,
          damage: 1,
          life: 4,
          poison: false,
          tinta: false,
          friendly: false,
          gravity: 500,
        });
      }
    }
  }
}

/** Espectro: atraviesa paredes y cicla entre material (vulnerable) y etéreo (intangible). */
export class Espectro extends EnemyBase {
  constructor(x, y) {
    super('espectro', x, y);
    this.cycle = 0;
    this.material = true;
  }

  get targetable() {
    return this.material;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.cycle += dt;
    if (this.cycle > (this.material ? 3 : 2)) {
      this.cycle = 0;
      this.material = !this.material;
    }
    if (player && !player.dead) {
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const len = Math.hypot(dx, dy) || 1;
      this.x += (dx / len) * 35 * dt;
      this.y += (dy / len) * 35 * dt;
    }
    this.x = clamp(this.x, 0, room.width - this.w);
    this.y = clamp(this.y, 0, room.height - this.h);
  }
}

/** Perseguidor: corre tras el jugador sin detenerse. */
export class Perseguidor extends EnemyBase {
  constructor(x, y) {
    super('perseguidor', x, y);
    this.vx = this.speed;
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    if (player && this.stun <= 0) this.vx = sign(player.x - this.x) * this.speed;
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
    if (this.hitWall) this.vy = -220;
  }
}

/** Arcana: maga flotante que dispara ventilos radiales de 4 projétiles. */
export class Arcana extends EnemyBase {
  constructor(x, y) {
    super('arcana', x, y);
    this.shootTimer = 2;
    this.t = 0;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.t += dt;
    this.y += Math.sin(this.t * 2) * 10 * dt;
    if (this.stun > 0 || !game || !player || player.dead) return;
    if (Math.hypot(player.x - this.x, player.y - this.y) > 280) return;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 3;
      for (let i = 0; i < 4; i++) {
        const a = (Math.PI / 2) * i + this.t;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(a) * 100,
          Math.sin(a) * 100,
          1
        );
      }
    }
  }
}

/** Morsa: patrulla; al acercarse el jugador se enrolla (armada e intangible)
 *  y luego se desenrolla con un embate. */
export class Morsa extends EnemyBase {
  constructor(x, y) {
    super('morsa', x, y);
    this.vx = this.speed;
    this.state = 'walk';
    this.timer = 0;
  }

  get targetable() {
    return this.state !== 'roll';
  }

  update(dt, room, player) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.timer -= dt;
    if (this.state === 'walk') {
      if (player && Math.hypot(player.x - this.x, player.y - this.y) < 70) {
        this.state = 'roll';
        this.timer = 1;
        this.vx = sign(player.x - this.x) * 140;
      } else {
        if (this.vx === 0) this.vx = this.speed;
        const aheadX = this.vx > 0 ? this.x + this.w + 2 : this.x - 2;
        if (this.hitWall || (this.grounded && !room.groundAt(aheadX, this.y + this.h + 4))) {
          this.vx = -this.vx;
        }
      }
    } else if (this.state === 'roll') {
      if (this.timer <= 0) {
        this.state = 'walk';
        this.vx = 0;
        this.timer = 0.5;
      }
    }
    this.vy = Math.min(this.vy + 1500 * dt, 420);
    moveBody(this, room.solids, room.platforms, dt);
  }
}

export function createEnemy(type, x, y) {
  if (type === 'restero') return new Restero(x, y);
  if (type === 'luminaria') return new Luminaria(x, y);
  if (type === 'spitter') return new Spitter(x, y);
  if (type === 'acechador') return new Acechador(x, y);
  if (type === 'esporero') return new Esporero(x, y);
  if (type === 'nado') return new Nado(x, y);
  if (type === 'bibliofago') return new Bibliofago(x, y);
  if (type === 'susurrante') return new Susurrante(x, y);
  if (type === 'corredor') return new Corredor(x, y);
  if (type === 'bombero') return new Bombero(x, y);
  if (type === 'centella') return new Centella(x, y);
  if (type === 'escudo') return new Escudo(x, y);
  if (type === 'lanzador') return new Lanzador(x, y);
  if (type === 'centinela') return new Centinela(x, y);
  if (type === 'volcan') return new Volcan(x, y);
  if (type === 'espectro') return new Espectro(x, y);
  if (type === 'perseguidor') return new Perseguidor(x, y);
  if (type === 'arcana') return new Arcana(x, y);
  if (type === 'morsa') return new Morsa(x, y);
  throw new Error(`Tipo de enemigo desconocido: ${type}`);
}
