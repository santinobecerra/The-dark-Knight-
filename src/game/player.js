import { moveBody } from './physics.js';
import { clamp, overlaps } from '../core/math.js';

export const PLAYER_DEFAULTS = {
  w: 10,
  h: 16,
  speed: 90,
  jumpVel: -340,
  gravity: 1500,
  maxFall: 420,
  maxHp: 5,
};

export const ATTACK_DURATION = 0.3;
export const ATTACK_ACTIVE_FROM = 0.08;
export const ATTACK_ACTIVE_TO = 0.2;
export const ATTACK_DAMAGE = 1;

export const DASH_SPEED = 260;
export const DASH_TIME = 0.18;
export const DASH_COOLDOWN = 0.55;
export const CHARGE_TIME = 0.5;

export const ABILITY_NAMES = {
  doubleJump: 'Salto Dual',
  dash: 'Impulso de Brasa',
  wallJump: 'Agarre de Pared',
  corteAscendente: 'Corte Ascendente',
  rafagaBrasa: 'Ráfaga de Brasa',
  saltoTriple: 'Salto Triple',
  golpePoder: 'Golpe de Poder',
  desliz: 'Desliz',
  impulsoVertical: 'Impulso Vertical',
  curacion: 'Curación de Brasa',
  golpeGiratorio: 'Golpe Giratorio',
  agarrarse: 'Agarre de Saliente',
  contraataque: 'Contraataque',
  rebotaje: 'Rebotaje Mejorado',
};

export class Player {
  constructor(x, y) {
    const { speed, maxHp, ...rest } = PLAYER_DEFAULTS;
    Object.assign(this, rest);
    this.baseSpeed = speed;
    this.baseMaxHp = maxHp;
    this.hpBonus = 0;
    this.filoBonus = 0;
    this.inventory = new Set();
    this.equipped = [];
    this.amuletSlots = 1;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.hitWall = false;
    this.hitWallDir = 0;

    this.hp = this.baseMaxHp;
    this.baseMaxSoul = 99;
    this.soul = 0;
    this.poisonTimer = 0;
    this.poisonTick = 0;
    this.inWater = false;
    this.regenTimer = 0;
    this.sitting = false;
    this.onBench = false;
    this.tintaTimer = 0;
    this.attackUp = false;
    this.castRequested = false;
    this.sfx = [];
    this.attackPower = false;
    this.attackSpin = false;
    this.swingDuration = ATTACK_DURATION;
    this.sliding = false;
    this.slideTimer = 0;
    this.spinTimer = 0;
    this.healCooldown = 0;
    this.verticalTimer = 0;
    this.hanging = false;
    this.hangPlatform = null;
    this.parryTimer = 0;
    this.counterRequested = false;

    this.abilities = new Set();
    this.jumpsUsed = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashDir = 1;
    this.wallJumpLock = 0;
    this.wallCoyote = 0;

    this.attackTimer = 0;
    this.attackDot = false;
    this.attackCharged = false;
    this.chargeTimer = 0;
    this.charged = false;
    this.hitThisSwing = new Set();
    this.invuln = 0;
    this.coyote = 0;
    this.jumpBuffer = 0;
    this.dropTimer = 0;
    this.dead = false;
    this.deathTimer = 0;
  }

  get speed() {
    let m = 1;
    if (this.isEquipped('pasoLigero')) m += 0.2;
    if (this.isEquipped('corazaHilo')) m -= 0.15;
    if (this.isEquipped('pesadumbre')) m -= 0.1;
    if (this.isEquipped('corazonTitanio')) m -= 0.1;
    if (this.isEquipped('brisaRapida')) m += 0.1;
    if (this.tintaTimer > 0) m *= 0.5;
    return this.baseSpeed * m;
  }

