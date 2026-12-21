import { moveBody } from './physics.js';
import { sign, clamp } from '../core/math.js';
import { createEnemy } from './enemy.js';

// Los jefes opcionales (Coleccionista, Titán) reutilizan createEnemy.

/**
 * Guardián del Umbral: primer jefe del juego.
 * Fase 1: patrulla, telegrafía y carga embestida.
 * Fase 2 (hp <= 50%): más rápido y dispara ventilos de proyectiles.
 */
export class Guardian {
  constructor(x, y) {
    this.id = 'guardian_umbral';
    this.isBoss = true;
    this.type = 'guardian';
    this.name = 'Guardián del Umbral';
    this.x = x;
    this.y = y;
    this.w = 24;
    this.h = 28;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 20;
    this.hp = 20;
    this.damage = 2;
    this.soulOnHit = 5;
    this.soulOnKill = 100;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.state = 'patrol';
    this.timer = 2;
    this.chargeDir = 1;
    this.shootTimer = 2;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.2;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.vy = Math.min(this.vy + 1500 * dt, 420);

    if (this.stun <= 0 && player && !player.dead) {
      this.timer -= dt;
      switch (this.state) {
        case 'patrol':
          this.vx = sign(player.x - this.x) * 40 * (this.phase === 2 ? 1.6 : 1);
          if (this.timer <= 0) {
            this.state = 'telegraph';
            this.timer = 0.5;
            this.vx = 0;
          }
          break;
        case 'telegraph':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'charge';
            this.timer = 0.6;
            this.chargeDir = sign(player.x - this.x) || 1;
          }
          break;
        case 'charge':
          this.vx = this.chargeDir * 220;
          if (this.timer <= 0) {
            this.state = 'recover';
            this.timer = 0.8;
            this.vx = 0;
          }
          break;
        case 'recover':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'patrol';
            this.timer = 2;
          }
          break;
      }

      if (this.phase === 2 && game) {
        this.shootTimer -= dt;
        if (this.shootTimer <= 0) {
          this.shootTimer = 2.5;
          const dx = player.x - this.x;
          const dy = player.y - (this.y + 8);
          const base = Math.atan2(dy, dx);
          for (const off of [-0.25, 0, 0.25]) {
            game.spawnProjectile(
              this.x + this.w / 2,
              this.y + 8,
              Math.cos(base + off) * 110,
              Math.sin(base + off) * 110,
              1
            );
          }
        }
      }
    } else {
      this.vx = 0;
    }

    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * Cantora de Vidrio: segunda jefe (Mirallamas). Flota y no carga:
 * dispara ventilos radiales de fragmentos de cristal, parpadea
 * (blink) junto al jugador y en fase 2 invoca Luminarias.
 */
export class Cantora {
  constructor(x, y) {
    this.id = 'cantora_vidrio';
    this.isBoss = true;
    this.type = 'cantora';
    this.name = 'Cantora de Vidrio';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 20;
    this.h = 24;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 24;
    this.hp = 24;
    this.damage = 2;
    this.soulOnHit = 6;
    this.soulOnKill = 150;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.volleyTimer = 2;
    this.blinkTimer = 4;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t * 1.5) * 10;

    if (this.stun > 0 || !player || player.dead || !game) return;

    this.x = clamp(this.x + sign(player.x - this.x) * 20 * dt, 20, room.width - 40);

    this.volleyTimer -= dt;
    if (this.volleyTimer <= 0) {
      this.volleyTimer = this.phase === 2 ? 2 : 3;
      const n = this.phase === 2 ? 10 : 8;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(a) * 90,
          Math.sin(a) * 90,
          1
        );
      }
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 4;
      game.spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#8ab8f0', 10);
      this.x = clamp(player.x + (player.x < room.width / 2 ? 120 : -120), 20, room.width - 40);
      game.spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#8ab8f0', 10);
    }

    if (this.phase === 2 && !this.summoned) {
      this.summoned = true;
      room.enemies.push(createEnemy('luminaria', this.x - 30, this.y));
      room.enemies.push(createEnemy('luminaria', this.x + 30, this.y));
    }
  }
}

