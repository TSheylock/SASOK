import { sha256Hex } from "./crypto";
import { bearingDegrees, geodeticToEnu, type Enu, type Geodetic } from "./geodesy";
import { signPayload, verifyPayload } from "./wallet";
import type { WalletState } from "./types";

export type Authenticity = "A" | "B" | "C" | "D";

export type HeritageBuilding = {
  id: string;
  nameRu: string;
  nameEn: string;
  roleRu: string;
  roleEn: string;
  /** longitude */
  x: number;
  /** latitude */
  y: number;
  /** base height, null when unsurveyed */
  z: number | null;
  /** facade bearing, null when unknown */
  b: number | null;
  scale: 1;
  sourceUrl: string;
  authenticity: Authenticity;
  footprintM: { length: number; width: number } | null;
  heightM: number | null;
  reference: boolean;
};

export type SiteRecord = {
  id: string;
  status: "provisional_demo" | "surveyed";
  areaM2: number;
  noteRu: string;
  noteEn: string;
  origin: Geodetic;
};

export type TapoExport = {
  format: "tapoExport/0.1";
  buildingId: string;
  anchor: {
    x: number;
    y: number;
    z: number | null;
    b: number | null;
    scale: 1;
  };
  footprintM: { length: number; width: number } | null;
  heightM: number | null;
  authenticity: Authenticity;
  unknowns: string[];
};

export type RegistryEntry = {
  buildingId: string;
  version: string;
  contentHash: string;
  signature: string;
  signer: string;
  verified: boolean;
};

export function toTapoExport(building: HeritageBuilding): TapoExport {
  const unknowns: string[] = [];
  if (building.z === null) unknowns.push("z");
  if (building.b === null) unknowns.push("bearing");
  if (!building.footprintM) unknowns.push("footprint");
  if (building.heightM === null) unknowns.push("height");
  unknowns.push("rooms", "materials", "entrance");
  return {
    format: "tapoExport/0.1",
    buildingId: building.id,
    anchor: {
      x: building.x,
      y: building.y,
      z: building.z,
      b: building.b,
      scale: 1,
    },
    footprintM: building.footprintM,
    heightM: building.heightM,
    authenticity: building.authenticity,
    unknowns,
  };
}

export function canonicalExport(pack: TapoExport): string {
  return JSON.stringify(pack);
}

export async function hashExport(pack: TapoExport): Promise<string> {
  return sha256Hex(canonicalExport(pack));
}

export async function signExport(wallet: WalletState, pack: TapoExport): Promise<RegistryEntry> {
  const contentHash = await hashExport(pack);
  const signature = await signPayload(wallet, contentHash);
  return {
    buildingId: pack.buildingId,
    version: "0.1.0",
    contentHash,
    signature,
    signer: wallet.address,
    verified: await verifyPayload(wallet, contentHash, signature),
  };
}

export async function verifyRegistryEntry(
  wallet: Pick<WalletState, "publicKeyJwk" | "address">,
  pack: TapoExport,
  entry: RegistryEntry,
): Promise<boolean> {
  if (entry.buildingId !== pack.buildingId) return false;
  if (entry.signer !== wallet.address) return false;
  const contentHash = await hashExport(pack);
  if (contentHash !== entry.contentHash) return false;
  return verifyPayload(wallet, contentHash, entry.signature);
}

export type SchematicPlacement = {
  buildingId: string;
  sourceEnu: Enu;
  plotEast: number;
  plotNorth: number;
  relativeBearing: number;
};

/** Preserve bearings between source monuments, then fit them onto a demo plot. */
export function schematicPlacements(
  buildings: HeritageBuilding[],
  plotHalfM = 40,
): SchematicPlacement[] {
  const centroid: Geodetic = {
    lat: buildings.reduce((sum, item) => sum + item.y, 0) / buildings.length,
    lon: buildings.reduce((sum, item) => sum + item.x, 0) / buildings.length,
    h: 0,
  };
  const source = buildings.map((building) => ({
    building,
    enu: geodeticToEnu({ lat: building.y, lon: building.x, h: 0 }, centroid),
  }));
  const maxRadius = Math.max(...source.map((item) => Math.hypot(item.enu.east, item.enu.north)), 1);
  const scale = plotHalfM / maxRadius;
  const originEnu = { east: 0, north: 0, up: 0 };
  return source.map((item) => {
    const plot = {
      east: item.enu.east * scale,
      north: item.enu.north * scale,
      up: 0,
    };
    return {
      buildingId: item.building.id,
      sourceEnu: item.enu,
      plotEast: plot.east,
      plotNorth: plot.north,
      relativeBearing: bearingDegrees(originEnu, plot),
    };
  });
}