  get maxHp() {
    return (
      this.baseMaxHp +
      this.hpBonus +
      (this.isEquipped('corazonLargo') ? 2 : 0) +
      (this.isEquipped('corazonGemelo') ? 1 : 0) +
      (this.isEquipped('corazonTitanio') ? 2 : 0) -
      (this.isEquipped('brisaRapida') ? 1 : 0) -
      (this.isEquipped('pesadilla') ? 2 : 0) -
      (this.isEquipped('corazonFragil') ? 3 : 0) -
      (this.isEquipped('corazonAbsoluto') ? -2 : 0) -
      (this.isEquipped('nudoSangre') ? 1 : 0)
    );
  }

  get maxSoul() {
    return (
      this.baseMaxSoul +
      (this.isEquipped('depositoBrasa') ? 30 : 0) +
      (this.isEquipped('brisaEterna') ? 20 : 0) -
      (this.isEquipped('ladronBrasa') ? 20 : 0)
    );
  }

  get attackDuration() {
    return ATTACK_DURATION * (this.isEquipped('garraAfila') ? 0.75 : 1);
  }

  set maxHp(v) {
    this.baseMaxHp = v;
  }

  get attackDamage() {
    let d = 1 + this.filoBonus + (this.isEquipped('nudoSangre') ? 1 : 0);
    if (this.isEquipped('pesadumbre')) d += 1;
    if (this.isEquipped('pesadilla')) d += 2;
    if (this.isEquipped('corazonFragil')) d += 3;
    if (this.isEquipped('corazonAbsoluto')) d += 1;
    if (this.isEquipped('vicioVacio')) d += 1;
    if (this.attackCharged && this.attackActive) d += 1;
    if (this.attackPower && this.attackActive) d += 1;
    if (this.attackSpin && this.attackActive) d += 1;
    return d;
  }

  get soulOnKillBonus() {
    return this.isEquipped('uroboros') ? 10 : 0;
  }

  get soulMultiplier() {
    let m = 1;
    if (this.isEquipped('corazonBrasa')) m += 0.5;
    if (this.isEquipped('ladronBrasa')) m += 0.25;
    if (this.isEquipped('brisaEterna')) m += 0.1;
    return m;
  }

  isEquipped(id) {
    return this.equipped.includes(id);
  }

  toggleEquip(id) {
    if (!this.inventory.has(id)) return false;
    if (this.isEquipped(id)) {
      this.equipped = this.equipped.filter((a) => a !== id);
    } else {
      if (this.equipped.length >= this.amuletSlots) return false;
      this.equipped.push(id);
    }
    this.hp = Math.min(this.hp, this.maxHp);
    return true;
  }

  get attackElapsed() {
    return this.swingDuration - this.attackTimer;
  }

  get isAttacking() {
    return this.attackTimer > 0;
  }

  get attackActive() {
    const e = this.attackElapsed;
    return this.attackTimer > 0 && e >= ATTACK_ACTIVE_FROM && e <= ATTACK_ACTIVE_TO;
  }

  get attackBox() {
    if (!this.attackActive) return null;
    if (this.attackDot) {
      return { x: this.x - 2, y: this.y + this.h, w: this.w + 4, h: 14 };
    }
    if (this.attackUp && this.abilities.has('corteAscendente')) {
      return { x: this.x - 4, y: this.y - 16, w: this.w + 8, h: 16 };
    }
    if (this.attackPower) {
      return { x: this.x - 8, y: this.y + this.h - 6, w: this.w + 16, h: 10 };
    }
    if (this.attackSpin) {
      return { x: this.x - 12, y: this.y - 12, w: this.w + 24, h: this.h + 24 };
    }
    const w = this.attackCharged ? 26 : 18;
    const h = this.attackCharged ? 18 : 14;
    return {
      x: this.facing > 0 ? this.x + this.w - 2 : this.x - w + 2,
      y: this.y + 1,
      w,
      h,
    };
  }