/**
 * Forjador de Khep: tercer jefe (Forjas de Khep). Pesado y directo:
 * salta sobre el jugador y al aterrizar genera ondas de choque a
 * ambos lados. Fase 2: más rápido y lluvia de brasa desde el techo.
 */
export class Forjador {
  constructor(x, y) {
    this.id = 'forjador_khep';
    this.isBoss = true;
    this.type = 'forjador';
    this.name = 'Forjador de Khep';
    this.x = x;
    this.y = y;
    this.w = 26;
    this.h = 28;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 30;
    this.hp = 30;
    this.damage = 2;
    this.soulOnHit = 6;
    this.soulOnKill = 200;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.state = 'idle';
    this.timer = 1.5;
    this.airborne = false;
    this.fireTimer = 3;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.2;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.vy = Math.min(this.vy + 1500 * dt, 420);

    if (this.stun <= 0 && player && !player.dead) {
      this.timer -= dt;
      switch (this.state) {
        case 'idle':
          this.vx = sign(player.x - this.x) * 30 * (this.phase === 2 ? 1.5 : 1);
          if (this.timer <= 0) {
            this.state = 'telegraph';
            this.timer = 0.5;
            this.vx = 0;
          }
          break;
        case 'telegraph':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'slam';
            this.airborne = true;
            this.vx = sign(player.x - this.x) * 120;
            this.vy = -260;
          }
          break;
        case 'slam':
          if (this.airborne && this.grounded) {
            this.airborne = false;
            this.vx = 0;
            if (game) {
              game.spawnProjectile(this.x, this.y + this.h - 4, -150, 0, 1);
              game.spawnProjectile(this.x + this.w, this.y + this.h - 4, 150, 0, 1);
            }
            this.state = 'recover';
            this.timer = this.phase === 2 ? 0.5 : 1;
          }
          break;
        case 'recover':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'idle';
            this.timer = this.phase === 2 ? 0.8 : 1.5;
          }
          break;
      }

      if (this.phase === 2 && game) {
        this.fireTimer -= dt;
        if (this.fireTimer <= 0) {
          this.fireTimer = 3;
          for (const off of [-50, 0, 50]) {
            game.spawnProjectile(player.x + off, 0, 0, 130, 1);
          }
        }
      }
    } else {
      this.vx = 0;
    }

    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * Madre Espora (Silex): cuarto jefe (Jardín de Esporas). Flota y
 * siembra esporas venenosas dirigida y, en fase 2, lluvia tóxica
 * desde el techo e invocación de Esporeros.
 */
export class MadreEspora {
  constructor(x, y) {
    this.id = 'madre_espora';
    this.isBoss = true;
    this.type = 'madre';
    this.name = 'Madre Espora (Silex)';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 26;
    this.h = 22;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 26;
    this.hp = 26;
    this.damage = 1;
    this.soulOnHit = 6;
    this.soulOnKill = 180;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.volleyTimer = 2.5;
    this.rainTimer = 4;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t * 1.2) * 12;

    if (this.stun > 0 || !player || player.dead || !game) return;

    this.x = clamp(this.x + sign(player.x - this.x) * 16 * dt, 20, room.width - 46);

    this.volleyTimer -= dt;
    if (this.volleyTimer <= 0) {
      this.volleyTimer = this.phase === 2 ? 1.8 : 2.5;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const base = Math.atan2(dy, dx);
      for (const off of [-0.2, 0, 0.2]) {
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(base + off) * 100,
          Math.sin(base + off) * 100,
          1,
          true
        );
      }
    }

    if (this.phase === 2) {
      this.rainTimer -= dt;
      if (this.rainTimer <= 0) {
        this.rainTimer = 3;
        for (const off of [-60, 0, 60]) {
          game.spawnProjectile(player.x + off, 0, 0, 110, 1, true);
        }
      }
      if (!this.summoned) {
        this.summoned = true;
        room.enemies.push(createEnemy('esporero', this.x - 120, 228));
        room.enemies.push(createEnemy('esporero', this.x + 120, 228));
      }
    }
  }
}

/**
 * Oruel, el Último Tejedor: jefe final de la Corona Vacía.
 * Flota dentro del Gran Telar. Fase 1: ventilos de Hilos dirigidos.
 * Fase 2: ventilo radial + parpadeo. Fase 3: el Vacío toma el control,
 * lluvia de oscuridad desde el techo y ataques más rápidos.
 * Al morir no hay recompensa convencional: se activan los finales.
 */
