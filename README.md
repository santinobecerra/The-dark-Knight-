# UMBRALIA

Metroidvania 2D de acción y exploración. Mundo, historia, personajes y recursos **originales**.
Motor propio en JavaScript (ES Modules) + HTML5 Canvas 2D, **sin dependencias**.

## Ejecutar

Los ES Modules necesitan un servidor estático (no funciona con `file://`):

```bash
npm start          # python3 -m http.server 8000
# abrir http://localhost:8000
```

## Controles

| Acción | Teclado | Gamepad |
|---|---|---|
| Mover | Flechas / WASD | Stick / D-pad |
| Saltar (variable, coyote time, buffer) | Espacio / Z | Botón A |
| Ataque (golpe aéreo abajo = pogo) | X / J | Botón X |
| Interactar (banca, piedras de lore) | Arriba / W | D-pad arriba |
| Impulso de Brasa (dash con i-frames, rompe paredes) | C / Shift | Botón B |
| Sentarse en banca (down junto a ella) | Abajo / S | Abajo + A |
| Amuletario (solo sentado en banca, pausa) | I / Tab | Selec + X |
| Bajárse de plataformas one-way | Abajo + Salto | Abajo + A |

## Tests

```bash
npm test           # node --test (101 tests)
```

## Estructura

```
index.html            Entrada (canvas 480x270 escalado, pixel-art)
src/main.js           Loop de tiempo fijo, input teclado + gamepad
src/core/math.js      AABB, clamp, overlaps
src/game/physics.js   Colisiones solids + plataformas one-way + drop-through
src/game/player.js    Iri: movimiento, salto variable, ataque, daño, brasa
src/game/enemy.js     19 enemigos con IA propia (patrulla, vuelo, veneno, espectros, élites)
src/game/boss.js      13 jefes: principales, opcionales, secretos y finales
src/game/amulets.js   Catálogo de 25 amuletos con efectos reales y ranuras limitadas
src/game/rooms.js     Datos de salas (122 en 9 regiones) + rooms-more.js
src/game/game.js      Gestor: salas, cámara, combate, partículas, HUD, guardado
test/game.test.mjs    Tests automatizados
MASTER_GAME_DATABASE  Registro maestro de diseño e implementación
docs/                 Biblias de diseño por fase
```

## Estado actual (vertical slice)

- Física de plataformas completa y probada.
- Iri: caminar, saltar (altura variable, coyote, buffer), atacar, pogo aéreo, daño con invulnerabilidad, muerte y reaparición en checkpoint.
- Combate básico: golpe con ventana activa, brasa por golpe y por morto, partículas.
- 4 salas de El Umbral interconectadas (entrada, corredor, pozo vertical, hondonada), enemies Restero y Luminaria, bancas, piedras de lore.
- Habilidades desbloqueables con reliquias: Salto Dual, Impulso de Brasa (rompe paredes quebradas) y Agarre de Pared (salto de pared). Se guardan en la partida.
- Bloqueos Metroidvania: plataformas que solo el doble salto alcanza y una pared que solo el dash rompe.
- NPC Brom (diálogos que evolucionan + tienda de vitalidad), jefe Guardián del Umbral con 2 fases y barra de vida, salidas selladas que se abren al vencerlo, primera conexión interregional a Mirallamas.
- Sistema de amuletos: 4 amuletos obtenidos en el mundo, ranuras limitadas (empiezas con 1), efectos reales sobre daño/vida/velocidad/brasa, amuletario pausado con I y ranuras extra coleccionables.
- Ataque cargado (mantener X) y segundo jefe: Cantora de Vidrio, con ventilos radiales, parpadeo e invocaciones en fase 2.
- Región Forjas de Khep (2 salas) tras la Cantora, enemigo Acechador sigiloso y tercer jefe: Forjador de Khep, con ondas de choque y lluvia de brasa; mejora permanente de filo como recompensa.
- Región Jardín de Esporas (2 salas) con sistema de veneno, enemigo Esporero, jefe Madre Espora y 3 amuletos nuevos. Fase 2 de diseño documentada en docs/fase-02-regiones-y-mapas.md.
- 12 salas nuevas: Nido de Tormentas (6) y Ciénaga de Nómadas (6), con agua (nado), espinas, enemigo Nado, NPC Sedge y 2 amuletos más (9 en total). Tests de integridad de mapa para las 23 salas.
- Jefe final Oruel en la Corona Vacía y sistema de 3 finales con cinematics (absorción/gobernante, muerte/absorción total, Telar completo con 7 Hilos).
- Jefe penúltimo Sombra Portadora (sello de Oruel, 5 fases, ventana de sellado de 10s con portal mental y Final IV: nuevo sello).
- 15 bancas de descanso repartidas: curan, limpian veneno, guardan checkpoint exacto y salvan la partida completa (habilidades, amuletos, flags, jefe). Amuletario EXCLUSIVO sentado en banca.
- Archivo de Hilos (5 salas, puerta con 3 Hilos), Bibliófago con debuff de tinta, NPC Indexador y amuleto Apego de Brasa.
- 10 salas cripta nuevas (41 totales), 3 habilidades (Corte Ascendente, Ráfaga de Brasa con projétil amigo y costo de brasa, Salto Triplo), 3 amuletos y 6 reliquias de lore.
- 2 jefes opcionales (Coleccionista y Titán de Lodo), enemigo Susurrante, 2 NPC, 2 amuletos, 4 reliquias y audio procedural (música por región + SFX, tecla M).
- Habilidades Golpe de Poder y Desliz (conducto bajo), enemigos Corredor y Bombero, jefe secreto Vacío Menor, amuleto Vicio del Vacío y 5 salas nuevas (51 totales).
- Arena de desafío por ondas, minijuego de blancos, tienda de filo, enemy Centella, 2 NPC, 2 amuletos y 9 salas nuevas (60 totales).
- 15 salas nuevas (75 totales), 3 habilidades, 3 enemigos, 2 jefes secretos, 3 NPC, 4 amuletos y coleccionables completos (40/40).
- Mundo expandido: 122 salas en 9 regiones (Nido 20, Ciénaga 16, Archivo 16, Umbral 16, Forjas 13, Mirallamas 12, Corona 13, Jardín 11, Mente 5), 19 enemigos, 13 jefes, 15 NPC, 14 habilidades, 25 amuletos y 41 bancas — todo el contenido de progresión es obtenible en el mapa.
- Jefe opcional Seraph, el Dios Angelical: alas doradas y blancas, plumas, corona de tres puntas y corazón negro con dos ojos amarillos; combina cuchillas curvadas, rayos intermitentes, barrido horizontal y bolas homing secuenciales.
- Nuevos sistemas probados: Agarre de Saliente, Contratque (paro y contraataque), Rebotaje sobre enemigos, blancos y projétiles, jefa opcional Madre del Vacío (3 fases, invoca espectros).
- 101 tests automatizados: física, combate, jefes, amuletos, mapa (salidas/spawns), carga de todas las salas y obtenibilidad de TODO el contenido de progresión.
- Pendiente según fases: más movimientos y habilidades, enemigos/NPC restantes hasta los objetivos, jefes restantes, audio y contenido, pulido gráfico y balance.