  update(dt, input, room) {
    if (this.dead) {
      this.deathTimer -= dt;
      return;
    }

    this.invuln = Math.max(0, this.invuln - dt);
    this.tintaTimer = Math.max(0, this.tintaTimer - dt);

    this.inWater = !!(room.waters && room.waters.some((w) => overlaps(this, w)));

    const canRegen = this.isEquipped('corazonRegenerante') || this.isEquipped('corazonRenacentista');
    if (canRegen && this.hp < this.maxHp) {
      this.regenTimer += dt;
      if (this.regenTimer >= (this.isEquipped('corazonRenacentista') ? 7.5 : 15)) {
        this.regenTimer = 0;
        this.hp = Math.min(this.maxHp, this.hp + 1);
      }
    } else if (this.hp >= this.maxHp) {
      this.regenTimer = 0;
    }

    if (this.poisonTimer > 0) {
      this.poisonTimer -= dt;
      this.poisonTick += dt;
      if (this.poisonTick >= 3) {
        this.poisonTick = 0;
        this.hp -= 1;
        if (this.hp <= 0) {
          this.hp = 0;
          this.dead = true;
          this.deathTimer = 1.2;
        }
      }
    }

    this.dropTimer = Math.max(0, this.dropTimer - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.wallJumpLock = Math.max(0, this.wallJumpLock - dt);
    this.wallCoyote = Math.max(0, this.wallCoyote - dt);

    if (input.downPressed && this.onBench) this.sitting = true;
    if (this.sitting && (input.jumpPressed || input.dashPressed || input.left || input.right)) {
      this.sitting = false;
    }

    if (this.sitting) {
      this.vx = 0;
      this.vy = Math.min(this.vy + this.gravity * dt, this.maxFall);
      moveBody(this, room.solids, room.platforms, dt);
      return;
    }

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0 && !this.isAttacking && this.dashTimer <= 0) this.facing = dir;

    if (input.jumpPressed) this.jumpBuffer = 0.12;
    else this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);

    if (this.grounded) {
      this.coyote = 0.1;
      this.jumpsUsed = 0;
    } else {
      this.coyote = Math.max(0, this.coyote - dt);
      if (this.coyote <= 0 && this.jumpsUsed === 0) this.jumpsUsed = 1;
    }

    if (this.hitWall) this.wallCoyote = 0.1;

    if (this.sliding) {
      this.slideTimer -= dt;
      this.vx = this.facing * 170;
      this.vy = Math.min(this.vy + this.gravity * dt, this.maxFall);
      moveBody(this, room.solids, room.platforms, dt);
      if (this.slideTimer <= 0) {
        const standBox = { x: this.x, y: this.y - 8, w: this.w, h: 16 };
        const blocked = room.solids.some((s) => overlaps(standBox, s));
        if (!blocked) {
          this.h = 16;
          this.y -= 8;
          this.sliding = false;
        } else {
          this.slideTimer = 0.1;
        }
      }
      this.x = clamp(this.x, 0, room.width - this.w);
      return;
    }

    if (
      input.down &&
      input.dashPressed &&
      this.grounded &&
      this.abilities.has('desliz')
    ) {
      this.sliding = true;
      this.slideTimer = 0.5;
      this.h = 8;
      this.y += 8;
      if (dir !== 0) this.facing = dir;
      this.sfx.push('jump');
      return;
    }

    if (input.up && input.dashPressed && this.abilities.has('impulsoVertical') && this.dashCooldown <= 0) {
      this.vy = -280;
      this.verticalTimer = 0.15;
      this.dashCooldown = 0.5;
      this.sfx.push('jump');
    }
    this.verticalTimer = Math.max(0, this.verticalTimer - dt);

    if (
      input.dashPressed &&
      !input.up &&
      this.abilities.has('dash') &&
      this.dashCooldown <= 0 &&
      this.dashTimer <= 0
    ) {
      this.dashTimer = DASH_TIME;
      this.dashCooldown = DASH_COOLDOWN;
      this.dashDir = dir !== 0 ? dir : this.facing;
      this.facing = this.dashDir;
      this.vy = 0;
      this.invuln = Math.max(this.invuln, DASH_TIME + 0.05);
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx = this.dashDir * DASH_SPEED;
      this.vy = 0;
      moveBody(this, room.solids, room.platforms, dt);
      this.x = clamp(this.x, 0, room.width - this.w);
      return;
    }