export class Oruel {
  constructor(x, y) {
    this.id = 'oruel_ultimo_tejedor';
    this.isBoss = true;
    this.isFinalBoss = true;
    this.type = 'oruel';
    this.name = 'Oruel, el Último Tejedor';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 24;
    this.h = 30;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 40;
    this.hp = 40;
    this.damage = 2;
    this.soulOnHit = 8;
    this.soulOnKill = 300;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.volleyTimer = 2;
    this.radialTimer = 3;
    this.blinkTimer = 4;
    this.rainTimer = 2;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp > 26 ? 1 : this.hp > 13 ? 2 : 3;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t) * 10;

    if (this.stun > 0 || !player || player.dead || !game) return;

    this.x = clamp(this.x + sign(player.x - this.x) * 18 * dt, 20, room.width - 44);

    this.volleyTimer -= dt;
    if (this.volleyTimer <= 0) {
      this.volleyTimer = this.phase === 3 ? 1.5 : 2.5;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const base = Math.atan2(dy, dx);
      for (const off of [-0.2, 0, 0.2]) {
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(base + off) * 110,
          Math.sin(base + off) * 110,
          1
        );
      }
    }

    if (this.phase >= 2) {
      this.radialTimer -= dt;
      if (this.radialTimer <= 0) {
        this.radialTimer = 3;
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          game.spawnProjectile(
            this.x + this.w / 2,
            this.y + this.h / 2,
            Math.cos(a) * 90,
            Math.sin(a) * 90,
            1
          );
        }
      }
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkTimer = 4;
        game.spawnParticles(this.x + this.w / 2, this.y + this.h / 2, '#b9a7ff', 10);
        this.x = clamp(player.x + (player.x < room.width / 2 ? 120 : -120), 20, room.width - 44);
      }
    }

    if (this.phase === 3) {
      this.rainTimer -= dt;
      if (this.rainTimer <= 0) {
        this.rainTimer = 2;
        for (const off of [-70, 0, 70]) {
          game.spawnProjectile(player.x + off, 0, 0, 120, 1);
        }
      }
    }
  }
}

/**
 * Vakir, la Sombra Portadora: jefe penúltimo. ES EL SELLO que contiene
 * el alma de Oruel, en versión gigante del protagonista (espejo de Iri).
 * Tiene 5 fases. Al llegar a la fase 5 se "sella" a sí mismo durante
 * 10 segundos: ese es el portal a su mente (pelear contra Oruel).
 * Si la ventana pasa y se vuelve a levantar, y luego lo matas,
 * Iri se convierte en el nuevo sello y ocupa su lugar (Final IV).
 */
export class Sombra {
  constructor(x, y) {
    this.id = 'sombra_portadora';
    this.isBoss = true;
    this.type = 'sombra';
    this.name = 'Vakir, la Sombra Portadora';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 20;
    this.h = 32;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 40;
    this.hp = 40;
    this.damage = 2;
    this.soulOnHit = 8;
    this.soulOnKill = 250;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.state = 'stalk';
    this.timer = 1.5;
    this.attackIndex = 0;
    this.nextAttack = 'dash';
    this.dashDir = 1;
    this.sealTimer = 0;
    this.roseAgain = false;
    this.t = 0;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    if (this.state === 'sellarse' || this.state === 'resurge') return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 8 && !this.roseAgain) {
      this.hp = 8;
      this.state = 'sellarse';
      this.sealTimer = 10;
      this.vx = 0;
      this.vy = 0;
      return true;
    }
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.t += dt;
    this.phase = this.hp > 32 ? 1 : this.hp > 24 ? 2 : this.hp > 16 ? 3 : this.hp > 8 ? 4 : 5;

    if (this.state === 'sellarse') {
      this.sealTimer -= dt;
      this.vx = 0;
      this.vy = 0;
      this.y = this.homeY + Math.sin(this.t * 2) * 4;
      if (this.sealTimer <= 0) {
        this.state = 'resurge';
        this.timer = 1;
        this.roseAgain = true;
      }
      return;
    }

