import { describe, expect, it } from "vitest";
import {
  float32EcefErrorMeters,
  geodeticToEcef,
  geodeticToEnu,
  surfaceDistanceMeters,
  WGS84_A,
} from "./geodesy";
import { SOURCE_BUILDINGS, PROVISIONAL_SITE } from "../data/karabakh";
import { schematicPlacements, toTapoExport, verifyRegistryEntry, signExport } from "./heritage";
import { createWallet } from "./wallet";

describe("geodesy", () => {
  it("places the equator prime meridian on the WGS84 x axis", () => {
    const ecef = geodeticToEcef({ lat: 0, lon: 0, h: 0 });
    expect(ecef.x).toBeCloseTo(WGS84_A, 6);
    expect(ecef.y).toBeCloseTo(0, 6);
    expect(ecef.z).toBeCloseTo(0, 6);
  });

  it("measures a short north offset in local ENU", () => {
    const origin = { lat: 40.4093, lon: 49.8671, h: 0 };
    const north = geodeticToEnu({ lat: 40.4103, lon: 49.8671, h: 0 }, origin);
    expect(north.north).toBeGreaterThan(100);
    expect(north.north).toBeLessThan(120);
    expect(Math.abs(north.east)).toBeLessThan(1);
  });

  it("shows measurable float32 ECEF error in Baku", () => {
    expect(float32EcefErrorMeters({ lat: 40.4093, lon: 49.8671, h: 0 })).toBeGreaterThan(0.05);
  });

  it("measures surface distance beyond the local ENU tangent plane", () => {
    const mosque = { lat: 40.065824, lon: 46.903827 };
    const newYork = { lat: 40.7128, lon: -74.006 };
    const surface = surfaceDistanceMeters(mosque, newYork);
    const enu = geodeticToEnu({ ...newYork, h: 0 }, { ...mosque, h: 0 });
    const tangent = Math.hypot(enu.east, enu.north);
    expect(surface).toBeGreaterThan(9_000_000);
    expect(surface).toBeLessThan(9_500_000);
    expect(tangent).toBeLessThan(surface - 1_000_000);
  });
});

describe("heritage registry", () => {
  it("keeps scale at 1 and records unknown height", () => {
    const pack = toTapoExport(SOURCE_BUILDINGS[1]);
    expect(pack.anchor.scale).toBe(1);
    expect(pack.unknowns).toContain("z");
    expect(pack.footprintM).toEqual({ length: 7.18, width: 9.38 });
  });

  it("rejects a tampered export", async () => {
    const wallet = await createWallet();
    const pack = toTapoExport(SOURCE_BUILDINGS[1]);
    const entry = await signExport(wallet, pack);
    expect(await verifyRegistryEntry(wallet, pack, entry)).toBe(true);
    const tampered = { ...pack, heightM: 99 };
    expect(await verifyRegistryEntry(wallet, tampered, entry)).toBe(false);
  });

  it("fits schematic placements inside the demo plot", () => {
    const placements = schematicPlacements(SOURCE_BUILDINGS);
    expect(placements).toHaveLength(3);
    for (const item of placements) {
      expect(Math.hypot(item.plotEast, item.plotNorth)).toBeLessThanOrEqual(40.001);
    }
    expect(PROVISIONAL_SITE.status).toBe("provisional_demo");
  });
});
