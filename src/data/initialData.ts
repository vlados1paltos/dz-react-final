import { AppState } from "../types";

export const initialState: AppState = {
  team: [
    { id: "u1", name: "Анна Петрова", role: "Frontend developer", department: "Product" },
    { id: "u2", name: "Михаил Орлов", role: "Backend developer", department: "Platform" },
    { id: "u3", name: "Елена Смирнова", role: "QA engineer", department: "Quality" },
    { id: "u4", name: "Илья Волков", role: "Product manager", department: "Product" }
  ],
  sprint: {
    id: "sprint-17",
    name: "Sprint 17 — Checkout",
    goal: "Стабилизировать оформление заказа и подготовить релиз checkout v2.",
    startDate: "2026-08-04",
    endDate: "2026-08-18",
    durationDays: 14,
    members: [
      { id: "u1", name: "Анна Петрова", role: "Frontend developer", department: "Product" },
      { id: "u2", name: "Михаил Орлов", role: "Backend developer", department: "Platform" },
      { id: "u3", name: "Елена Смирнова", role: "QA engineer", department: "Quality" },
      { id: "u4", name: "Илья Волков", role: "Product manager", department: "Product" }
    ]
  },
  tasks: [
    {
      id: "FE-1842",
      title: "Исправить валидацию промокода",
      subtitle: "Checkout / Promotions",
      authorId: "u4",
      assigneeId: "u1",
      estimateHours: 6,
      description: "Исправить сценарий, при котором просроченный промокод остаётся применённым после повторного открытия корзины.",
      observerIds: ["u3"],
      status: "progress",
      category: "product",
      createdAt: "2026-08-05"
    },
    {
      id: "BE-2241",
      title: "Добавить логирование оплаты",
      subtitle: "Payments / Observability",
      authorId: "u4",
      assigneeId: "u2",
      estimateHours: 10,
      description: "Добавить техническое логирование ключевых переходов оплаты и сохранять идентификатор транзакции для поддержки.",
      observerIds: ["u1"],
      status: "review",
      category: "product",
      createdAt: "2026-08-05"
    },
    {
      id: "QA-3104",
      title: "Регресс checkout на планшете",
      subtitle: "Regression / Tablet",
      authorId: "u3",
      assigneeId: "u3",
      estimateHours: 5,
      description: "Проверить основные сценарии оформления заказа на планшетных разрешениях и зафиксировать визуальные регрессии.",
      observerIds: ["u1", "u4"],
      status: "todo",
      category: "product",
      createdAt: "2026-08-06"
    },
    {
      id: "FE-1811",
      title: "Адаптив блока доставки",
      subtitle: "Checkout / Delivery",
      authorId: "u4",
      assigneeId: "u1",
      estimateHours: 8,
      description: "Перестроить карточки способов доставки для планшета, сохранив читаемость стоимости и предполагаемой даты получения.",
      observerIds: ["u3"],
      status: "done",
      category: "product",
      createdAt: "2026-08-04"
    },
    {
      id: "PM-1012",
      title: "Уточнить правила возврата",
      subtitle: "Backlog / Policy",
      authorId: "u4",
      assigneeId: "u4",
      estimateHours: 4,
      description: "Согласовать с бизнесом правила отображения возврата средств и подготовить требования для следующего спринта.",
      observerIds: ["u1"],
      status: "done",
      category: "backlog",
      createdAt: "2026-08-01"
    },
    {
      id: "FE-1799",
      title: "Скелетон списка адресов",
      subtitle: "Backlog / UX",
      authorId: "u4",
      assigneeId: "u1",
      estimateHours: 7,
      description: "Добавить состояние загрузки для списка сохранённых адресов пользователя и проверить отсутствие скачков интерфейса.",
      observerIds: ["u3"],
      status: "todo",
      category: "backlog",
      createdAt: "2026-07-30"
    }
  ]
};