    if (this.state === 'resurge') {
      this.timer -= dt;
      this.vy = Math.min(this.vy + 1500 * dt, 420);
      moveBody(this, room.solids, room.platforms, dt);
      if (this.timer <= 0) {
        this.state = 'stalk';
        this.timer = 0.8;
      }
      return;
    }

    this.vy = Math.min(this.vy + 1500 * dt, 420);
    const rage = 1 + (this.phase - 1) * 0.15;

    if (this.stun <= 0 && player && !player.dead) {
      this.timer -= dt;
      switch (this.state) {
        case 'stalk':
          this.vx = sign(player.x - this.x) * 35 * rage;
          if (this.timer <= 0) {
            this.state = 'telegraph';
            this.timer = 0.4;
            this.vx = 0;
            this.nextAttack = this.attackIndex % 2 === 0 ? 'dash' : 'slash';
          }
          break;
        case 'telegraph':
          this.vx = 0;
          if (this.timer <= 0) {
            if (this.nextAttack === 'dash') {
              this.state = 'dash';
              this.timer = 0.3;
              this.dashDir = sign(player.x - this.x) || 1;
            } else {
              this.state = 'slash';
              this.timer = 0.4;
              if (game) {
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const base = Math.atan2(dy, dx);
                const n = this.phase >= 3 ? 5 : 3;
                for (let i = 0; i < n; i++) {
                  const a = base + (i - (n - 1) / 2) * 0.18;
                  game.spawnProjectile(
                    this.x + this.w / 2,
                    this.y + 8,
                    Math.cos(a) * 140,
                    Math.sin(a) * 140,
                    1
                  );
                }
              }
            }
          }
          break;
        case 'dash':
          this.vx = this.dashDir * 260 * rage;
          if (this.timer <= 0) {
            this.state = 'recover';
            this.timer = 0.7;
            this.vx = 0;
            this.attackIndex += 1;
          }
          break;
        case 'slash':
          this.vx = 0;
          if (this.timer <= 0) {
            this.attackIndex += 1;
            this.state = 'recover';
            this.timer = 0.7;
          }
          break;
        case 'recover':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'stalk';
            this.timer = 1.5 / rage;
          }
          break;
      }
    } else {
      this.vx = 0;
    }

    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * El Coleccionista de Nombres: jefe OPCIONAL del Archivo de Hilos.
 * Flota, lanza libros dirigidos, parpadea y en fase 2 invoca Bibliófagos.
 */
export class Coleccionista {
  constructor(x, y) {
    this.id = 'coleccionista';
    this.isBoss = true;
    this.optional = true;
    this.type = 'coleccionista';
    this.name = 'El Coleccionista de Nombres';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 22;
    this.h = 24;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 22;
    this.hp = 22;
    this.damage = 1;
    this.soulOnHit = 6;
    this.soulOnKill = 120;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.volleyTimer = 2;
    this.blinkTimer = 3.5;
    this.radialTimer = 3;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t * 1.4) * 10;
    if (this.stun > 0 || !player || player.dead || !game) return;

    this.volleyTimer -= dt;
    if (this.volleyTimer <= 0) {
      this.volleyTimer = 2.2;
      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const base = Math.atan2(dy, dx);
      for (const off of [-0.15, 0, 0.15]) {
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(base + off) * 120,
          Math.sin(base + off) * 120,
          1
        );
      }
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 3.5;
      this.x = clamp(player.x + (player.x < room.width / 2 ? 140 : -140), 20, room.width - 42);
    }

    if (this.phase === 2) {
      this.radialTimer -= dt;
      if (this.radialTimer <= 0) {
        this.radialTimer = 3;
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8;
          game.spawnProjectile(
            this.x + this.w / 2,
            this.y + this.h / 2,
            Math.cos(a) * 90,
            Math.sin(a) * 90,
            1
          );
        }
      }
      if (!this.summoned) {
        this.summoned = true;
        room.enemies.push(createEnemy('bibliofago', this.x - 100, 228));
        room.enemies.push(createEnemy('bibliofago', this.x + 100, 228));
      }
    }
  }
}

/**
 * Titán de Lodo: jefe OPCIONAL de la Ciénaga de Nómadas.
 * Gigante lento: carga embestida y al terminar genera ondas de choque.
 * Fase 2: más rápido e invoca Nados.
 */
