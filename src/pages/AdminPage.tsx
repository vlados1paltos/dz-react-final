import { FormEvent, useMemo, useState } from "react";
import { SelectField, TextAreaField, TextField } from "../components/ui/FormFields";
import { useApp } from "../context/AppContext";
import { Sprint, Task, TeamMember } from "../types";

type AdminTab = "task" | "sprint";

interface TaskFormState {
  title: string;
  subtitle: string;
  authorId: string;
  assigneeId: string;
  estimateHours: string;
  description: string;
  comments: string;
  observerIds: string[];
  sprintTimeLimitHours: string;
}

interface SprintFormState {
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
}

interface ParticipantFormState {
  name: string;
  role: string;
  department: string;
}

const emptyTaskForm: TaskFormState = {
  title: "",
  subtitle: "",
  authorId: "",
  assigneeId: "",
  estimateHours: "",
  description: "",
  comments: "",
  observerIds: [],
  sprintTimeLimitHours: "",
};

const emptySprintForm: SprintFormState = {
  name: "",
  goal: "",
  startDate: "",
  endDate: "",
};

const emptyParticipantForm: ParticipantFormState = {
  name: "",
  role: "",
  department: "",
};

function hoursToDisplay(hours: number) {
  if (!hours || hours <= 8) return `${hours || 0} ч`;
  const days = Math.floor(hours / 8);
  const rest = hours % 8;
  return rest ? `${days} д ${rest} ч` : `${days} д`;
}

function remainingSprintHours(endDate: string) {
  const end = new Date(`${endDate}T23:59:59`).getTime();
  const diff = Math.max(0, end - Date.now());
  return Math.floor(diff / (1000 * 60 * 60));
}

function generateTaskId(existingIds: string[]) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let id = "";
  do {
    const prefix =
      alphabet[Math.floor(Math.random() * alphabet.length)] +
      alphabet[Math.floor(Math.random() * alphabet.length)];
    const number = Math.floor(1000 + Math.random() * 9000);
    id = `${prefix}-${number}`;
  } while (existingIds.includes(id));
  return id;
}

