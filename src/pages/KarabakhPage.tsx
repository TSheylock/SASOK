import { useEffect, useMemo, useState } from "react";
import { PlotCanvas } from "../components/PlotCanvas";
import { SourceMap } from "../components/SourceMap";
import { PROVISIONAL_SITE, SOURCE_BUILDINGS } from "../data/karabakh";
import { float32EcefErrorMeters, surfaceDistanceMeters } from "../lib/geodesy";
import {
  schematicPlacements,
  signExport,
  toTapoExport,
  verifyRegistryEntry,
  type RegistryEntry,
} from "../lib/heritage";
import { useSasok } from "../state/store";

export function KarabakhPage() {
  const { lang, wallet } = useSasok();
  const ru = lang === "ru";
  const placements = useMemo(() => schematicPlacements(SOURCE_BUILDINGS), []);
  const [registry, setRegistry] = useState<RegistryEntry[]>([]);
  const [signing, setSigning] = useState(false);
  const [signFailed, setSignFailed] = useState(false);
  const [status, setStatus] = useState<
    | { kind: "gps"; distance: number; accuracy: number }
    | { kind: "gps-failed" }
    | { kind: "gps-missing" }
    | { kind: "registry-ok" }
    | { kind: "registry-fail" }
    | { kind: "registry-incomplete" }
    | { kind: "registry-sign-failed" }
    | null
  >(null);
  const reference = SOURCE_BUILDINGS.find((item) => item.reference)!;
  const referencePack = toTapoExport(reference);

  useEffect(() => {
    if (!wallet) {
      setRegistry([]);
      setSigning(false);
      setSignFailed(false);
      return;
    }
    let cancelled = false;
    setRegistry([]);
    setSigning(true);
    setSignFailed(false);
    (async () => {
      try {
        const entries = await Promise.all(
          SOURCE_BUILDINGS.map((building) => signExport(wallet, toTapoExport(building))),
        );
        if (!cancelled) setRegistry(entries);
      } catch {
        if (!cancelled) {
          setRegistry([]);
          setSignFailed(true);
          setStatus({ kind: "registry-sign-failed" });
        }
      } finally {
        if (!cancelled) setSigning(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wallet]);

  async function locate() {
    if (!navigator.geolocation) {
      setStatus({ kind: "gps-missing" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const here = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };
        setStatus({
          kind: "gps",
          distance: surfaceDistanceMeters(here, { lat: reference.y, lon: reference.x }),
          accuracy: position.coords.accuracy,
        });
      },
      () => setStatus({ kind: "gps-failed" }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function downloadExport() {
    const blob = new Blob([JSON.stringify(referencePack, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${reference.id}.tapo.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const registryReady =
    !signing &&
    !signFailed &&
    registry.length === SOURCE_BUILDINGS.length &&
    SOURCE_BUILDINGS.every((building) => registry.some((entry) => entry.buildingId === building.id));

  async function verifyAll() {
    if (!wallet) return;
    if (signFailed) {
      setStatus({ kind: "registry-sign-failed" });
      return;
    }
    if (!registryReady) {
      setStatus({ kind: "registry-incomplete" });
      return;
    }
    const checks = await Promise.all(
      registry.map((entry) => {
        const building = SOURCE_BUILDINGS.find((item) => item.id === entry.buildingId);
        if (!building) return false;
        return verifyRegistryEntry(wallet, toTapoExport(building), entry);
      }),
    );
    setStatus({ kind: checks.every(Boolean) ? "registry-ok" : "registry-fail" });
  }

  const statusText = (() => {
    if (!status) return "";
    if (status.kind === "gps-missing") return ru ? "Геолокация недоступна." : "Geolocation is unavailable.";
    if (status.kind === "gps-failed") return ru ? "Не удалось получить координаты." : "Could not read coordinates.";
    if (status.kind === "registry-ok") {
      return ru ? "Реестр проверен: все подписи совпали." : "Registry verified: every signature matches.";
    }
    if (status.kind === "registry-fail") {
      return ru ? "Проверка реестра не прошла." : "Registry verification failed.";
    }
    if (status.kind === "registry-incomplete") {
      return ru
        ? "Реестр ещё подписывается. Дождитесь всех трёх записей."
        : "The registry is still being signed. Wait for all three records.";
    }
    if (status.kind === "registry-sign-failed") {
      return ru ? "Не удалось подписать реестр." : "Could not sign the registry.";
    }
    const distance =
      status.distance >= 1000
        ? `${(status.distance / 1000).toFixed(1)} ${ru ? "км" : "km"}`
        : `${Math.round(status.distance)} ${ru ? "м" : "m"}`;
    return ru
      ? `До мечети Шахбулаг около ${distance}. Точность GPS около ${Math.round(status.accuracy)} м. Это грубый уровень, не AR-якорь.`
      : `About ${distance} from Shahbulag Mosque. GPS accuracy about ${Math.round(status.accuracy)} m. This is coarse positioning, not an AR anchor.`;
  })();

  const floatError = float32EcefErrorMeters({
    lat: PROVISIONAL_SITE.origin.lat,
    lon: PROVISIONAL_SITE.origin.lon,
    h: 0,
  });

  return (
    <article className="subpage stack">
      <section className="panel">
        <h1>{ru ? "Метавселенная Карабах" : "Karabakh Metaverse"}</h1>
        <p>{ru ? PROVISIONAL_SITE.noteRu : PROVISIONAL_SITE.noteEn}</p>
        <p className="tiny">
          {ru
            ? "Карта ниже показывает исходные памятники в Карабахе. Подложка — OpenStreetMap, потому что токен Mapbox не задан. Mapbox остаётся целевой картографической подложкой."
            : "The map below shows the source monuments in Karabakh. The basemap is OpenStreetMap because no Mapbox token is configured. Mapbox remains the target basemap."}
        </p>
      </section>

      <section className="panel">
        <h2>{ru ? "Исходные объекты" : "Source monuments"}</h2>
        <SourceMap buildings={SOURCE_BUILDINGS} lang={lang} />
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{ru ? "Объект" : "Object"}</th>
                <th>x</th>
                <th>y</th>
                <th>z</th>
                <th>b</th>
                <th>scale</th>
                <th>{ru ? "Статус" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {SOURCE_BUILDINGS.map((building) => (
                <tr key={building.id}>
                  <td>{ru ? building.nameRu : building.nameEn}</td>
                  <td className="mono">{building.x.toFixed(5)}</td>
                  <td className="mono">{building.y.toFixed(5)}</td>
                  <td>{building.z ?? "—"}</td>
                  <td>{building.b ?? "—"}</td>
                  <td>{building.scale.toFixed(1)}</td>
                  <td>{building.authenticity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>{ru ? "Схематичный участок" : "Schematic plot"}</h2>
        <p className="muted">
          {ru
            ? "Взаимные направления сохранены, расстояния сжаты до демонстрационной площадки 100 × 100 м. Это не расстановка на утверждённом участке."
            : "Relative bearings are preserved and distances are compressed onto a 100 × 100 m demonstration board. This is not a layout on an approved site."}
        </p>
        <PlotCanvas buildings={SOURCE_BUILDINGS} placements={placements} lang={lang} />
      </section>

      <section className="panel">
        <h2>{ru ? "Эталон: мечеть Шахбулаг" : "Reference: Shahbulag Mosque"}</h2>
        <p>
          {ru
            ? "Опубликованный план 7,18 × 9,38 м, высота до 5,4 м. Высота основания z и азимут фасада не сняты, поэтому AR-постановка 1:1 ещё невозможна."
            : "Published plan 7.18 × 9.38 m, height up to 5.4 m. Base height z and facade bearing are unsurveyed, so a 1:1 AR placement is not yet possible."}
        </p>
        <div className="actions">
          <button className="btn" type="button" onClick={() => void locate()}>
            {ru ? "Грубый GPS-подход" : "Coarse GPS approach"}
          </button>
          <button className="btn" type="button" onClick={downloadExport}>
            tapoExport
          </button>
          <button
            className="btn primary"
            type="button"
            disabled={!registryReady}
            onClick={() => void verifyAll()}
          >
            {signing
              ? ru
                ? "Подписание реестра…"
                : "Signing registry…"
              : ru
                ? "Проверить реестр SASOK"
                : "Verify SASOK registry"}
          </button>
        </div>
        {statusText && <p className="tiny">{statusText}</p>}
        <p className="tiny">
          {ru
            ? `Ошибка float32 для ECEF в этой точке Баку: ${floatError.toFixed(2)} м. Для накопления смещений глобальные координаты считаются в float64.`
            : `Float32 ECEF error at this Baku point: ${floatError.toFixed(2)} m. Global coordinates are computed in float64 so offsets do not accumulate that rounding.`}
        </p>
      </section>

      <section className="panel">
        <h2>SASOK I-280</h2>
        <p className="muted">
          {ru
            ? "Реестр хранит хэш tapoExport и подпись ECDSA. Если пакет изменён, проверка не проходит. Сырая биометрия сюда не записывается."
            : "The registry stores the tapoExport hash and an ECDSA signature. If the package changes, verification fails. Raw biometrics are not written here."}
        </p>
        {registry.map((entry) => (
          <div className="chain-item" key={entry.buildingId}>
            <div>
              <b>{entry.buildingId}</b>
              <div className="mono tiny">{entry.contentHash}</div>
            </div>
            <span className={entry.verified ? "ok" : "warn"}>{entry.verified ? "signed" : "unsigned"}</span>
          </div>
        ))}
      </section>
    </article>
  );
}