export class Titan {
  constructor(x, y) {
    this.id = 'titan_lodo';
    this.isBoss = true;
    this.optional = true;
    this.type = 'titan';
    this.name = 'Titán de Lodo';
    this.x = x;
    this.y = y;
    this.w = 32;
    this.h = 34;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 28;
    this.hp = 28;
    this.damage = 2;
    this.soulOnHit = 6;
    this.soulOnKill = 160;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.state = 'stalk';
    this.timer = 2;
    this.chargeDir = 1;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.2;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.vy = Math.min(this.vy + 1500 * dt, 420);

    if (this.stun <= 0 && player && !player.dead) {
      this.timer -= dt;
      switch (this.state) {
        case 'stalk':
          this.vx = sign(player.x - this.x) * 25 * (this.phase === 2 ? 1.5 : 1);
          if (this.timer <= 0) {
            this.state = 'telegraph';
            this.timer = 0.6;
            this.vx = 0;
          }
          break;
        case 'telegraph':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'charge';
            this.timer = 0.7;
            this.chargeDir = sign(player.x - this.x) || 1;
          }
          break;
        case 'charge':
          this.vx = this.chargeDir * 180 * (this.phase === 2 ? 1.3 : 1);
          if (this.timer <= 0) {
            this.vx = 0;
            if (game) {
              game.spawnProjectile(this.x, this.y + this.h - 4, -150, 0, 1);
              game.spawnProjectile(this.x + this.w, this.y + this.h - 4, 150, 0, 1);
            }
            this.state = 'recover';
            this.timer = 1;
          }
          break;
        case 'recover':
          this.vx = 0;
          if (this.timer <= 0) {
            this.state = 'stalk';
            this.timer = 2;
          }
          break;
      }

      if (this.phase === 2 && !this.summoned) {
        this.summoned = true;
        room.enemies.push(createEnemy('nado', this.x - 60, this.y));
        room.enemies.push(createEnemy('nado', this.x + 60, this.y));
      }
    } else {
      this.vx = 0;
    }

    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * El Vacío Menor: jefe SECRETO de la Corona Vacía (sala oculta).
 * Entidad flotante: ventilo radial, parpadeo y, en fase 2, lluvia de oscuridad.
 * Recompensa: amuleto Vicio del Vacío.
 */
export class VacioMenor {
  constructor(x, y) {
    this.id = 'vacio_menor';
    this.isBoss = true;
    this.secret = true;
    this.type = 'vaciomenor';
    this.name = 'El Vacío Menor';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 22;
    this.h = 22;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 18;
    this.hp = 18;
    this.damage = 1;
    this.soulOnHit = 6;
    this.soulOnKill = 200;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.radialTimer = 2.5;
    this.blinkTimer = 3;
    this.rainTimer = 2;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t * 1.6) * 12;
    if (this.stun > 0 || !player || player.dead || !game) return;

    this.radialTimer -= dt;
    if (this.radialTimer <= 0) {
      this.radialTimer = this.phase === 2 ? 1.8 : 2.5;
      const n = this.phase === 2 ? 10 : 8;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + this.t;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(a) * 95,
          Math.sin(a) * 95,
          1
        );
      }
    }

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkTimer = 3;
      this.x = clamp(player.x + (player.x < room.width / 2 ? 130 : -130), 20, room.width - 42);
    }

    if (this.phase === 2) {
      this.rainTimer -= dt;
      if (this.rainTimer <= 0) {
        this.rainTimer = 2;
        for (const off of [-60, 0, 60]) {
          game.spawnProjectile(player.x + off, 0, 0, 120, 1);
        }
      }
    }
  }
}

/**
 * La Tejedora Rota: jefe SECRETO del Archivo de Hilos.
 * Teje projétiles en espiral y en fase 2 acelera el patrón e invoca Bibliófagos.
 */
export class TejedoraRota {
  constructor(x, y) {
    this.id = 'tejedora_rota';
    this.isBoss = true;
    this.secret = true;
    this.type = 'tejedora';
    this.name = 'La Tejedora Rota';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 22;
    this.h = 26;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 26;
    this.hp = 26;
    this.damage = 1;
    this.soulOnHit = 6;
    this.soulOnKill = 160;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.spiralTimer = 0.2;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t) * 8;
    if (this.stun > 0 || !player || player.dead || !game) return;

