# Fiche Tech 10 : Fiches d'Identité Bottom-Sheet & Satellites Naturels 🪐📜

## 1. Ergonomie Mobile : Pourquoi une Modale Centrée est Inappropriée
Sur une application web de cartographie 3D sur smartphone, afficher une fenêtre modale centrée classique présente deux défauts majeurs :
1. **Elle obstrue totalement l'astre en cours d'observation**, rompant le contact visuel direct avec le rendu WebGL.
2. **Elle oblige l'utilisateur à étirer le pouce** tout en haut de l'écran pour atteindre la croix de fermeture ("X").

La solution ergonomique recommandée par le cahier des charges est un **tiroir rétractable bas d'écran (*bottom-sheet*)**, manipulable à une seule main par simple glissement vers le bas (*swipe-to-dismiss*).

```
┌──────────────────────────────────────────┐
│                                          │
│             🪐 Planète 3D                │
│       (Parfaitement visible en haut)     │
│                                          │
├──────────────────────────────────────────┤
│ ── [Poignée tactile de rétractation] ──  │
│ 🪐 SATURNE                              │
│ Diamètre : 116 460 km | Masse : 95.2 M⊕  │
│ Lunes majeures : Titan, Encelade...      │
│ Fait marquant : Ses anneaux d'eau...     │
└──────────────────────────────────────────┘
```

---

## 2. Rendu Hiérarchique des Satellites Naturels (Lunes)
Lors de la mise au point sur un corps céleste, ses lunes principales apparaissent à l'échelle autour de lui :
- **Terre :** La Lune (diamètre ~3 474 km).
- **Jupiter :** Ganymède (la plus grande lune du système solaire), Europe (océan sous-glaciaire), Io (volcanisme extrême), Callisto.
- **Saturne :** Titan (seule lune avec une atmosphère dense), Encelade (geysers de glace).

### Architecture du Groupe 3D Hiérarchique dans R3F :
```tsx
// src/components/canvas/CelestialGroup.tsx
export function CelestialGroup({ planet }: { planet: CelestialBody }) {
  return (
    <group position={planet.currentPosition}>
      {/* Astre principal */}
      <mesh>
        <sphereGeometry args={[planet.radius, 32, 32]} />
        <meshStandardMaterial map={planet.texture} />
      </mesh>

      {/* Satellites naturels orbitant dans le repère local de la planète */}
      {planet.moons?.map((moon) => (
        <MoonOrbit key={moon.id} moon={moon} parentRadius={planet.radius} />
      ))}
    </group>
  );
}
```

---

## 3. Structure du Composant Bottom-Sheet Rétractable

```tsx
// src/components/ui/PlanetBottomSheet.tsx
import { useSolarStore } from '../../store/solarStore';
import { PLANETS_DATA } from '../../data/planets';
import { ChevronDown, Globe, Thermometer, Orbit, Sparkles } from 'lucide-react';

export function PlanetBottomSheet() {
  const selectedPlanetId = useSolarStore((state) => state.selectedPlanetId);
  const isOpen = useSolarStore((state) => state.isBottomSheetOpen);
  const setOpen = useSolarStore((state) => state.setBottomSheetOpen);

  if (!isOpen || !selectedPlanetId) return null;

  const planet = PLANETS_DATA.find((p) => p.id === selectedPlanetId);
  if (!planet) return null;

  return (
    <div
      className="w-full max-w-lg mx-auto bg-slate-900/90 backdrop-blur-md border border-slate-700/60 
                 rounded-t-3xl p-5 text-white shadow-2xl transition-transform duration-300 pointer-events-auto"
    >
      {/* Poignée de rétractation */}
      <div 
        onClick={() => setOpen(false)}
        className="w-12 h-1.5 bg-slate-500/50 rounded-full mx-auto mb-3 cursor-pointer"
      />

      <div className="flex justify-between items-center mb-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-sky-400">{planet.name}</h2>
          <p className="text-xs text-slate-400 uppercase tracking-widest">{planet.type}</p>
        </div>
        <button 
          onClick={() => setOpen(false)} 
          className="p-2 rounded-full hover:bg-slate-800 text-slate-400"
        >
          <ChevronDown size={20} />
        </button>
      </div>

      {/* Grille de métriques physiques */}
      <div className="grid grid-cols-2 gap-2 text-xs mb-4">
        <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/40 flex items-center gap-2">
          <Globe size={16} className="text-sky-400" />
          <div>
            <span className="text-slate-400 block">Diamètre</span>
            <span className="font-semibold">{planet.radiusKm * 2} km</span>
          </div>
        </div>
        <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/40 flex items-center gap-2">
          <Orbit size={16} className="text-amber-400" />
          <div>
            <span className="text-slate-400 block">Période orbitale</span>
            <span className="font-semibold">{planet.orbitalPeriodDays} j</span>
          </div>
        </div>
      </div>

      {/* Fait marquant pédagogique */}
      <div className="bg-sky-950/40 border border-sky-800/40 p-3 rounded-xl flex items-start gap-2 text-xs text-sky-200">
        <Sparkles size={16} className="text-sky-400 shrink-0 mt-0.5" />
        <p>{planet.funFact}</p>
      </div>
    </div>
  );
}
```

---

## 4. Pièges Fréquents (Gotchas)
1. **Conflit de geste (*Gesture ambiguity*) :** L'utilisateur doit pouvoir faire défiler le contenu de la fiche si celle-ci contient un long texte sans que le premier millimètre de mouvement ne ferme le tiroir. L'action de fermeture ne doit s'activer que sur la poignée supérieure ou sur un glissement vers le bas lorsque le scroll interne est déjà à zéro (`scrollTop === 0`).