export default function AdminPage() {
  const { state, addTask, createSprint } = useApp();
  const [tab, setTab] = useState<AdminTab>("task");
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm);
  const [taskErrors, setTaskErrors] = useState<Record<string, string>>({});
  const [taskSuccess, setTaskSuccess] = useState("");

  const [sprintForm, setSprintForm] = useState<SprintFormState>(emptySprintForm);
  const [participants, setParticipants] = useState<TeamMember[]>([]);
  const [sprintErrors, setSprintErrors] = useState<Record<string, string>>({});
  const [sprintSuccess, setSprintSuccess] = useState("");

  const [participantModalOpen, setParticipantModalOpen] = useState(false);
  const [participantForm, setParticipantForm] = useState<ParticipantFormState>(emptyParticipantForm);
  const [participantError, setParticipantError] = useState("");

  const memberOptions = [
    { value: "", label: "Выберите участника" },
    ...state.team.map((member) => ({ value: member.id, label: member.name })),
  ];

  const estimateNumber = Number(taskForm.estimateHours || 0);
  const remainingHours = remainingSprintHours(state.sprint.endDate);

  const sprintDuration = useMemo(() => {
    if (!sprintForm.startDate || !sprintForm.endDate) return 0;
    const start = new Date(`${sprintForm.startDate}T00:00:00`).getTime();
    const end = new Date(`${sprintForm.endDate}T00:00:00`).getTime();
    if (end <= start) return 0;
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }, [sprintForm.startDate, sprintForm.endDate]);

  function updateTask<K extends keyof TaskFormState>(key: K, value: TaskFormState[K]) {
    setTaskForm((previous) => ({ ...previous, [key]: value }));
    setTaskErrors((previous) => ({ ...previous, [key]: "" }));
    setTaskSuccess("");
  }

  function validateTask() {
    const errors: Record<string, string> = {};
    if (!taskForm.title.trim()) errors.title = "Введите заголовок.";
    if (!taskForm.subtitle.trim()) errors.subtitle = "Введите подзаголовок.";
    if (!taskForm.authorId) errors.authorId = "Выберите автора.";
    if (!taskForm.assigneeId) errors.assigneeId = "Выберите исполнителя.";
    if (!estimateNumber || estimateNumber <= 0) errors.estimateHours = "Укажите время больше нуля.";
    if (taskForm.description.trim().length < 40) errors.description = "Описание должно содержать минимум 40 символов.";
    if (taskForm.comments.trim() && taskForm.comments.trim().length < 40) {
      errors.comments = "Если комментарий заполнен, в нём должно быть минимум 40 символов.";
    }
    const limit = Number(taskForm.sprintTimeLimitHours || 0);
    if (limit < 0) errors.sprintTimeLimitHours = "Время не может быть отрицательным.";
    if (limit > remainingHours) {
      errors.sprintTimeLimitHours = `До конца спринта осталось около ${remainingHours} ч. Укажите меньшее значение.`;
    }
    return errors;
  }

  function submitTask(event: FormEvent) {
    event.preventDefault();
    const errors = validateTask();
    setTaskErrors(errors);
    setTaskSuccess("");
    if (Object.keys(errors).length > 0) return;

    const id = generateTaskId(state.tasks.map((task) => task.id));
    const task: Task = {
      id,
      title: taskForm.title.trim(),
      subtitle: taskForm.subtitle.trim(),
      authorId: taskForm.authorId,
      assigneeId: taskForm.assigneeId,
      estimateHours: estimateNumber,
      description: taskForm.description.trim(),
      comments: taskForm.comments.trim() || undefined,
      observerIds: taskForm.observerIds,
      sprintTimeLimitHours: taskForm.sprintTimeLimitHours ? Number(taskForm.sprintTimeLimitHours) : undefined,
      status: "todo",
      category: "backlog",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    addTask(task);
    setTaskForm(emptyTaskForm);
    setTaskErrors({});
    setTaskSuccess(`Задача ${id} создана и добавлена в Backlog. Форма очищена.`);
  }

  function validateSprint() {
    const errors: Record<string, string> = {};
    if (!sprintForm.name.trim()) errors.name = "Введите имя спринта.";
    if (!sprintForm.goal.trim()) errors.goal = "Введите цель спринта.";
    if (!sprintForm.startDate) errors.startDate = "Укажите дату начала.";
    if (!sprintForm.endDate) errors.endDate = "Укажите дату окончания.";
    if (sprintForm.startDate && sprintForm.endDate && sprintDuration <= 0) {
      errors.endDate = "Дата окончания должна быть позже даты начала.";
    }
    if (participants.length === 0) errors.participants = "Добавьте хотя бы одного участника.";
    return errors;
  }

  function submitSprint(event: FormEvent) {
    event.preventDefault();
    const errors = validateSprint();
    setSprintErrors(errors);
    setSprintSuccess("");
    if (Object.keys(errors).length > 0) return;

    const sprint: Sprint = {
      id: `sprint-${Date.now()}`,
      name: sprintForm.name.trim(),
      goal: sprintForm.goal.trim(),
      startDate: sprintForm.startDate,
      endDate: sprintForm.endDate,
      durationDays: sprintDuration,
      members: participants,
    };

    createSprint(sprint);
    setSprintForm(emptySprintForm);
    setParticipants([]);
    setSprintErrors({});
    setSprintSuccess("Новый спринт создан. Поля формы очищены.");
  }

  function addParticipant() {
    if (!participantForm.name.trim() || !participantForm.role.trim() || !participantForm.department.trim()) {
      setParticipantError("Заполните ФИО, должность и подразделение.");
      return;
    }

    const participant: TeamMember = {
      id: `member-${Date.now()}`,
      name: participantForm.name.trim(),
      role: participantForm.role.trim(),
      department: participantForm.department.trim(),
    };

    setParticipants((previous) => [...previous, participant]);
    setParticipantForm(emptyParticipantForm);
    setParticipantError("");
    setParticipantModalOpen(false);
    setSprintErrors((previous) => ({ ...previous, participants: "" }));
  }

  return (
    <main className="page">
      <section className="page-heading page-heading--compact">
        <div>
          <span className="eyebrow">Панель администратора</span>
          <h1>Создание задач и спринтов</h1>
          <p>Переиспользуемые поля, controlled state и валидация всех форм.</p>
        </div>
      </section>

      <div className="admin-tabs">
        <button className={tab === "task" ? "is-active" : ""} onClick={() => setTab("task")}>Создать задачу</button>
        <button className={tab === "sprint" ? "is-active" : ""} onClick={() => setTab("sprint")}>Создать спринт</button>
      </div>

      {tab === "task" ? (
        <form className="admin-form panel" onSubmit={submitTask} noValidate>
          <div className="panel__header">
            <div>
              <h2>Новая задача</h2>
              <p>ID будет сгенерирован автоматически в формате XX-1234.</p>
            </div>
          </div>

          <div className="form-grid">
            <TextField label="Заголовок *" value={taskForm.title} onChange={(v) => updateTask("title", v)} error={taskErrors.title} placeholder="Например: Обновить checkout" />
            <TextField label="Подзаголовок *" value={taskForm.subtitle} onChange={(v) => updateTask("subtitle", v)} error={taskErrors.subtitle} placeholder="Раздел / короткий контекст" />
            <SelectField label="Автор *" value={taskForm.authorId} onChange={(v) => updateTask("authorId", v)} options={memberOptions} error={taskErrors.authorId} />
            <SelectField label="Исполнитель *" value={taskForm.assigneeId} onChange={(v) => updateTask("assigneeId", v)} options={memberOptions} error={taskErrors.assigneeId} />
            <TextField
              label="Время выполнения, часы *"
              value={taskForm.estimateHours}
              onChange={(v) => updateTask("estimateHours", v)}
              type="number"
              min={1}
              error={taskErrors.estimateHours}
              hint={`Отображение: ${hoursToDisplay(estimateNumber)}`}
            />
            <TextField
              label="Время до конца спринта, часы"
              value={taskForm.sprintTimeLimitHours}
              onChange={(v) => updateTask("sprintTimeLimitHours", v)}
              type="number"
              min={0}
              max={remainingHours}
              error={taskErrors.sprintTimeLimitHours}
              hint={`До конца текущего спринта осталось примерно ${remainingHours} ч.`}
            />
          </div>

          <TextAreaField
            label="Описание задачи *"
            value={taskForm.description}
            onChange={(v) => updateTask("description", v)}
            error={taskErrors.description}
            hint={`${taskForm.description.trim().length}/40 минимум`}
            placeholder="Опишите задачу, ожидаемый результат и важные ограничения..."
          />

          <TextAreaField
            label="Дополнительный комментарий"
            value={taskForm.comments}
            onChange={(v) => updateTask("comments", v)}
            error={taskErrors.comments}
            hint="Необязательно. Если заполнено — минимум 40 символов."
          />

          <fieldset className="observer-fieldset">
            <legend>Наблюдатели</legend>
            <div className="observer-grid">
              {state.team.map((member) => {
                const checked = taskForm.observerIds.includes(member.id);
                return (
                  <label key={member.id} className="check-row">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? taskForm.observerIds.filter((id) => id !== member.id)
                          : [...taskForm.observerIds, member.id];
                        updateTask("observerIds", next);
                      }}
                    />
                    <span>{member.name}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {taskSuccess && <div className="notice notice--success">{taskSuccess}</div>}
          <button className="button" type="submit">Создать задачу</button>
        </form>
      ) : (
        <form className="admin-form panel" onSubmit={submitSprint} noValidate>
          <div className="panel__header">
            <div>
              <h2>Новый спринт</h2>
              <p>Длительность рассчитывается автоматически из дат.</p>
            </div>
          </div>

          <div className="form-grid">
            <TextField label="Имя спринта *" value={sprintForm.name} onChange={(v) => setSprintForm((p) => ({ ...p, name: v }))} error={sprintErrors.name} placeholder="Sprint 18 — Delivery" />
            <TextField label="Цель спринта *" value={sprintForm.goal} onChange={(v) => setSprintForm((p) => ({ ...p, goal: v }))} error={sprintErrors.goal} placeholder="Краткая измеримая цель" />
            <TextField label="Дата начала *" value={sprintForm.startDate} onChange={(v) => setSprintForm((p) => ({ ...p, startDate: v }))} type="date" error={sprintErrors.startDate} />
            <TextField label="Дата окончания *" value={sprintForm.endDate} onChange={(v) => setSprintForm((p) => ({ ...p, endDate: v }))} type="date" error={sprintErrors.endDate} />
            <TextField label="Длительность" value={sprintDuration ? `${sprintDuration} дней` : "Рассчитается после выбора дат"} onChange={() => undefined} readOnly />
          </div>

          <div className="participants-block">
            <div className="participants-block__header">
              <div>
                <h3>Участники</h3>
                <p>ФИО, должность и подразделение.</p>
              </div>
              <button className="button button--secondary" type="button" onClick={() => setParticipantModalOpen(true)}>Добавить участника</button>
            </div>
            {sprintErrors.participants && <span className="field__error">{sprintErrors.participants}</span>}
            <div className="participants-list">
              {participants.length === 0 ? (
                <div className="empty-state">Участники ещё не добавлены.</div>
              ) : participants.map((member) => (
                <div className="participant-row" key={member.id}>
                  <strong>{member.name}</strong>
                  <span>{member.role}</span>
                  <span>{member.department}</span>
                </div>
              ))}
            </div>
          </div>

          {sprintSuccess && <div className="notice notice--success">{sprintSuccess}</div>}
          <button className="button" type="submit">Создать спринт</button>
        </form>
      )}

      {participantModalOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="participant-title">
          <div className="modal__content">
            <div className="modal__header">
              <div>
                <span className="eyebrow">Участник спринта</span>
                <h2 id="participant-title">Добавить участника</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setParticipantModalOpen(false)} aria-label="Закрыть">×</button>
            </div>
            <TextField label="ФИО *" value={participantForm.name} onChange={(v) => setParticipantForm((p) => ({ ...p, name: v }))} />
            <TextField label="Должность *" value={participantForm.role} onChange={(v) => setParticipantForm((p) => ({ ...p, role: v }))} />
            <TextField label="Подразделение *" value={participantForm.department} onChange={(v) => setParticipantForm((p) => ({ ...p, department: v }))} />
            {participantError && <div className="notice notice--error">{participantError}</div>}
            <div className="modal__actions">
              <button className="button button--ghost" type="button" onClick={() => setParticipantModalOpen(false)}>Отмена</button>
              <button className="button" type="button" onClick={addParticipant}>Добавить</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
