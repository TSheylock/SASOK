import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { HeritageBuilding } from "../lib/heritage";

export function SourceMap({
  buildings,
  lang,
}: {
  buildings: HeritageBuilding[];
  lang: "ru" | "en";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const map = L.map(ref.current, { scrollWheelZoom: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    const bounds = L.latLngBounds([]);
    for (const building of buildings) {
      const marker = L.circleMarker([building.y, building.x], {
        radius: building.reference ? 9 : 7,
        color: building.reference ? "#ff7a33" : "#3ad4e0",
        fillOpacity: 0.85,
      }).addTo(map);
      marker.bindTooltip(lang === "ru" ? building.nameRu : building.nameEn, {
        permanent: true,
        direction: "top",
        offset: [0, -8],
      });
      bounds.extend([building.y, building.x]);
    }
    map.fitBounds(bounds.pad(0.25));
    return () => {
      map.remove();
    };
  }, [buildings, lang]);

  return <div ref={ref} className="source-map" />;
}