    this.spiralTimer -= dt;
    if (this.spiralTimer <= 0) {
      this.spiralTimer = this.phase === 2 ? 0.12 : 0.2;
      const arms = this.phase === 2 ? 3 : 2;
      for (let i = 0; i < arms; i++) {
        const a = this.t * 2 + (Math.PI * 2 * i) / arms;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(a) * 85,
          Math.sin(a) * 85,
          1
        );
      }
    }

    if (this.phase === 2 && !this.summoned) {
      this.summoned = true;
      room.enemies.push(createEnemy('bibliofago', this.x - 100, 228));
      room.enemies.push(createEnemy('bibliofago', this.x + 100, 228));
    }
  }
}

/**
 * Oruel Joven: jefe SECRETO, eco de Oruel antes de la Apagada.
 * Duelista veloz: embestidas y golpear con hilos, sin mecánicas de sello.
 */
export class OruelJoven {
  constructor(x, y) {
    this.id = 'oruel_joven';
    this.isBoss = true;
    this.secret = true;
    this.type = 'orueljoven';
    this.name = 'Oruel Joven (Eco)';
    this.x = x;
    this.y = y;
    this.w = 18;
    this.h = 26;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 24;
    this.hp = 24;
    this.damage = 2;
    this.soulOnHit = 6;
    this.soulOnKill = 180;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.state = 'stalk';
    this.timer = 1.2;
    this.attackIndex = 0;
    this.dashDir = 1;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    const rage = this.phase === 2 ? 1.4 : 1;
    this.vy = Math.min(this.vy + 1500 * dt, 420);

    if (this.stun <= 0 && player && !player.dead) {
      this.timer -= dt;
      switch (this.state) {
        case 'stalk':
          this.vx = sign(player.x - this.x) * 45 * rage;
          if (this.timer <= 0) {
            this.state = 'telegraph';
            this.timer = 0.3;
            this.vx = 0;
          }
          break;
        case 'telegraph':
          this.vx = 0;
          if (this.timer <= 0) {
            if (this.attackIndex % 2 === 0) {
              this.state = 'dash';
              this.timer = 0.25;
              this.dashDir = sign(player.x - this.x) || 1;
            } else {
              this.state = 'slash';
              this.timer = 0.3;
              if (game) {
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const base = Math.atan2(dy, dx);
                for (const off of [-0.15, 0, 0.15]) {
                  game.spawnProjectile(
                    this.x + this.w / 2,
                    this.y + 8,
                    Math.cos(base + off) * 160,
                    Math.sin(base + off) * 160,
                    1
                  );
                }
              }
            }
          }
          break;
        case 'dash':
          this.vx = this.dashDir * 240 * rage;
          if (this.timer <= 0) {
            this.state = 'recover';
            this.timer = 0.5;
            this.vx = 0;
            this.attackIndex += 1;
          }
          break;
        case 'slash':
        case 'recover':
          this.vx = 0;
          if (this.timer <= 0) {
            if (this.state === 'slash') this.attackIndex += 1;
            this.state = 'stalk';
            this.timer = 1.2 / rage;
          }
          break;
      }
    } else {
      this.vx = 0;
    }

    moveBody(this, room.solids, room.platforms, dt);
  }
}

/**
 * La Madre del Vacío: jefe FINAL OPCIONAL/superjefe de la Corona Vacía.
 * 3 fases: ventilos radiales, lluvia de oscuridad e invocación de Espectros.
 * Recompensa: amuleto Corazón Absoluto.
 */
