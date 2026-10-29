// src/utils/celestialRegistry.ts
import * as THREE from 'three';

/**
 * Registre global en mémoire GPU pour synchroniser les positions 3D des corps célestes
 * avec le contrôleur de caméra (FocusController) sans déclencher de réévaluation React.
 *
 * Règle de performance mobile :
 * Zéro allocation dans useFrame. On recycle un Vector3 temporaire partagé.
 */
const registry = new Map<string, THREE.Object3D>();
const _tempWorldPos = new THREE.Vector3();

export function registerCelestialBody(id: string, object: THREE.Object3D): void {
  registry.set(id, object);
}

export function unregisterCelestialBody(id: string): void {
  registry.delete(id);
}

export function getCelestialBodyObject(id: string): THREE.Object3D | undefined {
  return registry.get(id);
}

export function getCelestialBodyPosition(
  id: string,
  outVector: THREE.Vector3 = _tempWorldPos
): THREE.Vector3 | null {
  const obj = registry.get(id);
  if (!obj) return null;
  obj.getWorldPosition(outVector);
  return outVector;
}
