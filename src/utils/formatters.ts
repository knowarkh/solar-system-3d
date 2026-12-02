// src/utils/formatters.ts

const SPEED_OF_LIGHT_KM_PER_SEC = 299792.458;
const AU_IN_KM = 149597870.7;

/**
 * Convertit une distance en kilomètres en temps-lumière lisible par le grand public
 * (secondes, minutes ou heures-lumière — beaucoup plus parlant que 0,002 a.l. dans le système solaire).
 */
export function formatLightTime(distanceKm: number): string {
  if (distanceKm <= 0) return 'Origine (0 s)';

  const totalSeconds = distanceKm / SPEED_OF_LIGHT_KM_PER_SEC;

  if (totalSeconds < 60) {
    const rounded = totalSeconds < 10 ? totalSeconds.toFixed(1).replace('.', ',') : Math.round(totalSeconds).toString();
    return `${rounded} s-lumière`;
  }

  if (totalSeconds < 3600) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.round(totalSeconds % 60);
    if (secs === 0 || mins >= 20) {
      return `${mins} min-lumière`;
    }
    return `${mins} min ${secs.toString().padStart(2, '0')} s-lumière`;
  }

  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.round((totalSeconds % 3600) / 60);
  if (mins === 0) {
    return `${hours} h-lumière`;
  }
  return `${hours} h ${mins.toString().padStart(2, '0')}-lumière`;
}

export function formatLightTimeFromAU(distanceAU: number): string {
  return formatLightTime(distanceAU * AU_IN_KM);
}
