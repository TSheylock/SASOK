import { useState } from "react";
import { useSasok } from "../state/store";

const EMPLOYEES = [
  { name: "Alice", address: "0xE72720a7d59bfbb442efefcebf0623139bd9a286", cipher: "euint64(0x99a9195b56c3f187)", salary: "5,000 USDC" },
  { name: "Bob", address: "0xEd3f55dc8099b4daa0507869301da07e24504c64", cipher: "euint64(0x66a418850428bb9b)", salary: "4,200 USDC" },
  { name: "Carol", address: "0xEae4504517ee64dda449cfe8f0a7f03a4ba4b3d6", cipher: "euint64(0xe53338d8b63a8f78)", salary: "6,100 USDC" },
];

export function PayrollPage() {
  const { lang } = useSasok();
  const ru = lang === "ru";
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [ran, setRan] = useState(false);

  return (
    <article className="payroll stack">
      <section className="panel">
        <h1>COHERENCE PAYROLL</h1>
        <p>
          {ru
            ? "Исследовательский модуль конфиденциальной зарплаты. Целевой дизайн использует Zama FHE: сумму видят только работодатель и соответствующий сотрудник. Эта страница — локальная демонстрация интерфейса."
            : "Confidential payroll research module. The production design uses Zama FHE so only the employer and the respective employee can view a salary. This page is a local demo of that interface."}
        </p>
        <p className="tiny">
          {ru
            ? "ПРОТОКОЛ: ZAMA FHE · СЕТЬ: SEPOLIA · ШИФРОВАНИЕ: ЦЕЛЬ 128-BIT · СТАТУС: ДЕМО"
            : "PROTOCOL: ZAMA FHE · NETWORK: SEPOLIA · ENCRYPTION: 128-BIT TARGET · STATUS: DEMO MODE"}
        </p>
      </section>
      <section className="panel">
        <h2>{ru ? "Сотрудники (3)" : "Employees (3)"}</h2>
        {EMPLOYEES.map((employee) => (
          <div className="payroll-row" key={employee.address}>
            <div>
              <b>{employee.name}</b>
              <div className="mono tiny">{employee.address}</div>
              <div className="mono">{revealed[employee.name] ? employee.salary : employee.cipher}</div>
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => setRevealed((current) => ({ ...current, [employee.name]: !current[employee.name] }))}
            >
              {revealed[employee.name] ? (ru ? "СКРЫТЬ" : "HIDE") : ru ? "РАСШИФРОВАТЬ" : "DECRYPT"}
            </button>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>{ru ? "Запуск payroll" : "Payroll execution"}</h2>
        <button className="btn primary" type="button" onClick={() => setRan(true)}>
          {ru ? "ЗАПУСТИТЬ PAYROLL" : "RUN PAYROLL"}
        </button>
        <p className="muted">
          {ran
            ? ru
              ? "Демо-запуск завершён. В целевом FHE-дизайне суммы остаются конфиденциальными."
              : "Demo run complete. Amounts stay confidential in the target FHE design."
            : ru
              ? "Выполняет конфиденциальные переводы всем активным сотрудникам в целевом протоколе."
              : "Executes confidential transfers for all active employees in the target protocol."}
        </p>
      </section>
    </article>
  );
}
