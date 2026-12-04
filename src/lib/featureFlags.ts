// src/lib/featureFlags.ts
/**
 * Drapeaux fonctionnels centralisés (Socle Produit Commun ArkhWorks).
 * Permet d'activer ou masquer en 1 ligne les liens de dépôt public et le soutien Ko-fi
 * sans toucher aux composants UI.
 */
export const FEATURE_FLAGS = {
  /** Active les liens vers le dépôt public GitHub (Issues) */
  publicRepoLinks: true,
  /** Affiche la carte de soutien Ko-fi dans l'onglet Contact (masquée par défaut) */
  kofiEnabled: false,
  /** URL publique de la page Ko-fi (ex. 'https://ko-fi.com/knowarkh') dès son ouverture */
  kofiUrl: '',
} as const;
