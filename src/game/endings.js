/**
 * Tres finales distintos con el jefe final Oruel, el Último Tejedor.
 * Cada final tiene una cinemática de texto avancerable.
 *
 * - absorcion: victorioso. Iri absorbe el poder de Oruel, lo mata y se
 *   queda como gobernante del reino.
 * - vacio: si mueres en la Corona Vacía. Oruel absorbe el poder de Iri y
 *   lo esparce por todo el reino.
 * - telar: si tienes los 7 Hilos de Nombre y eliges completar el Telar
 *   en lugar de matar a Oruel.
 */
export const ENDINGS = {
  absorcion: {
    title: 'FINAL I — EL NUEVO GOVERNANTE',
    pages: [
      'Oruel cae de rodillas ante el Telar roto. Su nombre, por fin completo, tiembla en el aire.',
      'Iri abre su brasa y absorbe el poder del Último Tejedor: mil hilos de luz entran en su pecho.',
      'Oruel se deshace en ceniza. Iri se queda de pie sobre la Corona Vacía, ya no como Portador, sino como algo mayor.',
      'El reino subterráneo tiene un nuevo gobernante. La brasa ya no parpadea: arde con autoridad.',
    ],
    footer: 'Has absorbido el poder de Oruel y te has quedado como gobernante de Vael.',
  },
  vacio: {
    title: 'FINAL II — EL HILO QUE LO CUBRE TODO',
    pages: [
      'Tu brasa se apaga en la Corona Vacía. El Vacío sonríe con la boca de Oruel.',
      'Oruel absorbe tu poder: no lo mata, lo guarda. Cada latido tuyo pasa a ser suyo.',
      'Entonces esparce ese poder por todo el reino: cada sala, cada grieta, cada nombre olvidado.',
      'Vael entera late ahora con el pulso del Último Tejedor. Y Iri es solo un hilo más en su telar.',
    ],
    footer: 'Oruel absorbió tu poder y lo esparció por todo el reino.',
  },
  sello: {
    title: 'FINAL IV — EL NUEVO SELLO',
    pages: [
      'La Sombra cae por fin, pero no hay portal: solo su juramento, intacto.',
      'Iri recoge el sello. El alma de Oruel pasa a contenerse en su propio pecho.',
      'Ocupa el lugar de la Sombra Portadora: un guardián vivo que contiene al jefe final.',
      'Vael queda sellada. Iri no gobierna ni se apaga: permanece, como el sello que lo contiene todo.',
    ],
    footer: 'Mataste a la Sombra después de que se levantara: te convertiste en el nuevo sello del poder de Oruel.',
  },
  telar: {
    title: 'FINAL III — EL HILO COMPLETO',
    pages: [
      'Con los 7 Hilos de Nombre en la mano, Iri no ataca: se arrodilla ante Oruel.',
      'Juntos hilan lo que la Apagada dejó a medias. Oruel sostiene el ancla; Iri teje el nombre.',
      'El Telar se completa. La Brasa Madre vuelve a arder en todo Vael... y el precio es un nombre.',
      'Iri se olvida a sí mismo para que el mundo recuerde. Oruel, por fin libre, se apaga en paz.',
    ],
    footer: 'Completaste el Telar y pagaste con tu nombre para devolver la luz a Vael.',
  },
};
