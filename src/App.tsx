import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { AboutPage } from "./pages/AboutPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DocsPage } from "./pages/DocsPage";
import { GdprPage } from "./pages/GdprPage";
import { KarabakhPage } from "./pages/KarabakhPage";
import { PayrollPage } from "./pages/PayrollPage";
import { useSasok } from "./state/store";

export default function App() {
  const { ready } = useSasok();
  if (!ready) {
    return (
      <div className="boot">
        <div className="boot-mark">SASOK</div>
        <p>ГЕНЕРАЦИЯ КЛЮЧЕЙ ECDSA…</p>
      </div>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/karabakh" element={<KarabakhPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/payroll" element={<PayrollPage />} />
        <Route path="/gdpr" element={<GdprPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
