# FASE 14 — FINALES (jefe final: Oruel, el Último Tejedor)

## Jefe penúltimo: Vakir, la Sombra Portadora — EL SELLO DE Oruel

La Sombra Portadora es **una versión gigante de Iri y, a la vez, el SELLO que
contiene el alma de Oruel**. Anticipa el Final I: es lo que Iri podría ser si
absorbe el poder del jefe final.

**5 fases** (40 de vida; umbrales 32/24/16/8). Combate espejo de Iri: embestida
(dash) y golpear cargado (ventilo de hilos), cada vez más rápido.

### Fase 5: la ventana de sellado (10 segundos)

Al llegar a la fase 5 (8 de vida), la Sombra se **sella a sí misma** durante
**10 segundos** (animación de sellado, invulnerable, portal mental visible).
Hay **dos opciones**:

1. **Entrar en su mente** (Arriba junto al portal durante la ventana):
   se entra en la **Mente de la Sombra** (corredor surreal de paleta invertida)
   y desde allí se pelea contra **Oruel** en la Corona Vacía → Finales I, II o III.
2. **Dejar pasar la ventana**: la Sombra **se vuelve a levantar** (resurge) y
   combate en fase 5 furiosa. Si entonces la **matas**, Iri **se convierte en el
   nuevo sello** del poder de Oruel y **ocupa su lugar** → **Final IV**.

```
Invernadero de Silex → Arena del Espejo (Sombra, 5 fases)
  ├─ ventana de sellado + Arriba → Mente de la Sombra → Corona Vacía (Oruel)
  └─ ventana pasa → se levanta → matar → Final IV: el nuevo sello
```

### FINAL IV — EL NUEVO SELLO (`sello`)

Cinemática: Iri recoge el sello, el alma de Oruel se contiene en su propio pecho,
ocupa el lugar de la Sombra Portadora y Vael queda sellada. Iri permanece como
el guardián-vivo que contiene al jefe final.

---

Jefe final en la **Corona Vacía**, accesible tras entrar en la mente de la Sombra. Oruel flota dentro del Gran Telar con 3 fases:
Hilos dirigidos → ventilo radial + parpadeo → el Vacío toma el control (lluvia).

Hay **7 Hilos de Nombre** coleccionables repartidos por las regiones (uno por zona
clave). Contados en `game.hiloCount()` y guardados en flags.

## FINAL I — EL NUEVO GOVERNANTE (`absorcion`)

**Condición**: vencer a Oruel y elegir **X (absorber su poder)** en la decisión final.

**Cinemática**:
1. Oruel cae de rodillas; su nombre, por fin completo, tiembla.
2. Iri absorbe el poder del Último Tejedor: mil hilos de luz entran en su pecho.
3. Oruel se deshace en ceniza. Iri se queda de pie sobre la Corona Vacía.
4. Vael tiene un nuevo gobernante: la brasa ya no parpadea, arde con autoridad.

## FINAL II — EL HILO QUE LO CUBRE TODO (`vacio`)

**Condición**: **morir** en la Corona Vacía (la muerte ya no respawnea: activa el final).

**Cinemática**:
1. La brasa de Iri se apaga; el Vacío sonríe con la boca de Oruel.
2. Oruel **absorbe el poder de Iri** y lo guarda, no lo mata.
3. Esparce ese poder por todo el reino: cada sala, cada grieta, cada nombre olvidado.
4. Vael late con el pulso del Último Tejedor; Iri es solo un hilo más en su telar.

## FINAL III — EL HILO COMPLETO (`telar`)

**Condición**: tener los **7 Hilos de Nombre** y elegir **Arriba (completar el Telar)**
en la decisión final, en lugar de matar a Oruel.

**Cinemática**:
1. Iri no ataca: se arrodilla ante Oruel con los 7 Hilos.
2. Juntos hilan lo que la Apagada dejó a medias: Oruel sostiene el ancla, Iri teje el nombre.
3. El Telar se completa y la Brasa Madre vuelve; el precio es un nombre.
4. Iri se olvida a sí mismo para que el mundo recuerde; Oruel se apaga en paz.

## Sistema técnico

- `src/game/endings.js`: títulos, páginas de cinemática y pie de final.
- Cinematics avancerables con X/Arriba; pantalla de final con contador de finales
  desbloqueados (guardado en `flags.endings`).
- Tests automatizados para los tres finales (46/46 en verde).