    const wantsDrop = input.down && input.jumpPressed && this.grounded;
    if (wantsDrop) {
      this.dropTimer = 0.2;
      this.y += 2;
      this.grounded = false;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.jumpsUsed = 1;
    } else if (
      this.jumpBuffer > 0 &&
      this.abilities.has('wallJump') &&
      !this.grounded &&
      this.wallCoyote > 0
    ) {
      this.vy = this.jumpVel;
      this.sfx.push('jump');
      this.vx = -this.hitWallDir * 170;
      this.wallJumpLock = 0.15;
      this.jumpBuffer = 0;
      this.jumpsUsed = 0;
      this.facing = -this.hitWallDir;
    } else if (this.jumpBuffer > 0) {
      const maxJumps = this.abilities.has('saltoTriple')
        ? 3
        : this.abilities.has('doubleJump')
          ? 2
          : 1;
      if (this.coyote > 0) {
        this.vy = this.jumpVel;
        this.sfx.push('jump');
        this.coyote = 0;
        this.jumpBuffer = 0;
        this.jumpsUsed = 1;
        this.grounded = false;
      } else if (this.jumpsUsed < maxJumps) {
        this.vy = this.jumpVel;
        if (this.isEquipped('segundoAire')) this.dashCooldown = 0;
        this.sfx.push('jump');
        this.jumpBuffer = 0;
        this.jumpsUsed += 1;
      }
    }

    if (!input.jump && this.vy < -120) this.vy = -120;
    if (this.wallJumpLock <= 0) this.vx = dir * this.speed;

    if (input.attack && !this.isAttacking) {
      this.chargeTimer += dt;
      if (this.chargeTimer >= CHARGE_TIME) this.charged = true;
    } else if (!input.attack) {
      if (this.charged) {
        this.sfx.push('attack');
        if (this.abilities.has('contraataque')) this.parryTimer = 0.25;
        this.swingDuration = this.attackDuration;
        this.attackTimer = this.swingDuration;
        this.attackCharged = true;
        this.attackDot = false;
        this.hitThisSwing.clear();
        this.charged = false;
        this.chargeTimer = 0;
      } else {
        this.chargeTimer = 0;
      }
    }

    const rafagaCost = this.isEquipped('brasaInfinita') ? 0 : this.isEquipped('escudoBrasa') ? 5 : 10;
    if (
      input.abilityPressed &&
      this.abilities.has('golpeGiratorio') &&
      this.soul >= 15 &&
      !this.isAttacking
    ) {
      this.soul -= 15;
      this.swingDuration = this.attackDuration;
      this.attackTimer = this.swingDuration;
      this.attackSpin = true;
      this.attackPower = false;
      this.attackDot = false;
      this.hitThisSwing.clear();
      this.sfx.push('attack');
    } else if (
      input.abilityPressed &&
      this.abilities.has('rafagaBrasa') &&
      this.soul >= rafagaCost &&
      !this.isAttacking
    ) {
      this.soul -= rafagaCost;
      this.castRequested = true;
      this.sfx.push('cast');
    }

    if (input.healPressed && this.abilities.has('curacion') && this.healCooldown <= 0) {
      if (this.soul >= 30 && this.hp < this.maxHp) {
        this.soul -= 30;
        this.hp = Math.min(this.maxHp, this.hp + 1);
        this.healCooldown = 5;
        this.sfx.push('pickup');
      }
    }
    this.healCooldown = Math.max(0, this.healCooldown - dt);
    this.parryTimer = Math.max(0, this.parryTimer - dt);

