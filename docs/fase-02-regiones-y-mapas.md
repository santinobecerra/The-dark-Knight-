# FASE 2 — REGIONES Y MAPAS

Estructura interconectada: el jugador puede retroceder a regiones anteriores.
Zonas bloqueadas por habilidades (doble salto, dash, salto de pared) y por jefes.

Leyenda de mapas: `#` sólido, `=` plataforma one-way, `B` banca, `L` lore,
`P` pickup, `E` salida, `X` salida sellada, `~` enemigo.

## 1. El Umbral (región de inicio)

- **Historia/origen**: doorway de la antigua capital; aún huele a tela nueva.
- **Tamaño**: 4 salas implementadas de ~10 planificadas.
- **Arquitectura**: ruinas tejedora, hilos rotos colgando.
- **Paleta**: violeta oscuro + ámbar de brasa. **Música**: drone grave con pulsos.
- **Habitantes**: Resteros, Luminarias, Escupidores. **NPC**: Brom el Herrero.
- **Jefes**: Guardián del Umbral. **Comerciante**: Brom (vitalidad).
- **Secretos**: pared quebrada en el Pozo (requiere dash).
- **Transporte**: banca en entrada y hondonada. **Bloqueos**: plataforma alta del
  Corredor (doble salto), pared quebrada del Pozo (dash), sello del este (Guardián).
- **Mapa implementedo**:

```
umbral_entrada (960x270)                    umbral_corredor (480x270)
B~....===....===...........E ------------>  E..L..===....===..P..E
                                          (P = Salto Dual arriba)
       umbral_pozo (480x540, vertical)            umbral_hondonada (480x270)
       E (arriba)  -> corredor                        B..L..===....===..P
       ==        ==                                    E..........E -> arena
       ==  ~   ==   (dash abajo, pared X)
       ==        ==                          umbral_arena (480x270)
       B? no: piso ~ ~ P(dash)  X -> hondonada      ~ Guardián, sello X -> Mirallamas
```

## 2. Mirallamas

- **Historia**: los Tejedores quemaban cristal para hilar luz sólida.
- **Tamaño**: 2 salas implementadas de ~15 planificadas. **Paleta**: azul cristal + blanco.
- **Música**: coros de cristal afinados. **Sonidos**: tintineos, cantos lejanos.
- **Enemigos**: Resteros, Escupidores, Luminarias. **Jefa**: Cantora de Vidrio.
- **NPC/comerciante**: pendientes (Fase 3). **Secretos**: plataformas altas.
- **Conexiones**: este sellado por el Guardián (Umbral) -> Escalinata -> Catedral
  de la Cantora. Derrotar a la Cantora abre el paso a Forjas y da +1 vida máxima.

## 3. Ciénaga de Nómadas (implementada: 6 salas)

- Humedal acuático de supervivientes; balsa, trueque y camino. Paleta: verde lodo + ámbar.
- **Sistema nuevo: agua** (caída lenta, nado hacia arriba) y enemigo acuático **Nado**.
- Salas: Orilla de los Nómadas, Aguas de Recuerdo, Profundidades del Lodo (ranura extra),
  Ruinas Sumergidas, Puesto de Trueque (NPC Sedge: depósito de brasa) y Gruta Sumergida
  (secreta tras pared quebrada, ranura extra).
- Conexión: puerta occidental de El Umbral.

## 4. Archivo de Hilos (pendiente)

- Biblioteca-laberinto con el lore técnico tejedora. El Indexador Ciego (jefe
  opcional planificado) cataloga nombres que ya no existen.

## 5. Forjas de Khep (implementada: 2 salas)

- Minas y fundición; el fuego ya no es luz, es trabajo. Paleta: rojo forja + negro.
- **Portón de Fundición**: banca, lore, Acechador sigiloso.
- **La Gran Forja**: jefe Forjador de Khep (ondas de choque + lluvia fase 2).
  Recompensa: +1 daño permanente de filo. Derrotarlo abre el paso al Jardín.

## 6. Jardín de Esporas (implementada: 2 salas)

- Bosque de hongos que comieron nombres caídos; frutos que saben a recuerdos.
- Paleta: verde tóxico + violeta. **Música**: percusiones orgánicas.
- **Umbral de Esporas**: banca, lore, Esporeros (esporas venenosas en arco),
  amuletos Garra Afilada y Ladrón de Brasa.
- **Invernadero de Silex**: jefa Madre Espora (Silex): esporas venenosas,
  lluvia tóxica y invocación de Esporeros en fase 2. Recompensa: +1 ranura de amuleto.
- **Sistema nuevo**: veneno (daño periódico, se limpia en la banca, HUD indicador).

## 7. Nido de Tormentas (implementada: 6 salas)

- Torre vertical de los Guardianes huidos; juramentos en las alturas. Paleta: gris tormenta + azul.
- **Sistema nuevo: espinas** (hazard de contacto). Retos de salto de pared y dash.
- Salas: Umbral de las Tormentas, Eje de los Juramentos (540px vertical con doble pared),
  Cámaras de las Espinas (secreto tras pared quebrada), Cumbre de los Guardianes
  (Depósito de Brasa), Puente de Raíces (atajo de bucle) y Cámara Oculta del Cielo
  (Corazón Regenerante).
- Conexión: salida alta de Mirallamas (requiere doble salto).

## 8. Corona Vacía (pendiente, endgame)

- Corona del reino donde el Telar quedó suspendido. Finales 1-3 (ver Fase 1).

## Reglas de progresión implementadas

1. Habilidades con reliquias: Salto Dual, Impulso (dash), Agarre de Pared.
2. Bloqueos: plataformas altas (doble salto), paredes quebradas (dash),
   salidas selladas por jefe (Guardián, Cantora, Forjador).
3. Retroceso libre entre salas visitadas; checkpoints en bancas.
