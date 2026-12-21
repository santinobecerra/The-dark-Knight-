import { Player, ABILITY_NAMES } from './player.js';
import { createEnemy } from './enemy.js';
import { AMULETS } from './amulets.js';
import { ENDINGS } from './endings.js';
import { SFX, playMusicRegion } from '../core/audio.js';
import { Room, ROOM_DEFS, VIEW_W, VIEW_H } from './rooms.js';
import { overlaps, clamp } from '../core/math.js';

const SAVE_KEY = 'umbralia_save_v1';

export class Game {
  constructor() {
    this.room = null;
    this.player = new Player(0, 0);
    this.camera = { x: 0, y: 0 };
    this.particles = [];
    this.message = null;
    this.messageTimer = 0;
    this.checkpoint = { room: 'umbral_entrada', spawn: 'start' };
    this.brokenWalls = new Set();
    this.flags = {};
    this.projectiles = [];
    this.npcLines = {};
    this.amuletMenuOpen = false;
    this.menuIndex = 0;
    this.cinematic = null;
    this.ending = null;
    this.finalChoice = false;
    this.challengeState = null;
    this.loadRoom('umbral_entrada', 'start');
    this.load();
  }

  loadRoom(id, spawnTag) {
    const def = ROOM_DEFS[id];
    if (!def) throw new Error(`Sala desconocida: ${id}`);
    this.room = new Room(def);
    this.projectiles = [];
    this.room.solids = this.room.solids.filter(
      (s) => !this.brokenWalls.has(`${id}:${s.x},${s.y}`)
    );
    const spawn = def.spawns[spawnTag] || def.spawns.start;
    this.player.x = spawn.x;
    this.player.y = spawn.y;
    this.player.vx = 0;
    this.player.vy = 0;
    playMusicRegion(this.room.region);
    this.updateCamera();
  }

  say(text, seconds = 4) {
    this.message = text;
    this.messageTimer = seconds;
  }