    if (input.attackPressed && this.attackTimer <= 0) {
      this.sfx.push('attack');
      if (this.abilities.has('contraataque')) this.parryTimer = 0.25;
      if (input.down && this.grounded && this.abilities.has('golpePoder')) {
        this.swingDuration = this.attackDuration * 1.4;
        this.attackTimer = this.swingDuration;
        this.attackPower = true;
        this.attackDot = false;
        this.attackUp = false;
      } else {
        this.swingDuration = this.attackDuration;
        this.attackTimer = this.swingDuration;
        this.attackPower = false;
        this.attackDot = !this.grounded && !!input.down;
        this.attackUp = !!input.up;
      }
      this.attackCharged = false;
      this.hitThisSwing.clear();
      this.chargeTimer = 0;
      this.charged = false;
    }
    this.attackTimer = Math.max(0, this.attackTimer - dt);
    if (this.attackTimer <= 0) {
      this.attackCharged = false;
      this.attackPower = false;
      this.attackSpin = false;
    }

    if (this.hanging) {
      this.vx = 0;
      this.vy = 0;
      if (input.jumpPressed) {
        this.y = this.hangPlatform.y - this.h;
        this.x += this.hangSide > 0 ? 4 : -4;
        this.grounded = true;
        this.hanging = false;
        this.sfx.push('jump');
      } else if (input.down) {
        this.hanging = false;
        this.vy = 60;
      }
      return;
    }

    if (!this.grounded && this.vy > 0 && this.abilities.has('agarrarse')) {
      for (const pl of room.platforms) {
        const bottom = this.y + this.h;
        if (bottom < pl.y - 2 || bottom > pl.y + 10) continue;
        if (input.right && this.x + this.w >= pl.x - 4 && this.x + this.w <= pl.x + 6) {
          this.hanging = true;
          this.hangPlatform = pl;
          this.hangSide = 1;
          this.x = pl.x - this.w;
          this.vx = 0;
          this.vy = 0;
          return;
        }
        if (input.left && this.x <= pl.x + pl.w + 4 && this.x >= pl.x + pl.w - 6) {
          this.hanging = true;
          this.hangPlatform = pl;
          this.hangSide = -1;
          this.x = pl.x + pl.w;
          this.vx = 0;
          this.vy = 0;
          return;
        }
      }
    }

    this.vy = Math.min(
      this.vy + this.gravity * (this.verticalTimer > 0 ? 0.2 : this.inWater ? 0.25 : 1) * dt,
      this.inWater ? 90 : this.maxFall
    );
    if (this.inWater && input.jump && this.vy > -110) this.vy = -110;

    moveBody(this, room.solids, room.platforms, dt, { dropThrough: this.dropTimer > 0 });

    this.x = clamp(this.x, 0, room.width - this.w);
    if (this.grounded) this.jumpsUsed = 0;
    if (this.y > room.height + 40) this.hurt(99, this.x);
  }

  hurt(amount, fromX) {
    if (this.dead || this.invuln > 0) return false;
    if (this.abilities.has('contraataque') && this.parryTimer > 0) {
      this.parryTimer = 0;
      this.counterRequested = true;
      this.invuln = 0.2;
      return false;
    }
    if (this.isEquipped('corazaHilo')) amount = Math.max(0, amount - 1);
    if (this.isEquipped('vicioVacio')) amount += 1;
    if (amount <= 0) return false;
    this.hp -= amount;
    this.sfx.push('hurt');
    this.invuln = 1 + (this.isEquipped('corazonEscudo') ? 0.5 : 0);
    const dir = this.x + this.w / 2 < fromX ? -1 : 1;
    this.vx = dir * 140;
    this.vy = -160;
    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      this.deathTimer = 1.2;
    }
    return true;
  }

  respawn(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.hp = this.maxHp;
    this.soul = this.isEquipped('apegoBrasa') ? Math.floor(this.soul / 2) : 0;
    this.dead = false;
    this.deathTimer = 0;
    this.invuln = 1;
    this.attackTimer = 0;
  }
}
