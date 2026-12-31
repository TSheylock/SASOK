import type { HeritageBuilding, SiteRecord } from "../lib/heritage";

/**
 * Public source coordinates are secondary references, not a survey.
 * The Baku plot is provisional: the 10,000 m² polygon has not been fixed.
 */
export const SOURCE_BUILDINGS: HeritageBuilding[] = [
  {
    id: "bayat-castle",
    nameRu: "Крепость Баят",
    nameEn: "Bayat Castle",
    roleRu: "Первая столица Карабахского ханства, 1748",
    roleEn: "First capital of the Karabakh Khanate, 1748",
    x: 47.01,
    y: 40.27,
    z: null,
    b: null,
    scale: 1,
    sourceUrl: "https://en.wikipedia.org/wiki/Bayat_Castle",
    authenticity: "B",
    footprintM: null,
    heightM: null,
    reference: false,
  },
  {
    id: "shahbulag-mosque",
    nameRu: "Мечеть Шахбулаг",
    nameEn: "Shahbulag Mosque",
    roleRu: "Эталонное здание MVP: опубликованные габариты",
    roleEn: "MVP reference building: published dimensions",
    x: 46.903827,
    y: 40.065824,
    z: null,
    b: null,
    scale: 1,
    sourceUrl: "https://en.wikipedia.org/wiki/Shahbulag_Mosque",
    authenticity: "B",
    footprintM: { length: 7.18, width: 9.38 },
    heightM: 5.4,
    reference: true,
  },
  {
    id: "panahali-palace",
    nameRu: "Дворец Панахали хана",
    nameEn: "Palace of Panah Ali Khan",
    roleRu: "Резиденция в Шуше",
    roleEn: "Residence in Shusha",
    x: 46.75924,
    y: 39.75779,
    z: null,
    b: null,
    scale: 1,
    sourceUrl: "https://ru.wikipedia.org/wiki/Замок_Панах_Али-хана",
    authenticity: "B",
    footprintM: null,
    heightM: null,
    reference: false,
  },
];

export const PROVISIONAL_SITE: SiteRecord = {
  id: "karabakh-baku-demo",
  status: "provisional_demo",
  areaM2: 10000,
  noteRu:
    "Полигон участка 10 000 м² ещё не зафиксирован. Точка ниже — только демонстрационный якорь в Баку, не кадастровая съёмка.",
  noteEn:
    "The 10,000 m² site polygon is not fixed. The point below is a Baku demonstration anchor, not a cadastral survey.",
  origin: {
    lat: 40.4093,
    lon: 49.8671,
    h: 0,
  },
};
