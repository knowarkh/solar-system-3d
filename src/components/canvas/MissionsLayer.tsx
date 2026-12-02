// src/components/canvas/MissionsLayer.tsx
import { useMemo } from 'react';
import { MISSIONS_DATA } from '../../data/missions';
import { useSolarStore } from '../../store/solarStore';
import { MissionProbe } from './MissionProbe';

export function MissionsLayer() {
  const showMissions = useSolarStore((state) => state.showMissions);
  const missionFilter = useSolarStore((state) => state.missionFilter);

  const visibleMissions = useMemo(() => {
    if (!showMissions) return [];
    if (missionFilter === 'all') return MISSIONS_DATA;
    return MISSIONS_DATA.filter((m) => m.status === missionFilter);
  }, [showMissions, missionFilter]);

  if (!showMissions) return null;

  return (
    <group name="missions-layer">
      {visibleMissions.map((mission) => (
        <MissionProbe key={mission.id} mission={mission} />
      ))}
    </group>
  );
}
