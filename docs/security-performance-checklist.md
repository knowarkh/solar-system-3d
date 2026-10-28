# Grille d'Audit Sécurité & Performance WebGL (DevSecOps Checklist) 🛡️⚡

Cette grille d'évaluation est exécutée systématiquement par le Lead Developer / Agent IA à la fin de chaque sprint ou fonctionnalité avant tout commit et déploiement Vercel.

---

## 1. Performance WebGL, Mémoire GPU & Framerate Mobile

| Point de contrôle | Risque visé | Statut |
| :--- | :--- | :---: |
| **Pixel Ratio plafonné à `dpr={[1, 1.5]}`** | Surchauffe immédiate et chute drastique de FPS sur écrans Retina/AMOLED haute résolution. | 🔒 Obligatoire |
| **Plafond polygonal à 32 segments** | Surcharge du vertex shader mobile avec des sphères à 64 ou 128 segments. | 🔒 Obligatoire |
| **Zéro allocation d'objets dans `useFrame`** | Saccades périodiques (*jank*) provoquées par le Garbage Collector de JavaScript. | 🔒 Obligatoire |
| **Zéro `useState` / `setState` dans `useFrame`** | Boucle infinie de réconciliation React et effondrement des performances. | 🔒 Obligatoire |
| **Nettoyage explicite des ressources GPU (`dispose()`)** | Fuite de mémoire vidéo (VRAM) lors de changements fréquents de planètes ou de textures. | 🔒 Obligatoire |
| **Budget Bundle JavaScript < 350 Ko (gzip)** | Temps de chargement initial prohibitif sur réseau 4G/5G mobile instable. | 🔒 Obligatoire |

---

## 2. Ergonomie Mobile & Événements Tactiles

| Point de contrôle | Risque visé | Statut |
| :--- | :--- | :---: |
| **`touch-action: none` sur le canvas 3D** | Conflit entre les gestes de rotation/zoom 3D et le défilement vertical du navigateur mobile. | 🔒 Obligatoire |
| **Isolation `pointer-events: none` sur conteneur UI racine** | Blocage involontaire des interactions 3D par des couches transparentes invisibles. | 🔒 Obligatoire |
| **Cibles tactiles minimales de 44x44 px** | Difficulté de préhension et clics erratiques avec le pouce sur écran smartphone. | 🔒 Obligatoire |
| **Fluidité des transitions `CameraControls.setLookAt()`** | Cinétose de l'utilisateur ou sauts d'images désagréables (*layout shift* 3D). | 🔒 Obligatoire |

---

## 3. Données, CDN Supabase & Sécurité Applicative

| Point de contrôle | Risque visé | Statut |
| :--- | :--- | :---: |
| **Sanitisation des variables d'environnement (`VITE_SUPABASE_*`)** | Exposition accidentelle d'une clé de service administrateur dans le bundle frontend. | 🔒 Obligatoire |
| **Bucket Supabase `solar-assets` en lecture publique stricte** | Altération ou injection non autorisée de textures ou de modèles 3D corrompus. | 🔒 Obligatoire |
| **Gestion des erreurs et placeholders de textures** | Scène 3D noire ou crash applicatif en cas d'échec de téléchargement réseau. | 🔒 Obligatoire |
| **Indexation des requêtes PostgreSQL sur les missions** | Latence réseau anormale lors de la consultation des engins spatiaux. | 🔒 Obligatoire |

---

## 4. Qualité de Code Statique & Rigueur Typologique

| Point de contrôle | Risque visé | Statut |
| :--- | :--- | :---: |
| **Zéro `any` dans le code TypeScript** | Erreurs inattendues à l'exécution lors de calculs vectoriels ou de parsing de données. | 🔒 Obligatoire |
| **Exécution réussie de `npm run lint` sans avertissement** | Dette technique et non-respect des bonnes pratiques React 19 et Three.js. | 🔒 Obligatoire |
| **Exécution sans erreur de `npm run build`** | Rupture du pipeline de déploiement continu sur Vercel. | 🔒 Obligatoire |

---

## Procédure en cas d'anomalie détectée
Si un seul des points obligatoires échoue lors de l'audit :
1. Le commit et le déploiement sont **strictement bloqués**.
2. Une analyse de régression est engagée (mesure des draw calls avec Spector.js ou les DevTools Chrome, inspection du heap GPU).
3. Le correctif est validé sur un émulateur mobile ou un appareil réel avant levée du blocage.

