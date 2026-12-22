import { useSasok } from "../state/store";

export function DocsPage() {
  const { lang } = useSasok();
  const ru = lang === "ru";
  return (
    <article className="docs stack">
      <section className="panel">
        <h1>EthicsChain</h1>
        <p>
          {ru
            ? "EthicsChain — моральный каркас экосистемы SASOK. Это журнал решений, мотивов и этических статусов действий агентов. Каждое решение — классификация, оценка риска или голос управления — закрепляется криптографически и образует проверяемый след."
            : "EthicsChain is the moral backbone of the SASOK ecosystem. It records decisions, motivations, and ethical statuses of SASOK agents so opaque inference can be audited without discarding performance."}
        </p>
      </section>
      <section className="panel">
        <h2>{ru ? "2. Обзор архитектуры" : "2. Architecture Overview"}</h2>
        <p><b>SASOK Agents.</b> {ru ? "Автономные модули распознавания эмоций, скоринга рисков и когнитивного анализа. Агент подписывает решение до записи в цепочку." : "Autonomous modules for emotion recognition, risk scoring, and cognitive analysis. Each agent signs a decision before it is recorded."}</p>
        <p><b>Ethics Orchestrator.</b> {ru ? "Перехватывает решения, применяет политики, ставит теги риска и направляет события валидаторам." : "Intercepts decisions, applies policy, tags risk, and routes events to validators."}</p>
        <p><b>SASOKChain.</b> {ru ? "Неизменяемый журнал EthicalEvents с консенсусом Proof-of-Emotion." : "Append-only ledger of EthicalEvents with Proof-of-Emotion consensus."}</p>
        <p><b>Validators.</b> {ru ? "Автоматические чекеры политик и узлы человеческого этического комитета." : "Automated policy checkers and human ethics-committee nodes."}</p>
      </section>
      <section className="panel">
        <h2>{ru ? "3. Модель данных" : "3. Data Model"}</h2>
        <p className="muted">
          {ru
            ? "Ниже — целевая архитектура. Этот прототип хранит локальные снимки и не реализует EthicalEvent API."
            : "The schema below is target architecture. This prototype stores local snapshots and does not implement the EthicalEvent API."}
        </p>
        <pre>{`interface EthicalEvent {
  event_id: string;
  agent_id: string;
  user_ref: string;
  timestamp: number;
  decision_hash: string;
  policy_version: string;
  justification: Justification;
  risk_tags: RiskTag[];
}`}</pre>
      </section>
      <section className="panel">
        <h2>{ru ? "4. Консенсус и управление" : "4. Consensus & Governance"}</h2>
        <p>
          {ru
            ? "Гибридный консенсус сочетает экономических валидаторов и этических рецензентов. Proof-of-Emotion использует Resonance Score: RS = (0.35·C + 0.35·I + 0.20·A) × (1 − 0.10·H). Предложения EGP проходят при 67% голосов."
            : "Hybrid consensus combines stake validators with ethical reviewers. Proof-of-Emotion uses RS = (0.35·C + 0.35·I + 0.20·A) × (1 − 0.10·H). EGP proposals pass at 67%."}
        </p>
      </section>
      <section className="panel">
        <h2>{ru ? "5. Интеграция" : "5. Integration"}</h2>
        <p>
          {ru
            ? "Целевая архитектура: внешние приложения смогут читать репутацию агента как Moral Oracle. Эти API в текущем прототипе недоступны."
            : "Target architecture: external dApps will query agent reputation as a Moral Oracle. These APIs are not available in this prototype."}
        </p>
        <pre>{`GET /agent/{id}/reputation
GET /event/{hash}
POST /verify`}</pre>
      </section>
      <section className="panel">
        <h2>{ru ? "6. Сценарии" : "6. Use Cases"}</h2>
        <p>{ru ? "Высокий риск маршрутизируется в человеческий комитет. Апелляция пользователя и обновление политики записываются как GovernanceAction." : "High-risk decisions route to a human committee. User appeals and policy upgrades are stored as GovernanceAction records."}</p>
      </section>
      <section className="panel">
        <h2>{ru ? "7. Безопасность и комплаенс" : "7. Security & Compliance"}</h2>
        <p>
          {ru
            ? "Пользовательские ссылки псевдонимизируются. Журнал поддерживает проверяемую отчётность и человеческий надзор. Этот репозиторий реализует локальный прототип: сырые биометрические данные не сохраняются."
            : "User references are pseudonymized. The ledger supports auditable reporting and human oversight. This repository implements a local prototype: raw biometric data is not stored."}
        </p>
      </section>
    </article>
  );
}
