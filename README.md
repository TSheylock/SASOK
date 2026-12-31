# SASOK EthicsChain

> **Система адаптивного сенсорного отклика** — локальный прототип Proof-of-Emotion для этичного, человекоцентричного ИИ.

SASOK (Evorin LLC / SASOK Foundation, Baku) — симбиотическая аффективная система. Этот репозиторий содержит рабочий исходный код EthicsChain: добровольный эмоциональный снимок, Resonance Score, локальный журнал блоков и qEmotional-паспорт.

Живой ранний прототип: [sasok-ethics-chain.lovable.app](https://sasok-ethics-chain.lovable.app)

## Что умеет приложение

| Модуль | Назначение |
|---|---|
| Дашборд | Радар 7 эмоций, ψ-топология, зеркало, лента снимков |
| Proof-of-Emotion | `RS = (0.35·C + 0.35·I + 0.20·A) × (1 − 0.10·H)` |
| Кошелёк | ECDSA P-256 в WebCrypto, ключи остаются в браузере |
| EthicsChain | SHA-256 блоки, проверка целостности, обнаружение подмены |
| Payroll | Демо-интерфейс Coherence Payroll / Zama FHE |
| GDPR | Согласие, локальное хранение, удаление данных |
| Карабах | Исходные памятники, ENU-схема, tapoExport и реестр SASOK |

Сырые кадры камеры и аудио **не сохраняются**. Анализ текста и ручных уровней выполняется локально.

## Запуск

```bash
npm install
npm test
npm run dev
```

Сборка:

```bash
npm run build
npm run preview
```

## Структура

```
SASOK/
├── src/                  # EthicsChain UI and PoE engine
├── contracts/            # CoherencePayroll.sol research module
├── frontend/             # Earlier CoFi HTML sketch
├── hardhat.config.cjs
└── README.md
```

## Честные ограничения прототипа

- Это TRL-прототип, не клиническая система распознавания эмоций.
- TFHE / Zama HTTPZ / 13-node MPC описаны как целевая архитектура. Текущая сборка использует WebCrypto (ECDSA P-256, SHA-256).
- Цепочка локальная: она проверяет целостность на этом устройстве и не является публичной сетью.
- Раздел Карабаха — инженерный каркас. Полигон участка 10 000 м² не зафиксирован, высоты оснований не сняты, AR-клиент Unity в эту сборку не входит.
- Подробности: [docs/KARABAKH_METAVERSE_TZ.md](docs/KARABAKH_METAVERSE_TZ.md).

## Author

**Teymur Safiulov** — Evorin LLC / SASOK Foundation  
Baku, Azerbaijan  
GitHub: [@TSheylock](https://github.com/TSheylock)

## License

MIT — see [LICENSE](LICENSE)
