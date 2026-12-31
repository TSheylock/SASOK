import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";
import { snapsLabel, t } from "../lib/i18n";
import { useSasok } from "../state/store";

export function Layout({ children }: { children: ReactNode }) {
  const { lang, setLang, snapshots, live, setLive } = useSasok();
  const copy = t(lang);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <h1>
            {copy.brand} <span>{copy.brandAccent}</span>
          </h1>
          <p>{copy.tagline}</p>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navHome}
          </NavLink>
          <NavLink to="/karabakh" className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navKarabakh}
          </NavLink>
          <NavLink to="/docs" className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navDocs}
          </NavLink>
          <NavLink to="/payroll" className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navPayroll}
          </NavLink>
          <NavLink to="/gdpr" className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navGdpr}
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => (isActive ? "active" : "")}>
            {copy.navAbout}
          </NavLink>
          <button className={`chip ${live ? "on" : ""}`} onClick={() => setLive(!live)} type="button">
            {live ? copy.live : copy.paused}
          </button>
          <span className="chip">{snapsLabel(lang, snapshots.length)}</span>
          <button className="chip" type="button" onClick={() => setLang(lang === "ru" ? "en" : "ru")}>
            {copy.lang}
          </button>
        </nav>
      </header>
      <main className="page">{children}</main>
      <footer className="footer">{copy.footer}</footer>
    </div>
  );
}
