import { useMemo, useState } from "react";
import TaskCard from "../components/TaskCard";
import { useApp } from "../context/AppContext";
import { TaskStatus } from "../types";

const columns: Array<{ status: TaskStatus; title: string }> = [
  { status: "todo", title: "К выполнению" },
  { status: "progress", title: "В работе" },
  { status: "review", title: "Проверка" },
  { status: "done", title: "Готово" },
];

export default function SprintPage() {
  const { state, moveTask } = useApp();
  const [memberFilter, setMemberFilter] = useState("all");
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const tasks = useMemo(() => {
    return state.tasks.filter((task) => {
      const activeSprintTask = task.category === "product";
      const memberMatch = memberFilter === "all" || task.assigneeId === memberFilter;
      return activeSprintTask && memberMatch;
    });
  }, [state.tasks, memberFilter]);

  function handleDrop(status: TaskStatus) {
    if (dragTaskId) {
      moveTask(dragTaskId, status);
      setDragTaskId(null);
    }
  }

  return (
    <main className="page">
      <section className="page-heading page-heading--compact">
        <div>
          <span className="eyebrow">Активный спринт</span>
          <h1>{state.sprint.name}</h1>
          <p>Перетаскивайте задачи между колонками или используйте стрелки на карточке.</p>
        </div>
        <label className="compact-filter">
          <span>Участник</span>
          <select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
            <option value="all">Вся команда</option>
            {state.team.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="kanban" aria-label="Kanban доска">
        {columns.map((column) => {
          const columnTasks = tasks.filter((task) => task.status === column.status);

          return (
            <div
              className={`kanban-column kanban-column--${column.status}`}
              key={column.status}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleDrop(column.status)}
            >
              <div className="kanban-column__header">
                <h2>{column.title}</h2>
                <span>{columnTasks.length}</span>
              </div>

              <div className="kanban-column__body">
                {columnTasks.length === 0 && (
                  <div className="drop-zone">Перетащите задачу сюда</div>
                )}
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    team={state.team}
                    onMove={moveTask}
                    onDragStart={setDragTaskId}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}
