# MASTER_GAME_DATABASE — UMBRALIA

> Registro maestro del juego. Cada elemento tiene un estado:
> **Pendiente → Diseñado → Programado → Probado → Terminado**
> Las funcionalidades existentes nunca se eliminan; se amplían.

## Identidad del proyecto

| Campo | Valor |
|---|---|
| Nombre | **UMBRALIA** |
| Género | Metroidvania 2D de acción, exploración, aventura y combate |
| Plataforma objetivo | Navegadores modernos (HTML5 Canvas 2D) |
| Motor / stack | JavaScript (ES Modules) + Canvas 2D, **sin dependencias externas**. Controles de teclado y gamepad (Gamepad API). Guardado en `localStorage`. |
| Raíz del proyecto | `/workspace/umbralia` |
| Documento rector | Este archivo + `docs/` por fase |

## Fases y estado general

| Fase | Nombre | Estado |
|---|---|---|
| 1 | Universo e historia | En curso |
| 2 | Mapas y regiones | Pendiente |
| 3 | Enemigos, jefes y NPC | Pendiente |
| 4 | Habilidades, amuletos y objetos | Pendiente |
| 5 | Arquitectura y sistemas principales | Pendiente |
| 6 | Protagonista y combate | Pendiente |
| 7 | Regiones y habitaciones | Pendiente |
| 8 | Enemigos, jefes y NPC implementados | Pendiente |
| 9 | Contenido secundario | Pendiente |
| 10 | Música, animaciones, efectos | Pendiente |
| 11 | Pruebas y optimización | Pendiente |

## Universo (resumen — bible completa en `docs/fase-01-universo-e-historia.md`)

- **Mundo:** Vael, un reino subterráneo iluminado por la **Brasa Madre**, fuego que contiene al **Vacío**, una entidad que devora nombres, memorias y formas.
- **Catástrofe fundacional:** *la Apagada*. La civilización Tejedora intentó sellar al Vacío con los **Hilos de Nombre**; el ritual falló y el reino se sumió en la oscuridad.
- **Protagonista:** **Iri**, último **Portador de Brasa**. Despierta en las ruinas con una llama inquieta: si se apaga, el Vacío borra el mundo de la memoria.
- **Tono:** melancolía, misterio, exploración. La historia se descubre por diálogos, objetos, escenarios y jefes.

## Regiones (8 — fichas completas en Fase 2)

| # | Región | Rol | Estado |
|---|---|---|---|
| 1 | El Umbral | Zona de inicio y tutorial | Diseñado |
| 2 | Mirallamas | Catedral de cristal ígneo | Diseñado |
| 3 | Ciénaga de Nómadas | Humedal acuático | Diseñado |
| 4 | Archivo de Hilos | Biblioteca-laberinto del lore | Diseñado |
| 5 | Forjas de Khep | Minas y fundición | Diseñado |
| 6 | Jardín de Esporas | Bosque de hongos tóxico | Diseñado |
| 7 | Nido de Tormentas | Torre vertical de movilidad | Diseñado |
| 8 | Corona Vacía | Endgame y finales | Diseñado |

## Personaje principal (resumen — Fase 6)

| Elemento | Valor | Estado |
|---|---|---|
| Nombre | Iri, Portador de Brasa | Diseñado |
| Arma | Filo de brasa (cuchillo-lámpara) | Diseñado |
| Recursos | Salud (vitalidad) + Energía (rescoldo) | Diseñado |
| Movimientos base | Caminar, saltar, ataque, esquivar | Pendiente |
| Movimientos desbloqueables | Doble salto, pared, impulsos, slide, agarre, rebotes | Pendiente |

## Registro de sistemas

| Sistema | Estado |
|---|---|
| Combate (ataques, combos, contraataques) | Pendiente |
| IA de enemigos | Pendiente |
| Jefes (fases y patrones) | Pendiente |
| NPC, diálogos y misiones | Pendiente |
| Habilidades activas/pasivas | Pendiente |
| Amuletos (ranuras limitadas) | Pendiente |
| Salud, energía, estados alterados | Pendiente |
| Inventario y objetos | Pendiente |
| Mapa, marcadores, secretos | Pendiente |
| Transporte y puntos de descanso | Pendiente |
| Economía y comerciantes | Pendiente |
| Logros, finales, secretos | Pendiente |
| Guardado y menús | Pendiente |
| Audio (música y SFX originales) | Pendiente |
| Accesibilidad y configuración | Pendiente |

## Registro de contenido (objetivos a largo plazo)

| Tipo | Objetivo | Diseñados | Implementados |
|---|---|---|---|
| Regiones | 8 | 8 | 8 iniciadas |
| Habitaciones | 120+ | 0 | 121 |
| Enemigos únicos | 30+ | 0 | 19 |
| Jefes | 12+ (principales, opcionales, secretos) | 0 | 12 |
| NPC | 15+ | 0 | 15 |
| Habilidades | 20+ | 14 | 14 |
| Amuletos | 25+ | 25 | 25 |
| Objects/reliquias | 40+ | 40 | 40 |

