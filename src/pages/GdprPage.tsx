import { useSasok } from "../state/store";

export function GdprPage() {
  const { consent, snapshots, resetAll, lang } = useSasok();
  const ru = lang === "ru";

  return (
    <article className="subpage stack">
      <section className="panel">
        <h1>{ru ? "Панель соответствия GDPR" : "GDPR Compliance Dashboard"}</h1>
        <p className="muted">
          {ru
            ? "Протокол SASOK — локальный слой обработки для этого прототипа"
            : "SASOK Protocol — local operational layer for this prototype"}
        </p>
        <div className="metrics">
          <div className="metric"><span className="tiny">{ru ? "Снимки" : "Snapshots"}</span><b>{snapshots.length}</b></div>
          <div className="metric"><span className="tiny">{ru ? "Согласие на анализ" : "Analysis consent"}</span><b>{consent.analysis ? "ON" : "OFF"}</b></div>
          <div className="metric"><span className="tiny">{ru ? "Запрошенные биометрические каналы" : "Requested biometric channels"}</span><b>{Number(consent.camera) + Number(consent.microphone)}</b></div>
        </div>
      </section>
      <section className="panel">
        <h2>{ru ? "Реестр операций обработки" : "Record of processing"}</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{ru ? "Категория" : "Category"}</th>
                <th>{ru ? "Основание" : "Basis"}</th>
                <th>{ru ? "Хранение" : "Retention"}</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>{ru ? "добровольный текст / слайдеры" : "voluntary text / sliders"}</td><td>{ru ? "согласие" : "consent"}</td><td>{ru ? "этот браузер" : "this browser"}</td></tr>
              <tr><td>{ru ? "присутствие по камере" : "camera presence"}</td><td>{ru ? "согласие" : "consent"}</td><td>{ru ? "не хранится" : "not stored"}</td></tr>
              <tr><td>{ru ? "энергия голоса" : "voice energy"}</td><td>{ru ? "согласие" : "consent"}</td><td>{ru ? "не хранится" : "not stored"}</td></tr>
              <tr><td>{ru ? "локальный журнал + ключи" : "local ledger + keys"}</td><td>{ru ? "согласие" : "consent"}</td><td>{ru ? "до удаления" : "until deletion"}</td></tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>{ru ? "Права субъекта" : "Data subject rights"}</h2>
        <p>
          {ru
            ? "Кадры и аудио обрабатываются кратковременно в памяти приложения и не записываются на диск. Можно удалить локальный кошелёк, цепочку и снимки."
            : "Frames and audio are processed transiently in application memory and are not written to disk. You can delete the local wallet, chain, and snapshots."}
        </p>
        <button className="btn" type="button" onClick={() => void resetAll()}>
          {ru ? "Удалить локальные данные" : "Delete local data"}
        </button>
      </section>
    </article>
  );
}
