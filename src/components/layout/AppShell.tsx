import { NavLink, Outlet } from "react-router-dom";
import { useApp } from "../../context/AppContext";

export default function AppShell() {
  const { resetDemo } = useApp();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__logo">SB</span>
          <div>
            <strong>SprintBoard</strong>
            <small>React итоговый проект</small>
          </div>
        </div>

        <nav className="topbar__nav" aria-label="Главная навигация">
          <NavLink end to="/">Рабочий стол</NavLink>
          <NavLink to="/sprint">Активный спринт</NavLink>
          <NavLink to="/admin">Администратор</NavLink>
        </nav>

        <button className="button button--ghost" type="button" onClick={resetDemo}>
          Сбросить демо
        </button>
      </header>

      <Outlet />
    </div>
  );
}