  save() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          room: this.room.id,
          spawn: this.checkpoint.spawn,
          hp: this.player.maxHp,
          soul: this.player.soul,
          abilities: [...this.player.abilities],
          brokenWalls: [...this.brokenWalls],
          flags: this.flags,
          baseMaxHp: this.player.baseMaxHp,
          hpBonus: this.player.hpBonus,
          filoBonus: this.player.filoBonus,
          inventory: [...this.player.inventory],
          equipped: [...this.player.equipped],
          amuletSlots: this.player.amuletSlots,
          checkpoint: this.checkpoint,
        })
      );
    } catch {
      /* storage no disponible */
    }
  }

  load() {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      const cp = data.checkpoint || { room: data.room, spawn: data.spawn || 'start' };
      if (ROOM_DEFS[cp.room]) {
        this.checkpoint = cp;
        this.loadRoom(cp.room, cp.spawn);
        this.player.soul = data.soul || 0;
        if (data.abilities) this.player.abilities = new Set(data.abilities);
        if (data.brokenWalls) {
          this.brokenWalls = new Set(data.brokenWalls);
          this.loadRoom(data.room, this.checkpoint.spawn);
        }
        if (data.flags) this.flags = data.flags;
        if (data.baseMaxHp) this.player.baseMaxHp = data.baseMaxHp;
        if (data.hpBonus) this.player.hpBonus = data.hpBonus;
        if (data.filoBonus) this.player.filoBonus = data.filoBonus;
        if (data.inventory) this.player.inventory = new Set(data.inventory);
        if (data.equipped) this.player.equipped = data.equipped;
        if (data.amuletSlots) this.player.amuletSlots = data.amuletSlots;
        if (cp.x != null) {
          this.player.x = cp.x;
          this.player.y = cp.y;
        }
      }
    } catch {
      /* save corrupto: se ignora */
    }
  }

  spawnWave(waveDef) {
    for (const e of waveDef) {
      const en = createEnemy(e.type, e.x, e.y);
      en.challenge = true;
      this.room.enemies.push(en);
    }
  }

  updateChallenge(dt, input) {
    const c = this.room.challenge;
    if (!c) return;
    if (!this.challengeState && !this.flags[`challenge_${this.room.id}`]) {
      if (overlaps(this.player, c.altar) && input.upPressed) {
        this.challengeState = { wave: 0 };
        this.spawnWave(c.waves[0]);
        this.say(`¡Desafío iniciado! Onda 1/${c.waves.length}`);
      }
      return;
    }
    if (!this.challengeState) return;
    const alive = this.room.enemies.filter((e) => e.challenge && !e.dead);
    if (alive.length > 0) return;
    this.challengeState.wave += 1;
    if (this.challengeState.wave >= c.waves.length) {
      this.flags[`challenge_${this.room.id}`] = true;
      if (c.rewardAmulet) this.player.inventory.add(c.rewardAmulet);
      if (c.rewardSoul) this.player.soul = Math.min(this.player.maxSoul, this.player.soul + c.rewardSoul);
      this.say('¡Desafío completado! Recompensa obtenida.');
      this.challengeState = null;
      this.save();
    } else {
      this.spawnWave(c.waves[this.challengeState.wave]);
      this.say(`Onda ${this.challengeState.wave + 1}/${c.waves.length}`);
    }
  }

  spawnProjectile(x, y, vx, vy, damage, poison = false, tinta = false, friendly = false, options = {}) {
    const projectile = {
      x,
      y,
      w: options.w || 4,
      h: options.h || 4,
      vx,
      vy,
      damage,
      life: options.life || (friendly ? 1.2 : 3),
      poison,
      tinta,
      friendly,
      curve: options.curve || 0,
      homing: options.homing || false,
      color: options.color || null,
      target: options.target || null,
      shape: options.shape || 'square',
    };
    this.projectiles.push(projectile);
    return projectile;
  }

  relicKey(pk) {
    return `relic_${pk.relId}`;
  }

  relicCount() {
    return Object.keys(this.flags).filter((k) => k.startsWith('relic_')).length;
  }

  talkTo(npc) {
    if (npc.shop && !this.flags[`shop_${npc.id}`] && this.player.soul >= npc.shop.cost) {
      this.player.soul -= npc.shop.cost;
      if (npc.shop.item === 'vitality') {
        this.player.maxHp += 1;
        this.player.hp = this.player.maxHp;
      }
      this.flags[`shop_${npc.id}`] = true;
      if (npc.shop.item === 'vitality') {
        this.say(`Comprado a ${npc.name}: Fragmento de vitalidad (+1 vida máxima).`);
      } else if (npc.shop.item === 'soul') {
        this.player.baseMaxSoul += 20;
        this.say(`Comprado a ${npc.name}: Depósito de brasa (+20 brasa máxima).`);
      } else if (npc.shop.item === 'filo') {
        this.player.filoBonus += 1;
        this.say(`Comprado a ${npc.name}: Mejora de filo (+1 daño permanente).`);
      }
      this.save();
      return;
    }
    const lines =
      this.flags.bossDefeated && npc.linesAfterBoss ? npc.linesAfterBoss : npc.lines;
    const i = (this.npcLines[npc.id] || 0) % lines.length;
    this.npcLines[npc.id] = (this.npcLines[npc.id] || 0) + 1;
    this.say(`${npc.name}: ${lines[i]}`, 6);
  }

  spawnParticles(x, y, color, count = 6) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120 - 30,
        life: 0.4 + Math.random() * 0.3,
        color,
      });
    }
  }

  hiloKey(pk) {
    return `hilo_${this.room.id}_${pk.x},${pk.y}`;
  }

  hiloCount() {
    return Object.keys(this.flags).filter((k) => k.startsWith('hilo_')).length;
  }

  startCinematic(id) {
    this.cinematic = { id, page: 0 };
  }

  pickupCollected(pk) {
    const p = this.player;
    if (ABILITY_NAMES[pk.id]) return p.abilities.has(pk.id);
    if (AMULETS[pk.id]) return p.inventory.has(pk.id);
    if (pk.id === 'slot') return !!this.flags[`pk_${this.room.id}_${pk.x},${pk.y}`];
    if (pk.id === 'hilo') return !!this.flags[this.hiloKey(pk)];
    if (pk.id === 'relic') return !!this.flags[this.relicKey(pk)];
    return false;
  }

  update(dt, input) {
    const p = this.player;

    if (input.menuPressed) {
      if (!this.amuletMenuOpen && !p.sitting) {
        this.say('Solo puedes equipar o desequipar amuletos sentado en una banca de descanso.');
      } else {
        this.amuletMenuOpen = !this.amuletMenuOpen;
      }
    }
    if (this.amuletMenuOpen) {
      const list = [...p.inventory];
      if (input.upPressed && list.length)
        this.menuIndex = (this.menuIndex - 1 + list.length) % list.length;
      if (input.downPressed && list.length)
        this.menuIndex = (this.menuIndex + 1) % list.length;
      if (input.attackPressed && list[this.menuIndex]) p.toggleEquip(list[this.menuIndex]);
      return;
    }

    if (this.ending) {
      if (input.attackPressed || input.upPressed) this.ending = null;
      return;
    }

    if (this.cinematic) {
      if (input.attackPressed || input.upPressed) {
        this.cinematic.page += 1;
        if (this.cinematic.page >= ENDINGS[this.cinematic.id].pages.length) {
          const id = this.cinematic.id;
          this.cinematic = null;
          this.ending = id;
          this.flags.endings = [...new Set([...(this.flags.endings || []), id])];
          this.save();
        }
      }
      return;
    }

    if (this.finalChoice) {
      if (input.upPressed && this.hiloCount() >= 7) this.startCinematic('telar');
      else if (input.attackPressed) this.startCinematic('absorcion');
      return;
    }

    p.onBench = !!(this.room.bench && overlaps(p, this.room.bench));
    p.update(dt, input, this.room);
    for (const s of p.sfx) {
      const fn = SFX[s];
      if (fn) fn();
    }
    p.sfx.length = 0;

    if (p.counterRequested) {
      p.counterRequested = false;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      for (const e of this.room.enemies) {
        if (e.dead || e.targetable === false) continue;
        const d = Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy);
        if (d <= 48 && e.takeHit(2, p.x)) {
          e.stun = 0.5;
          this.spawnParticles(e.x + e.w / 2, e.y, '#ffd9a0');
        }
      }
      SFX.hit();
    }

    if (p.castRequested) {
      p.castRequested = false;
      this.spawnProjectile(p.x + p.w / 2, p.y + 6, p.facing * 220, 0, 2, false, false, true);
    }

    if (p.dead && p.deathTimer <= 0) {
      if (this.room.id === 'corona_vacia') {
        this.startCinematic('vacio');
      } else {
        this.loadRoom(this.checkpoint.room, this.checkpoint.spawn);
        if (this.checkpoint.x != null) {
          this.player.x = this.checkpoint.x;
          this.player.y = this.checkpoint.y;
        }
        p.respawn(this.player.x, this.player.y);
        this.say('La brasa parpadea... y vuelve a arder.');
      }
    }

    for (const e of this.room.enemies) e.update(dt, this.room, this.player, this);
    this.updateChallenge(dt, input);

    for (const e of this.room.enemies) {
      if (!e.dead || !e.isBoss || this.flags[`boss_${e.id}`]) continue;
      this.flags[`boss_${e.id}`] = true;
      if (e.id === 'guardian_umbral') {
        this.flags.bossDefeated = true;
        this.say('El Guardián del Umbral cae. El sello tejedoro se rompe.', 6);
      } else if (e.id === 'cantora_vidrio') {
        this.flags.cantorDefeated = true;
        this.player.hpBonus += 1;
        this.player.hp = this.player.maxHp;
        this.say('La Cantora de Vidrio se aquieta. Fragmento de vitalidad obtenido.', 6);
      } else if (e.id === 'forjador_khep') {
        this.player.filoBonus += 1;
        this.say('Forjador de Khep cae. Filo mejorado: +1 daño permanente.', 6);
      } else if (e.id === 'madre_espora') {
        this.player.amuletSlots += 1;
        this.say('Madre Espora se disuelve. Ranura de amuleto obtenida.', 6);
      } else if (e.id === 'madre_vacio') {
        this.player.inventory.add('corazonAbsoluto');
        this.say('La Madre del Vacío se disuelve. Amuleto Corazón Absoluto obtenido.');
      } else if (e.id === 'vacio_menor') {
        this.player.inventory.add('vicioVacio');
        this.say('El Vacío Menor se disuelve. Amuleto Vicio del Vacío obtenido.');
      } else if (e.id === 'coleccionista') {
        this.player.amuletSlots += 1;
        this.say('El Coleccionista suelta una ranura de amuleto.');
      } else if (e.id === 'titan_lodo') {
        this.player.hpBonus += 1;
        this.player.hp = this.player.maxHp;
        this.say('Titán de Lodo cae. Fragmento de vitalidad obtenido.');
      } else if (e.id === 'sombra_portadora') {
        if (e.roseAgain) {
          this.startCinematic('sello');
        } else {
          this.say('La Sombra se deshace. Su juramento queda intacto.');
        }
      } else if (e.isFinalBoss) {
        this.finalChoice = true;
        this.say('Oruel yace ante el Telar. Arriba: completar el Telar · X: absorber su poder.', 10);
      } else {
        this.say(`${e.name} cae.`);
      }
      this.save();
    }

    for (const pr of this.projectiles) {
      if (pr.poison) pr.vy += 400 * dt;
      if (pr.gravity) pr.vy += pr.gravity * dt;
      if (pr.curve) {
        const angle = pr.curve * dt;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const newVx = pr.vx * cos - pr.vy * sin;
        const newVy = pr.vx * sin + pr.vy * cos;
        pr.vx = newVx;
        pr.vy = newVy;
      }
      if (pr.homing && pr.target && !pr.target.dead) {
        const dx = pr.target.x + pr.target.w / 2 - (pr.x + pr.w / 2);
        const dy = pr.target.y + pr.target.h / 2 - (pr.y + pr.h / 2);
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const speed = 80;
        pr.vx = (dx / dist) * speed;
        pr.vy = (dy / dist) * speed;
      }
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.x < 0 || pr.x > this.room.width || pr.y > this.room.height) pr.life = 0;
      if (this.room.solids.some((s) => overlaps(pr, s))) pr.life = 0;
      if (pr.friendly && pr.life > 0) {
        for (const e of this.room.enemies) {
          if (e.dead || e.targetable === false || !overlaps(pr, e.hurtbox)) continue;
          if (e.takeHit(pr.damage, pr.x)) {
            pr.life = 0;
            this.spawnParticles(e.x + e.w / 2, e.y, '#ffd9a0');
          }
          break;
        }
        continue;
      }
      if (
        !pr.friendly &&
        p.attackDot &&
        p.attackActive &&
        p.abilities.has('rebotaje') &&
        overlaps(p.attackBox, pr)
      ) {
        pr.life = 0;
        p.vy = -260;
        continue;
      }
      if (pr.life > 0 && overlaps(pr, p)) {
        if (p.hurt(pr.damage, pr.x)) {
          pr.life = 0;
          if (pr.poison) {
            p.poisonTimer = 6;
            p.poisonTick = 0;
          }
          if (pr.tinta) p.tintaTimer = 6;
        }
      }
    }
    this.projectiles = this.projectiles.filter((pr) => pr.life > 0);

    const box = p.attackBox;
    if (box) {
      for (const e of this.room.enemies) {
        if (e.dead || e.targetable === false || p.hitThisSwing.has(e)) continue;
        if (!overlaps(box, e.hurtbox)) continue;
        if (!e.takeHit(p.attackDamage, p.x)) continue;
        p.hitThisSwing.add(e);
        SFX.hit();
        p.soul = Math.min(p.maxSoul, p.soul + Math.round(e.soulOnHit * p.soulMultiplier));
        this.spawnParticles(e.x + e.w / 2, e.y, '#ffb347');
        if (p.attackDot) p.vy = -220;
        if (e.dead) {
          p.soul = Math.min(
            p.maxSoul,
            p.soul + Math.round(e.soulOnKill * p.soulMultiplier) + p.soulOnKillBonus
          );
          this.spawnParticles(e.x + e.w / 2, e.y, '#ff6644', 12);
        }
      }
    }

    for (const e of this.room.enemies) {
      if (!e.dead && e.targetable !== false && overlaps(p, e.hurtbox))
        p.hurt(e.damage, e.x + e.w / 2);
    }

    if (box) {
      for (const t of this.room.targets) {
        if (t.hit || !overlaps(box, t)) continue;
        t.hit = true;
        if (p.attackDot && p.abilities.has('rebotaje')) p.vy = -260;
        this.spawnParticles(t.x + t.w / 2, t.y + t.h / 2, '#ffd9a0');
        SFX.hit();
        if (this.room.targets.every((tt) => tt.hit) && !this.flags[`blancos_${this.room.id}`]) {
          this.flags[`blancos_${this.room.id}`] = true;
          p.soul = Math.min(p.maxSoul, p.soul + 50);
          this.say('¡Blancos completados! +50 brasa.');
          this.save();
        }
      }
    }

    for (const pk of this.room.pickups) {
      if (this.pickupCollected(pk) || !overlaps(p, pk)) continue;
      if (ABILITY_NAMES[pk.id]) {
        p.abilities.add(pk.id);
        this.say(`Habilidad obtenida: ${ABILITY_NAMES[pk.id]}`);
      } else if (AMULETS[pk.id]) {
        p.inventory.add(pk.id);
        this.say(`Amuleto obtenido: ${AMULETS[pk.id].name}. Pulsa I para equiparlo.`);
      } else if (pk.id === 'slot') {
        p.amuletSlots += 1;
        this.flags[`pk_${this.room.id}_${pk.x},${pk.y}`] = true;
        this.say('Ranura de amuleto obtenida.');
      } else if (pk.id === 'hilo') {
        this.flags[this.hiloKey(pk)] = true;
        this.say(`Hilo de Nombre obtenido (${this.hiloCount()}/7).`);
      } else if (pk.id === 'relic') {
        this.flags[this.relicKey(pk)] = true;
        this.say(pk.text, 6);
      }
      this.spawnParticles(pk.x + 5, pk.y + 5, '#ffd9a0', 14);
      SFX.pickup();
      this.save();
    }

    if (p.dashTimer > 0) {
      const probe = { x: p.x - 3, y: p.y, w: p.w + 6, h: p.h };
      this.room.solids = this.room.solids.filter((s) => {
        if (s.brittle && overlaps(probe, s)) {
          this.brokenWalls.add(`${this.room.id}:${s.x},${s.y}`);
          this.spawnParticles(s.x + s.w / 2, s.y + s.h / 2, '#8a7fb8', 16);
          this.say('La pared quebrada cede ante el Impulso.');
          this.save();
          return false;
        }
        return true;
      });
    }

    if (this.room.bench && overlaps(p, this.room.bench) && input.upPressed) {
      p.hp = p.maxHp;
      p.poisonTimer = 0;
      p.tintaTimer = 0;
      this.checkpoint = { room: this.room.id, spawn: 'start', x: this.room.bench.x, y: this.room.bench.y };
      SFX.bench();
      this.save();
      this.say('Punto de descanso: vitalidad restaurada. Partida guardada.');
    }

    for (const l of this.room.lore) {
      if (overlaps(p, l) && input.upPressed) this.say(l.text, 6);
    }

    for (const n of this.room.npcs) {
      if (overlaps(p, n) && input.upPressed) this.talkTo(n);
    }

    for (const h of this.room.hazards) {
      if (overlaps(p, h)) p.hurt(1, h.x + h.w / 2);
    }

    const boss = this.room.boss;
    if (boss && boss.type === 'sombra' && boss.state === 'sellarse' && !boss.dead) {
      const portal = { x: boss.x - 12, y: boss.y - 24, w: boss.w + 24, h: boss.h + 24 };
      if (overlaps(p, portal) && input.upPressed) {
        this.flags.entradaMente = true;
        this.loadRoom('mente_sombra', 'left');
        this.say('Entras en la mente de la Sombra. Al fondo, el Telar...' );
      }
    }

    for (const exit of this.room.exits) {
      if (!overlaps(p, exit)) continue;
      if (exit.requiresHilos && this.hiloCount() < exit.requiresHilos) {
        if (input.upPressed)
          this.say(`El sello del archivo exige ${exit.requiresHilos} Hilos de Nombre (${this.hiloCount()}/7).`);
        continue;
      }
      if (
        (exit.requiresBoss && !this.flags.bossDefeated) ||
        (exit.requiresFlag && !this.flags[exit.requiresFlag])
      ) {
        if (input.upPressed) this.say('Un sello tejedoro bloquea el paso. Algo gigante lo custodia.');
        continue;
      }
      this.loadRoom(exit.to, exit.spawn);
      break;
    }

    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);

    if (this.messageTimer > 0) {
      this.messageTimer -= dt;
      if (this.messageTimer <= 0) this.message = null;
    }

    this.updateCamera();
  }

  updateCamera() {
    const p = this.player;
    this.camera.x = clamp(p.x + p.w / 2 - VIEW_W / 2, 0, Math.max(0, this.room.width - VIEW_W));
    this.camera.y = clamp(p.y + p.h / 2 - VIEW_H / 2, 0, Math.max(0, this.room.height - VIEW_H));
  }

  draw(ctx) {
    const cam = this.camera;
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (this.room.mind) {
      bg.addColorStop(0, '#e8e0d0');
      bg.addColorStop(1, '#b9a7ff');
    } else {
      bg.addColorStop(0, '#0b0713');
      bg.addColorStop(1, '#1d1230');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

    for (const s of this.room.solids) {
      ctx.fillStyle = s.brittle ? '#4a2f42' : '#241a38';
      ctx.fillRect(s.x, s.y, s.w, s.h);
    }
    ctx.fillStyle = '#3d2c5c';
    for (const s of this.room.solids) ctx.fillRect(s.x, s.y, s.w, 2);
    ctx.fillStyle = '#4a3570';
    for (const pl of this.room.platforms) ctx.fillRect(pl.x, pl.y, pl.w, pl.h);

    if (this.room.challenge) {
      const c = this.room.challenge;
      ctx.fillStyle = this.flags[`challenge_${this.room.id}`] ? '#3a4a3a' : '#ffd9a0';
      ctx.fillRect(c.altar.x, c.altar.y, c.altar.w, c.altar.h);
    }

    for (const t of this.room.targets) {
      ctx.fillStyle = t.hit ? '#3a3a4a' : '#ffd9a0';
      ctx.beginPath();
      ctx.arc(t.x + t.w / 2, t.y + t.h / 2, t.w / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    const bossNow = this.room.boss;
    if (bossNow && bossNow.type === 'sombra' && bossNow.state === 'sellarse' && !bossNow.dead) {
      ctx.strokeStyle = '#ffd9a0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bossNow.x + bossNow.w / 2, bossNow.y + bossNow.h / 2, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd9a0';
      ctx.font = '8px monospace';
      ctx.fillText(`portal mental ${Math.ceil(bossNow.sealTimer)}s`, bossNow.x - 20, bossNow.y - 30);
    }

    for (const w of this.room.waters) {
      ctx.fillStyle = 'rgba(60,120,140,0.25)';
      ctx.fillRect(w.x, w.y, w.w, w.h);
    }

    ctx.fillStyle = '#a03050';
    for (const h of this.room.hazards) {
      for (let x = h.x; x < h.x + h.w; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, h.y + h.h);
        ctx.lineTo(x + 3, h.y);
        ctx.lineTo(x + 6, h.y + h.h);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (this.room.bench) {
      const b = this.room.bench;
      ctx.fillStyle = '#2e4a3a';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#7ddfa1';
      ctx.fillRect(b.x + 4, b.y - 6, 8, 6);
    }

    for (const l of this.room.lore) {
      ctx.fillStyle = '#6a5acd';
      ctx.fillRect(l.x, l.y, l.w, l.h);
      ctx.fillStyle = '#b9a7ff';
      ctx.fillRect(l.x + 3, l.y - 4, 6, 4);
    }

    for (const pk of this.room.pickups) {
      if (this.pickupCollected(pk)) continue;
      ctx.fillStyle = '#ffd9a0';
      ctx.beginPath();
      ctx.moveTo(pk.x + pk.w / 2, pk.y);
      ctx.lineTo(pk.x + pk.w, pk.y + pk.h / 2);
      ctx.lineTo(pk.x + pk.w / 2, pk.y + pk.h);
      ctx.lineTo(pk.x, pk.y + pk.h / 2);
      ctx.closePath();
      ctx.fill();
    }

    for (const n of this.room.npcs) {
      ctx.fillStyle = '#3a5a8a';
      ctx.fillRect(n.x, n.y + 4, n.w, n.h - 4);
      ctx.fillStyle = '#c9b8a0';
      ctx.fillRect(n.x + 3, n.y, 6, 5);
    }

    for (const e of this.room.enemies) {
      if (e.dead) continue;
      let color = '#8a4a5a';
      if (e.type === 'spitter') color = '#5a7a4a';
      else if (e.type === 'luminaria') color = '#c9a24a';
      else if (e.type === 'acechador') color = '#6a4a8a';
      else if (e.type === 'esporero') color = '#7a9a4a';
      else if (e.type === 'nado') color = '#4a8a9a';
      else if (e.type === 'bibliofago') color = '#3a2a4a';
      else if (e.type === 'corredor') color = '#a05a2e';
      else if (e.type === 'bombero') color = '#c05a2e';
      else if (e.type === 'vaciomenor') color = e.phase === 2 ? '#3a2430' : '#6a5acd';
      else if (e.type === 'centella') color = '#ffd9a0';
      else if (e.type === 'escudo') color = '#8a8f98';
      else if (e.type === 'lanzador') color = '#6a7a4a';
      else if (e.type === 'centinela') color = '#6a5acd';
      else if (e.type === 'tejedora') color = '#b9a7ff';
      else if (e.type === 'orueljoven') color = '#8ab8f0';
      else if (e.type === 'volcan') color = '#c05a2e';
      else if (e.type === 'espectro') color = '#8ab8f0';
      else if (e.type === 'perseguidor') color = '#a03050';
      else if (e.type === 'arcana') color = '#b9a7ff';
      else if (e.type === 'morsa') color = '#8a7fb8';
      else if (e.type === 'madrevacio') color = e.phase === 3 ? '#3a2430' : '#6a5acd';
      else if (e.type === 'seraph') color = '#fff8e7';
      else if (e.type === 'madre') color = e.phase === 2 ? '#a4d65a' : '#6a9a3a';
      else if (e.type === 'cantora') color = e.phase === 2 ? '#8ab8f0' : '#5a8ad0';
      else if (e.type === 'forjador') color = e.phase === 2 ? '#c05a2e' : '#8a4a2e';
      else if (e.type === 'sombra') color = e.state === 'sellarse' ? '#ffd9a0' : '#2c3f52';
      else if (e.type === 'oruel') color = e.phase === 3 ? '#3a2430' : '#6a5acd';
      else if (e.isBoss) color = e.phase === 2 ? '#a03050' : '#7a2e4a';
      if (e.targetable === false) ctx.globalAlpha = 0.25;
      ctx.fillStyle = color;
      ctx.fillRect(e.x, e.y, e.w, e.h);
      ctx.globalAlpha = 1;
      if (e.type !== 'seraph') {
        ctx.fillStyle = '#ffd7a1';
        ctx.fillRect(e.x + (e.vx >= 0 ? e.w - 4 : 1), e.y + 2, 2, 2);
      }
    }

    for (const e of this.room.enemies) {
      if (e.type !== 'seraph' || e.dead) continue;
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;

      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 8);
      ctx.lineTo(cx - 24, cy - 16);
      ctx.lineTo(cx - 20, cy + 4);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 8);
      ctx.lineTo(cx + 24, cy - 16);
      ctx.lineTo(cx + 20, cy + 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(cx - 4, cy - 6);
      ctx.lineTo(cx - 20, cy - 12);
      ctx.lineTo(cx - 16, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 6);
      ctx.lineTo(cx + 20, cy - 12);
      ctx.lineTo(cx + 16, cy + 2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd700';
      const crownY = e.y - 6;
      ctx.beginPath();
      ctx.moveTo(cx - 3, crownY + 6);
      ctx.lineTo(cx, crownY - 4);
      ctx.lineTo(cx + 3, crownY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 8, crownY + 6);
      ctx.lineTo(cx - 6, crownY);
      ctx.lineTo(cx - 4, crownY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + 4, crownY + 6);
      ctx.lineTo(cx + 6, crownY);
      ctx.lineTo(cx + 8, crownY + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) {
        const featherY = e.y + 22 + i * 5;
        ctx.beginPath();
        ctx.moveTo(cx - 7, featherY);
        ctx.lineTo(cx, featherY + 4);
        ctx.lineTo(cx + 7, featherY);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.moveTo(cx, e.y + 18);
      ctx.bezierCurveTo(cx - 12, e.y + 10, cx - 8, e.y + 3, cx - 3, e.y + 5);
      ctx.bezierCurveTo(cx - 1, e.y + 6, cx, e.y + 7, cx, e.y + 8);
      ctx.bezierCurveTo(cx, e.y + 7, cx + 1, e.y + 6, cx + 3, e.y + 5);
      ctx.bezierCurveTo(cx + 8, e.y + 3, cx + 12, e.y + 10, cx, e.y + 18);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd700';
      ctx.fillRect(cx - 3, e.y + 10, 2, 2);
      ctx.fillRect(cx + 1, e.y + 10, 2, 2);
    }

    for (const e of this.room.enemies) {
      if (e.type !== 'seraph' || e.dead) continue;
      const originX = e.x + e.w / 2;
      const originY = e.y + e.h / 2;
      if (e.warningPhase === 'warning' || e.warningPhase === 'active') {
        for (const line of e.warningLines) {
          if (e.warningPhase === 'warning') {
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(line.x, line.y);
            ctx.stroke();
          } else if (line.visible) {
            ctx.globalAlpha = Math.min(1, line.timer * 2);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(line.x, line.y);
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(line.x, line.y);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      if (e.beamActive && e.beamTimer > 0) {
        ctx.globalAlpha = Math.min(1, e.beamTimer * 2);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(e.beamX, e.beamY);
        ctx.lineTo(e.beamX + e.beamLength, e.beamY);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(e.beamX, e.beamY);
        ctx.lineTo(e.beamX + e.beamLength, e.beamY);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    ctx.lineWidth = 1;

    for (const pr of this.projectiles) {
      ctx.fillStyle = pr.color || (pr.friendly
        ? '#ffd9a0'
        : pr.tinta
          ? '#3a2a4a'
          : pr.poison
            ? '#7ddfa1'
            : '#ff9a3c');
      if (pr.shape === 'orb') {
        ctx.beginPath();
        ctx.arc(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.w / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.shape === 'knife') {
        ctx.save();
        ctx.translate(pr.x + pr.w / 2, pr.y + pr.h / 2);
        ctx.rotate(Math.atan2(pr.vy, pr.vx));
        ctx.beginPath();
        ctx.moveTo(pr.w / 2, 0);
        ctx.lineTo(-pr.w / 2, -pr.h / 2);
        ctx.lineTo(-pr.w / 2, pr.h / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillRect(pr.x, pr.y, pr.w, pr.h);
      }
    }

    this.drawPlayer(ctx);

    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, 2, 2);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    const glow = ctx.createRadialGradient(
      this.player.x - cam.x + this.player.w / 2,
      this.player.y - cam.y + this.player.h / 2,
      4,
      this.player.x - cam.x + this.player.w / 2,
      this.player.y - cam.y + this.player.h / 2,
      60
    );
    glow.addColorStop(0, 'rgba(255,160,60,0.12)');
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    this.drawHud(ctx);
    if (this.amuletMenuOpen) this.drawAmuletMenu(ctx);
    if (this.finalChoice) this.drawFinalChoice(ctx);
    if (this.cinematic) this.drawCinematic(ctx);
    if (this.ending) this.drawEnding(ctx);
  }

  wrapText(text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (const w of words) {
      if ((line + ' ' + w).trim().length > maxChars) {
        lines.push(line.trim());
        line = w;
      } else {
        line += ' ' + w;
      }
    }
    if (line.trim()) lines.push(line.trim());
    return lines;
  }

  drawFinalChoice(ctx) {
    ctx.fillStyle = 'rgba(10,6,18,0.9)';
    ctx.fillRect(40, VIEW_H / 2 - 30, VIEW_W - 80, 60);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '8px monospace';
    ctx.fillText('El Gran Telar espera a Oruel.', 50, VIEW_H / 2 - 12);
    ctx.fillText(
      `Arriba: completar el Telar (${this.hiloCount()}/7 Hilos) · X: absorber su poder`,
      50,
      VIEW_H / 2 + 4
    );
  }

  drawCinematic(ctx) {
    const e = ENDINGS[this.cinematic.id];
    ctx.fillStyle = 'rgba(5,3,10,0.96)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#e8e0d0';
    ctx.font = '8px monospace';
    const lines = this.wrapText(e.pages[this.cinematic.page], 58);
    lines.forEach((line, i) => ctx.fillText(line, 30, 90 + i * 12));
    ctx.fillStyle = '#9a8fb8';
    ctx.fillText('X / Arriba: continuar', 30, VIEW_H - 20);
  }

  drawEnding(ctx) {
    const e = ENDINGS[this.ending];
    ctx.fillStyle = '#05030a';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '8px monospace';
    ctx.fillText(e.title, 30, 60);
    ctx.fillStyle = '#e8e0d0';
    this.wrapText(e.footer, 58).forEach((line, i) => ctx.fillText(line, 30, 90 + i * 12));
    ctx.fillStyle = '#9a8fb8';
    ctx.fillText(`Finales desbloqueados: ${(this.flags.endings || []).length}/3`, 30, 140);
    ctx.fillText('X / Arriba: seguir explorando', 30, VIEW_H - 20);
  }

  drawAmuletMenu(ctx) {
    ctx.fillStyle = 'rgba(10,6,18,0.92)';
    ctx.fillRect(40, 30, VIEW_W - 80, VIEW_H - 60);
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '8px monospace';
    ctx.fillText(
      `Amuletos (${this.player.equipped.length}/${this.player.amuletSlots} ranuras)`,
      50,
      44
    );
    const list = [...this.player.inventory];
    if (!list.length) ctx.fillText('Sin amuletos. Explora para encontrarlos.', 50, 60);
    list.forEach((id, i) => {
      const a = AMULETS[id];
      const y = 60 + i * 22;
      ctx.fillStyle = i === this.menuIndex ? '#ffd9a0' : '#e8e0d0';
      ctx.fillText(`${this.player.isEquipped(id) ? '[E]' : '[ ]'} ${a.name}`, 50, y);
      ctx.fillStyle = '#9a8fb8';
      ctx.fillText(a.description, 60, y + 9, VIEW_W - 120);
    });
    ctx.fillStyle = '#e8e0d0';
    ctx.fillText('Arriba/Abajo: elegir · X: equipar · I: cerrar', 50, VIEW_H - 40);
  }

  drawPlayer(ctx) {
    const p = this.player;
    if (p.dead) return;
    if (p.invuln > 0 && Math.floor(p.invuln * 20) % 2 === 0) return;
    ctx.fillStyle = '#1c2733';
    ctx.fillRect(p.x, p.y + 4, p.w, p.h - 4);
    ctx.fillStyle = '#2c3f52';
    ctx.fillRect(p.x - 1, p.y + 6, p.w + 2, p.h - 8);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(p.x + p.w / 2 - 1, p.y + 6, 2, 3);
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(p.x + (p.facing > 0 ? p.w - 3 : 1), p.y + 2, 2, 2);

    if (p.charged) {
      ctx.strokeStyle = '#ffd9a0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x + p.w / 2, p.y + p.h / 2, 11, 0, Math.PI * 2);
      ctx.stroke();
    }

    const box = p.attackBox;
    if (box) {
      ctx.strokeStyle = p.attackCharged ? '#ff9a3c' : '#ffd9a0';
      ctx.lineWidth = p.attackCharged ? 2 : 1;
      ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
    }
  }

  drawHud(ctx) {
    const p = this.player;
    for (let i = 0; i < p.maxHp; i++) {
      ctx.fillStyle = i < p.hp ? '#e4572e' : '#3a2430';
      ctx.fillRect(6 + i * 8, 6, 6, 6);
    }
    ctx.fillStyle = '#ffd9a0';
    ctx.font = '8px monospace';
    ctx.fillText(`brasa: ${p.soul}`, 6, 22);
    ctx.fillText(this.room.name, 6, VIEW_H - 6);
    if (this.challengeState) {
      ctx.fillStyle = '#ffd9a0';
      ctx.fillText(
        `Desafío: onda ${this.challengeState.wave + 1}/${this.room.challenge.waves.length}`,
        6,
        52
      );
    }
    if (p.poisonTimer > 0) {
      ctx.fillStyle = '#7ddfa1';
      ctx.fillText(`veneno ${Math.ceil(p.poisonTimer)}s`, 6, 32);
    }
    if (p.tintaTimer > 0) {
      ctx.fillStyle = '#9a8fb8';
      ctx.fillText(`tinta ${Math.ceil(p.tintaTimer)}s`, 6, 42);
    }

    const boss = this.room.boss;
    if (boss && !boss.dead) {
      ctx.fillStyle = '#2a1020';
      ctx.fillRect(VIEW_W / 2 - 60, 8, 120, 6);
      ctx.fillStyle = boss.phase === 2 ? '#a03050' : '#7a2e4a';
      ctx.fillRect(VIEW_W / 2 - 60, 8, (120 * boss.hp) / boss.maxHp, 6);
      ctx.fillStyle = '#e8e0d0';
      ctx.fillText(boss.name, VIEW_W / 2 - 60, 24);
      if (boss.type === 'sombra') {
        ctx.fillText(
          boss.state === 'sellarse' ? 'sellándose...' : `fase ${boss.phase}/5`,
          VIEW_W / 2 - 60,
          34
        );
      }
    }

    if (this.message) {
      ctx.fillStyle = 'rgba(10,6,18,0.85)';
      ctx.fillRect(20, VIEW_H - 40, VIEW_W - 40, 24);
      ctx.fillStyle = '#e8e0d0';
      ctx.fillText(this.message, 26, VIEW_H - 25, VIEW_W - 52);
    }
  }
}