export class MadreVacio {
  constructor(x, y) {
    this.id = 'madre_vacio';
    this.isBoss = true;
    this.optional = true;
    this.type = 'madrevacio';
    this.name = 'La Madre del Vacío';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 28;
    this.h = 26;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 40;
    this.hp = 40;
    this.damage = 2;
    this.soulOnHit = 8;
    this.soulOnKill = 300;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.radialTimer = 2;
    this.rainTimer = 3;
    this.summoned = false;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp > 26 ? 1 : this.hp > 13 ? 2 : 3;
    this.t += dt;
    this.y = this.homeY + Math.sin(this.t * 1.3) * 10;
    if (this.stun > 0 || !player || player.dead || !game) return;

    this.radialTimer -= dt;
    if (this.radialTimer <= 0) {
      this.radialTimer = this.phase === 3 ? 1.2 : 2;
      const n = 8 + this.phase * 2;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + this.t * 0.5;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(a) * 95,
          Math.sin(a) * 95,
          1
        );
      }
    }

    if (this.phase >= 2) {
      this.rainTimer -= dt;
      if (this.rainTimer <= 0) {
        this.rainTimer = 2.5;
        for (const off of [-70, 0, 70]) {
          game.spawnProjectile(player.x + off, 0, 0, 120, 1);
        }
      }
    }

    if (this.phase === 3 && !this.summoned) {
      this.summoned = true;
      room.enemies.push(createEnemy('espectro', this.x - 100, this.y));
      room.enemies.push(createEnemy('espectro', this.x + 100, this.y));
    }
  }
}

/**
 * Seraph, el Dios Angelical: jefe opcional de alas doradas y blancas.
 * Flota en el centro de la arena. Tiene 4 ataques especiales:
 * 1. Cuchillas curvadas: 8 proyectiles que viajan en trayectorias curvas.
 * 2. Rayos de luz: 8 líneas negras de advertencia se transforman en rayos
 *    que aparecen/desaparecen durante 5 segundos, cambiando de posición.
 * 3. Rayo horizontal: un haz de luz que atraviesa toda la pantalla.
 * 4. Bolas homing: energía que sigue al jugador por 3 segundos,
 *    apareciendo una bola a la vez.
 * Fases: 1 (100-50% hp), 2 (50-0% hp, más rápido).
 */
export class Seraph {
  constructor(x, y) {
    this.id = 'seraph_dios';
    this.isBoss = true;
    this.optional = true;
    this.type = 'seraph';
    this.name = 'Seraph, el Dios Angelical';
    this.x = x;
    this.y = y;
    this.homeY = y;
    this.w = 32;
    this.h = 40;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = 50;
    this.hp = 50;
    this.damage = 2;
    this.soulOnHit = 10;
    this.soulOnKill = 400;
    this.stun = 0;
    this.dead = false;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;
    this.phase = 1;
    this.t = 0;
    this.state = 'idle';
    this.timer = 2;
    this.attackIndex = 0;
    this.curvedKnifeTimer = 3;
    this.warningTimer = 5;
    this.horizontalBeamTimer = 4;
    this.homingOrbTimer = 3.5;
    this.activeWarningLines = [];
    this.warningPhase = 'none'; // none, warning, active
    this.warningPhaseTimer = 0;
    this.beamActive = false;
    this.beamY = 0;
    this.beamTimer = 0;
    this.homingOrbs = [];
    this.homingOrbIndex = 0;
  }

