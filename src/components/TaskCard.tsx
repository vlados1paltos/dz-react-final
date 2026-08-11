import { Task, TaskStatus, TeamMember } from "../types";

const order: TaskStatus[] = ["todo", "progress", "review", "done"];

interface Props {
  task: Task;
  team: TeamMember[];
  onMove: (taskId: string, status: TaskStatus) => void;
  onDragStart?: (taskId: string) => void;
}

export default function TaskCard({ task, team, onMove, onDragStart }: Props) {
  const assignee = team.find((member) => member.id === task.assigneeId);
  const index = order.indexOf(task.status);
  const previous = order[index - 1];
  const next = order[index + 1];

  return (
    <article
      className="task-card"
      draggable
      onDragStart={() => onDragStart?.(task.id)}
      tabIndex={0}
    >
      <div className="task-card__top">
        <span className="task-card__id">{task.id}</span>
        <span className={`badge badge--${task.status}`}>{task.estimateHours} ч</span>
      </div>
      <h3>{task.title}</h3>
      <p>{task.subtitle}</p>
      <div className="task-card__footer">
        <span>{assignee?.name ?? "Без исполнителя"}</span>
        <div className="task-card__moves" aria-label="Перемещение задачи">
          <button
            type="button"
            disabled={!previous}
            onClick={() => previous && onMove(task.id, previous)}
            aria-label="Переместить назад"
          >
            ←
          </button>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onMove(task.id, next)}
            aria-label="Переместить вперёд"
          >
            →
          </button>
        </div>
      </div>
    </article>
  );
}
