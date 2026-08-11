export type TaskStatus = "todo" | "progress" | "review" | "done";
export type TaskCategory = "product" | "backlog";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
}

export interface Task {
  id: string;
  title: string;
  subtitle: string;
  authorId: string;
  assigneeId: string;
  estimateHours: number;
  description: string;
  comments?: string;
  observerIds: string[];
  sprintTimeLimitHours?: number;
  status: TaskStatus;
  category: TaskCategory;
  createdAt: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  members: TeamMember[];
}

export interface AppState {
  tasks: Task[];
  sprint: Sprint;
  team: TeamMember[];
}
