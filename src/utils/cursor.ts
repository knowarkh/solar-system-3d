// src/utils/cursor.ts
// Gestion légère du curseur au survol des objets 3D sans déclencher de re-render React

export function setPointerCursor(): void {
  if (typeof document !== 'undefined') {
    document.body.style.cursor = 'pointer';
  }
}

export function resetPointerCursor(): void {
  if (typeof document !== 'undefined') {
    document.body.style.cursor = 'auto';
  }
}
