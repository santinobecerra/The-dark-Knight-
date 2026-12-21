/**
 * Catálogo de amuletos. Cada uno modifica realmente las estadísticas
 * del jugador mediante los getters de Player. Ranuras limitadas:
 * el jugador debe elegir combinaciones (build).
 */
export const AMULETS = {
  nudoSangre: {
    name: 'Nudo de Sangre',
    description: '+1 daño de ataque, -1 vida máxima.',
    color: '#a03050',
  },
  corazonBrasa: {
    name: 'Corazón de Brasa',
    description: 'Gana 50% más de brasa al golpear y matar.',
    color: '#ffb347',
  },
  pasoLigero: {
    name: 'Paso Ligero',
    description: '+20% velocidad de movimiento.',
    color: '#7ddfa1',
  },
  corazaHilo: {
    name: 'Coraza de Hilo',
    description: 'Reduce 1 daño recibido, -15% velocidad.',
    color: '#8a7fb8',
  },
  garraAfila: {
    name: 'Garra Afilada',
    description: 'Ataques un 25% más rápidos.',
    color: '#e4572e',
  },
  corazonLargo: {
    name: 'Corazón Largo',
    description: '+2 vida máxima.',
    color: '#ff6644',
  },
  ladronBrasa: {
    name: 'Ladrón de Brasa',
    description: '+25% brasa ganada, -20 brasa máxima.',
    color: '#ffd9a0',
  },
  depositoBrasa: {
    name: 'Depósito de Brasa',
    description: '+30 brasa máxima.',
    color: '#ffb347',
  },
  corazonRegenerante: {
    name: 'Corazón Regenerante',
    description: 'Recupera 1 vida cada 15 segundos.',
    color: '#7ddfa1',
  },
  apegoBrasa: {
    name: 'Apego de Brasa',
    description: 'Al morir conservas la mitad de la brasa.',
    color: '#ff9a3c',
  },
  uroboros: {
    name: 'Uroboros',
    description: '+10 brasa adicional al matar enemigos.',
    color: '#a03050',
  },
  pesadumbre: {
    name: 'Pesadumbre',
    description: '+1 daño de ataque, -10% velocidad.',
    color: '#3a2430',
  },
  corazonGemelo: {
    name: 'Corazón Gemelo',
    description: '+1 vida máxima.',
    color: '#ff6644',
  },
  corazonTitanio: {
    name: 'Corazón de Titanio',
    description: '+2 vida máxima, -10% velocidad.',
    color: '#8a8f98',
  },
  brisaRapida: {
    name: 'Brisa Rápida',
    description: '+10% velocidad, -1 vida máxima.',
    color: '#7ddfa1',
  },
  vicioVacio: {
    name: 'Vicio del Vacío',
    description: '+1 daño de ataque, pero recibes +1 daño.',
    color: '#3a2430',
  },
  brisaEterna: {
    name: 'Brisa Eterna',
    description: '+20 brasa máxima, +10% brasa ganada.',
    color: '#ffb347',
  },
  pesadilla: {
    name: 'Pesadilla',
    description: '+2 daño de ataque, -2 vida máxima.',
    color: '#3a2430',
  },
  corazonFragil: {
    name: 'Corazón Frágil',
    description: '+3 daño de ataque, -3 vida máxima.',
    color: '#a03050',
  },
  escudoBrasa: {
    name: 'Escudo de Brasa',
    description: 'La Ráfaga de Brasa cuesta 5 en vez de 10.',
    color: '#ffd9a0',
  },
  corazonEscudo: {
    name: 'Corazón de Escudo',
    description: 'Invulnerabilidad dura +0.5s después de recibir daño.',
    color: '#8a8f98',
  },
  corazonRenacentista: {
    name: 'Corazón Renacentista',
    description: 'Regeneración el doble de rápida.',
    color: '#7ddfa1',
  },
  corazonAbsoluto: {
    name: 'Corazón Absoluto',
    description: '+2 vida máxima, +1 daño de ataque.',
    color: '#ffd9a0',
  },
  brasaInfinita: {
    name: 'Brisa Infinita',
    description: 'La Ráfaga de Brasa no cuesta brasa.',
    color: '#ffb347',
  },
  segundoAire: {
    name: 'Segundo Aire',
    description: 'El doble salto reinicia el cooldown del dash.',
    color: '#7ddfa1',
  },
};
