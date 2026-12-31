import type { HeritageBuilding, SchematicPlacement } from "../lib/heritage";

export function PlotCanvas({
  buildings,
  placements,
  lang,
}: {
  buildings: HeritageBuilding[];
  placements: SchematicPlacement[];
  lang: "ru" | "en";
}) {
  const size = 360;
  const pad = 28;
  const half = 50;
  const toPx = (east: number, north: number) => {
    const x = pad + ((east + half) / (half * 2)) * (size - pad * 2);
    const y = pad + ((half - north) / (half * 2)) * (size - pad * 2);
    return { x, y };
  };

  return (
    <svg className="plot-canvas" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Schematic plot">
      <rect x="0" y="0" width={size} height={size} fill="#0c1422" rx="12" />
      <rect
        x={pad}
        y={pad}
        width={size - pad * 2}
        height={size - pad * 2}
        fill="none"
        stroke="#243044"
      />
      {placements.map((placement) => {
        const building = buildings.find((item) => item.id === placement.buildingId);
        if (!building) return null;
        const point = toPx(placement.plotEast, placement.plotNorth);
        const label = lang === "ru" ? building.nameRu : building.nameEn;
        return (
          <g key={placement.buildingId}>
            <circle
              cx={point.x}
              cy={point.y}
              r={building.reference ? 8 : 6}
              fill={building.reference ? "#ff7a33" : "#3ad4e0"}
            />
            <text x={point.x + 10} y={point.y + 4} fill="#d7e1ef" fontSize="11">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