## Implementación real (código en `/workspace/umbralia`)

Vertical slice jugable, con `npm test` (97/97 tests en verde):

| Elemento | Estado |
|---|---|
| Física AABB: solids, one-way, drop-through, contacto en reposo | Probado |
| Iri: caminar, salto variable, coyote time, jump buffer | Probado |
| Ataque básico (ventana activa), pogo aéreo, daño + invulnerabilidad | Probado |
| Brasa (energía): ganancia por golpe y por morto | Programado |
| Restero (enemigo 1/30): patrulla, giro en bordes, 3 vidas | Probado |
| Salas de El Umbral (4/120+), transiciones y cámara | Programado |
| Salto Dual (doble salto desbloqueable) | Probado |
| Impulso de Brasa (dash + pared quebrada) | Probado |
| Agarre de Pared (salto de pared) | Probado |
| Sistema de reliquias que desbloquean habilidades + guardado | Probado |
| Luminaria (enemigo 2/30): volador con perseguida | Programado |
| Escupidor (enemigo 3/30): sésil con proyectiles | Probado |
| Sistema de proyectiles enemy->player | Probado |
| NPC Brom: diálogo evolutivo + tienda (fragmento de vitalidad) | Probado |
| Jefe 1/12: Guardián del Umbral, 2 fases, barra de vida | Probado |
| Salidas selladas por jefe + conexión a Mirallamas (región 2) | Programado |
| Sistema de flags de progreso guardado | Programado |
| Sistema de amuletos: 4 amuletos, ranuras limitadas, efectos reales | Probado |
| Inventario de amuletos (menu I) con pausa del mundo | Probado |
| Ranuras de amuleto coleccionables | Programado |
| Esquiva: i-frames durante el dash | Probado |
| Ataque cargado: mantener X, +1 daño y alcance mayor al soltar | Probado |
| Jefe 2/12: Cantora de Vidrio (vuelo, ventilos radiales, blink, invocaciones) | Probado |
| Recompensas de jefe: sello (Guardián) y fragmento de vitalidad (Cantora) | Probado |
| Acechador (enemigo 4/30): oculto intangible, lanzamiento y persecución | Probado |
| Región 5 Forjas de Khep abierta (2 salas) tras la Cantora | Programado |
| Jefe 3/12: Forjador de Khep (salto, ondas de choque, lluvia fase 2) | Probado |
| Mejoras de arma: filo permanente +1 daño por jefe | Probado |
| Sistema de veneno: drenaje periódico, banca lo cura, HUD | Probado |
| Esporero (enemigo 5/30): esporas venenosas en arco | Probado |
| Región 6 Jardín de Esporas (2 salas) tras el Forjador | Programado |
| Jefe 4/12: Madre Espora (Silex), veneno + invocaciones | Probado |
| Recompensa Madre Espora: +1 ranura de amuleto | Probado |
| Amuletos nuevos: Garra Afilada, Corazón Largo, Ladrón de Brasa | Probado |
| Fase 2 diseño: fichas de las 8 regiones y mapas | Diseñado |
| Sistema de agua: flotación y nado | Probado |
| Sistema de espinas (hazards) | Probado |
| Nado (enemigo 6/30): pez que persigue en el agua | Probado |
| Región 7 Nido de Tormentas (6 salas) | Programado |
| Región 3 Ciénaga de Nómadas (6 salas) | Programado |
| NPC 2: Sedge el Nómada (tienda de brasa máxima) | Probado |
| Amuletos finales: Depósito de Brasa, Corazón Regenerante | Probado |
| Validador de mapa: salidas y spawns de las 24 salas | Probado |
| Jefe final: Oruel, el Último Tejedor (3 fases) en Corona Vacía | Probado |
| Sistema de finales: 3 finales con cinematics avanzables | Probado |
| Final I absorción/gobernante, Final II muerte/absorción total, Final III Telar completo | Probado |
| Coleccionables: 7 Hilos de Nombre | Programado |
| Jefe penúltimo: Sombra Portadora, sello de Oruel, 5 fases | Probado |
| Ventana de sellado 10s + portal a la Mente de la Sombra | Probado |
| Dos desenlaces de la Sombra: entrar en su mente o Final IV (nuevo sello) | Probado |
| Salas Arena del Espejo y Mente de la Sombra (paleta invertida) | Programado |
| 15 bancas de descanso repartidas por el mapa | Programado |
| Guardado en banca: checkpoint exacto + partida completa (verificado con recarga) | Probado |
| Amuletario exclusivo sentado en banca (estado sitting) | Probado |
| Región Archivo de Hilos (5 salas) + salida_requireHilos | Programado |
| Bibliófago (enemigo 7/30) + debuff tinta | Probado |
| NPC 3: Indexador Ciego | Programado |
| Amuleto Apego de Brasa (conserva brasa al morir) | Probado |
| 10 salas cripta nuevas (41 salas totales) | Programado |
| Habilidades: Corte Ascendente, Ráfaga de Brasa (proy. amigo, costo brasa), Salto Triplo | Probado |
| Amuletos: Uroboros, Pesadumbre, Corazón Gemelo | Probado |
| Sistema de reliquias de lore (6 fragmentos) | Probado |
| Jefes opcionales: Coleccionista de Nombres y Titán de Lodo | Probado |
| Enemigo Susurrante (fantasma con parpadeo) | Probado |
| NPC: Nómada Errante y Guardián Caído | Programado |
| Amuletos: Corazón de Titanio y Brisa Rápida | Probado |
| Audio procedural: música por región y SFX (WebAudio, tecla M silencia) | Programado |
| Habilidades: Golpe de Poder y Desliz (conductos bajos) | Probado |
| Enemigos: Corredor (embestidas) y Bombero (explosión) | Probado |
| Jefe secreto: Vacío Menor + amuleto Vicio del Vacío | Probado |
| 5 salas nuevas (51 totales) y conducto con techo bajo | Programado |
| Sistema de arena de desafío por ondas (3 ondas + recompensa) | Probado |
| Minijuego de blancos (5 objetivos + brasa) | Probado |
| Tienda de mejoras de filo (NPC Herrera) | Probado |
| Enemigo Centella (picado telegrafiado) | Probado |
| NPC: Herrera Errante y Ermo del Vacío | Programado |
| Amuletos: Brisa Eterna y Pesadilla | Probado |
| 9 salas nuevas (60 totales) y 6 reliquias | Programado |
| Habilidades: Impulso Vertical, Curación de Brasa, Golpe Giratorio | Probado |
| Enemigos: Escudo de Hilo (bloqueo frontal), Lanzador, Centinela | Probado |
| Jefes secretos: La Tejedora Rota y Oruel Joven (Eco) | Probado |
| NPC: Mercader, Niña de las Esporas, Viajero Ciego | Programado |
| Amuletos: Corazón Frágil, Escudo de Brasa, Corazón de Escudo, Corazón Renacentista | Probado |
| 15 salas nuevas (75 totales) y 6 reliquias (40/40 coleccionables) | Programado |
| 12 salas nuevas (87 totales), 5 enemigos (Volcán, Espectro, Perseguidor, Arcana, Morsa), jefa opcional Madre del Vacío, 3 habilidades y 3 amuletos | Probado |
| Agarre de Saliente, Contraataque (paro + contraataque), Rebotaje mejorado con tests dedicados | Probado |
| 22 salas nuevas (109 totales): Mirallamas 10, Forjas 11, Jardín 9, Corona 10, Mente 3 | Programado |
| Golpe de Poder, Rebotaje, Corazón Absoluto, Pesadilla y Vicio del Vacío colocados en el mapa: las 14 habilidades y 25 amuletos son obtenibles | Probado |
| Tests de carga y simulación de las 109 salas + validador de progresión | Probado |
| Expansión 2: 12 salas más (121 totales, objetivo 120+ superado) y 3 NPC (Eco de la Cantora, Hermano de la Escarcha, Vigilante del Ojo) — 15 NPC en total | Probado |
| 40 bancas de descanso repartidas por el mapa (checkpoint + guardado + amuletario solo sentado) | Probado |
| Fase 14 diseño de finales documentada | Diseñado |
| Banca de descanso: cura, checkpoint y guardado en localStorage | Probado |
| Piedras de lore interactuables, partículas, HUD | Programado |

## Reglas de trabajo

1. Trabajar por fases; no dejar functionality a medias entre sesiones.
2. Cada sistema se comprueba antes de avanzar.
3. Nada de pseudocódigo como sustituto: si está "Programado", corre de verdad.
4. Contenido 100% original: sin copiar recursos, nombres ni diseños de otros juegos.

## Índice de avance (métrica de hitos)

Cálculo por categorías de contenido (implementado / objetivo):
- Regiones: 8/8 = 100%
- Habitaciones: 121/120 = objetivo superado
- Enemigos: 19/30 = 63%
- Jefes: 12/12 = 100% (principales, opcionales y secretos)
- NPC: 15/15 = 100%
- Habilidades: 14/20 = 70%
- Amuletos: 25/25 = 100%
- Objetos/coleccionables: 40/40 = 100%

**Índice de contenido: ~92%. Avance global estimado: ~85%** (sistemas ~85%;
presentación gráfica aún provisional).

Hitos de confirmación: cada 10%. Según acuerdo del usuario, NO se piden
confirmaciones hasta completar el 100%.
