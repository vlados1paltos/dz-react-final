import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { TaskCategory } from "../types";

export default function DashboardPage() {
  const { state } = useApp();
  const [category, setCategory] = useState<TaskCategory>("product");
  const [memberFilter, setMemberFilter] = useState("all");

  const filtered = useMemo(() => {
    return state.tasks.filter((task) => {
      const categoryMatch = task.category === category;
      const memberMatch = memberFilter === "all" || task.assigneeId === memberFilter;
      return categoryMatch && memberMatch;
    });
  }, [state.tasks, category, memberFilter]);

  const completed = filtered.filter((task) => task.status === "done");
  const total = filtered.length;
  const done = completed.length;
  const progress = filtered.filter((task) => task.status === "progress").length;
  const review = filtered.filter((task) => task.status === "review").length;
  const todo = filtered.filter((task) => task.status === "todo").length;

  const points = [
    [0, 16],
    [25, 14],
    [50, 10],
    [75, Math.max(3, total - done + 2)],
    [100, Math.max(0, total - done)],
  ];
  const polyline = points.map(([x, y]) => `${x},${100 - y * 5}`).join(" ");

  return (
    <main className="page page--dashboard">
      <section className="page-heading">
        <div>
          <span className="eyebrow">Рабочий стол</span>
          <h1>{state.sprint.name}</h1>
          <p>{state.sprint.goal}</p>
        </div>
        <div className="date-chip">
          <span>{state.sprint.startDate}</span>
          <strong>→</strong>
          <span>{state.sprint.endDate}</span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Статистика спринта">
        <article className="stat-card"><span>Всего</span><strong>{total}</strong></article>
        <article className="stat-card"><span>К выполнению</span><strong>{todo}</strong></article>
        <article className="stat-card"><span>В работе</span><strong>{progress}</strong></article>
        <article className="stat-card"><span>На проверке</span><strong>{review}</strong></article>
        <article className="stat-card"><span>Готово</span><strong>{done}</strong></article>
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel__header panel__header--wrap">
            <div>
              <h2>Завершённые задачи</h2>
              <p>Product / Backlog и фильтр Only my issues</p>
            </div>
            <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
              <option value="all">Вся команда</option>
              {state.team.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
          </div>

          <div className="tabs" role="tablist" aria-label="Категория задач">
            <button className={category === "product" ? "is-active" : ""} onClick={() => setCategory("product")}>Product</button>
            <button className={category === "backlog" ? "is-active" : ""} onClick={() => setCategory("backlog")}>Backlog</button>
          </div>

          <div className="completed-list">
            {completed.length === 0 ? (
              <div className="empty-state">Нет завершённых задач по выбранному фильтру.</div>
            ) : completed.map((task) => (
              <div className="completed-row" key={task.id}>
                <div>
                  <strong>{task.id} · {task.title}</strong>
                  <span>{task.subtitle}</span>
                </div>
                <span className="badge badge--done">Done</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Burndown</h2>
              <p>Продвинутый уровень: визуализация прогресса</p>
            </div>
          </div>

          <div className="chart" role="img" aria-label="Burndown график спринта">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="0" y1="20" x2="100" y2="100" className="chart__ideal" />
              <polyline points={polyline} className="chart__actual" />
            </svg>
            <div className="chart__legend">
              <span><i className="legend-line legend-line--ideal" /> Идеальный темп</span>
              <span><i className="legend-line legend-line--actual" /> Фактический</span>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
