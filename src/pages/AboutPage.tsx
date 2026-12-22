import { useSasok } from "../state/store";

export function AboutPage() {
  const { lang } = useSasok();
  const ru = lang === "ru";

  return (
    <article className="about stack">
      <section className="panel">
        <h1>Teymur Safiulov</h1>
        <p className="muted">TImmy Sheylock • @TSheylock</p>
        <p>{ru ? "Evorin LLC · Баку, Азербайджан" : "Evorin LLC · Baku, Azerbaijan"}</p>
        <p>
          {ru
            ? "Основатель Evorin LLC и автор модели эмоционального распознавания SASOK. Работает на стыке ИИ, блокчейна, Web3 и когнитивной науки: мультиагентные системы, FHE-приватность и этичный ИИ."
            : "Founder of Evorin LLC and creator of the SASOK emotional recognition model. Building at the intersection of AI, blockchain, Web3, and cognitive science, with a focus on multi-agent systems, FHE privacy, and ethical AI."}
        </p>
      </section>
      <section className="panel">
        <h2>{ru ? "Связь" : "Connect"}</h2>
        <p><a href="https://github.com/TSheylock">GitHub @TSheylock</a></p>
        <p><a href="https://x.com/TSheylock">X @TSheylock</a></p>
        <p><a href="https://t.me/TSheylock">Telegram @TSheylock</a></p>
        <p><a href="https://saske.xyz">saske.xyz</a></p>
      </section>
      <section className="panel">
        <h2>{ru ? "Ключевые проекты" : "Key projects"}</h2>
        <p><b>SASOK</b> — {ru ? "Модель распознавания эмоций, Evorin LLC" : "Emotion recognition model, Evorin LLC"}</p>
        <p><b>Coherence Payroll</b> — {ru ? "Исследовательский модуль конфиденциальной зарплаты" : "Confidential payroll research module"}</p>
        <p><b>saske.xyz</b> — {ru ? "Персональный сайт" : "Personal website"}</p>
      </section>
    </article>
  );
}