  get hurtbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  takeHit(damage, fromX) {
    if (this.dead) return false;
    this.hp -= damage;
    this.stun = 0.15;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
    }
    return true;
  }

  update(dt, room, player, game) {
    if (this.dead) return;
    this.stun = Math.max(0, this.stun - dt);
    this.phase = this.hp <= this.maxHp / 2 ? 2 : 1;
    this.t += dt;
    // Flotar suavemente
    this.y = this.homeY + Math.sin(this.t * 1.2) * 8;

    if (this.stun > 0 || !player || player.dead || !game) return;

    const speedMult = this.phase === 2 ? 1.5 : 1;

    // Moverse lentamente hacia el jugador horizontalmente
    this.x = clamp(this.x + sign(player.x - this.x) * 15 * dt, 20, room.width - this.w - 20);

    // Ataque 1: Cuchillas curvadas (8 proyectiles en trayectoria curva)
    this.curvedKnifeTimer -= dt;
    if (this.curvedKnifeTimer <= 0) {
      this.curvedKnifeTimer = (this.phase === 2 ? 2 : 3) / speedMult;
      const baseAngle = Math.atan2(player.y - this.y, player.x - this.x);
      for (let i = 0; i < 8; i++) {
        const angle = baseAngle + (i - 3.5) * 0.2;
        game.spawnProjectile(
          this.x + this.w / 2,
          this.y + this.h / 2,
          Math.cos(angle) * 100,
          Math.sin(angle) * 100,
          1,
          false,
          false,
          false,
          { curve: 1.5, color: '#ffd700' } // dorado, curva leve
        );
      }
    }

    // Ataque 2: Rayos de luz con advertencia (8 líneas negras)
    this.warningTimer -= dt;
    if (this.warningTimer <= 0 && this.warningPhase === 'none') {
      this.warningTimer = (this.phase === 2 ? 4 : 6) / speedMult;
      this.warningPhase = 'warning';
      this.warningPhaseTimer = 1; // 1 segundo de advertencia
      this.activeWarningLines = [];
      // Generar 8 posiciones aleatorias
      for (let i = 0; i < 8; i++) {
        this.activeWarningLines.push({
          x: 40 + Math.random() * (room.width - 80),
          y: 40 + Math.random() * (room.height - 80),
          active: false,
          life: 0,
        });
      }
    }

    if (this.warningPhase === 'warning') {
      this.warningPhaseTimer -= dt;
      if (this.warningPhaseTimer <= 0) {
        this.warningPhase = 'active';
        this.warningPhaseTimer = 5; // 5 segundos activos
        // Activar los rayos
        for (const line of this.activeWarningLines) {
          line.active = true;
          line.life = 5;
        }
      }
    } else if (this.warningPhase === 'active') {
      this.warningPhaseTimer -= dt;
      // Los rayos cambian de posición cada vez que "desaparecen"
      for (const line of this.activeWarningLines) {
        line.life -= dt;
        if (line.life <= 0) {
          // Reaparecer en nueva posición
          line.x = 40 + Math.random() * (room.width - 80);
          line.y = 40 + Math.random() * (room.height - 80);
          line.life = 1 + Math.random() * 2;
          line.active = true;
        }
      }
      if (this.warningPhaseTimer <= 0) {
        this.warningPhase = 'none';
        this.activeWarningLines = [];
      }
    }

    // Ataque 3: Rayo horizontal que atraviesa la pantalla
    this.horizontalBeamTimer -= dt;
    if (this.horizontalBeamTimer <= 0 && !this.beamActive) {
      this.horizontalBeamTimer = (this.phase === 2 ? 3 : 5) / speedMult;
      this.beamActive = true;
      this.beamY = 40 + Math.random() * (room.height - 80);
      this.beamTimer = 1.5; // 1.5 segundos de haz
    }

    if (this.beamActive) {
      this.beamTimer -= dt;
      // Dañar al jugador si está en la línea del haz
      if (player.y + player.h > this.beamY - 4 && player.y < this.beamY + 4) {
        if (player.hurt(1, this.x)) {
          // daemon damage applied
        }
      }
      if (this.beamTimer <= 0) {
        this.beamActive = false;
      }
    }

    // Ataque 4: Bolas homing que siguen al jugador
    this.homingOrbTimer -= dt;
    if (this.homingOrbTimer <= 0) {
      this.homingOrbTimer = (this.phase === 2 ? 2.5 : 4) / speedMult;
      // Crear una bola homing
      const orb = {
        x: this.x + this.w / 2,
        y: this.y + this.h / 2,
        w: 6,
        h: 6,
        vx: 0,
        vy: 0,
        damage: 1,
        life: 3, // 3 segundos de seguimiento
        homing: true,
        target: player,
        color: '#ffffff',
      };
      game.projectiles.push(orb);
    }
  }
}

export function createBoss(type, x, y) {
  if (type === 'guardian') return new Guardian(x, y);
  if (type === 'cantora') return new Cantora(x, y);
  if (type === 'forjador') return new Forjador(x, y);
  if (type === 'madre') return new MadreEspora(x, y);
  if (type === 'oruel') return new Oruel(x, y);
  if (type === 'sombra') return new Sombra(x, y);
  if (type === 'coleccionista') return new Coleccionista(x, y);
  if (type === 'titan') return new Titan(x, y);
  if (type === 'vaciomenor') return new VacioMenor(x, y);
  if (type === 'tejedora') return new TejedoraRota(x, y);
  if (type === 'orueljoven') return new OruelJoven(x, y);
  if (type === 'madrevacio') return new MadreVacio(x, y);
  if (type === 'seraph') return new Seraph(x, y);
  throw new Error(`Tipo de jefe desconocido: ${type}`);
}
