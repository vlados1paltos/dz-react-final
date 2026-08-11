import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useReducer,
} from "react";
import { initialState } from "../data/initialData";
import { AppState, Sprint, Task, TaskStatus } from "../types";

type Action =
  | { type: "ADD_TASK"; payload: Task }
  | { type: "MOVE_TASK"; payload: { taskId: string; status: TaskStatus } }
  | { type: "CREATE_SPRINT"; payload: Sprint }
  | { type: "RESET_DEMO" };

interface AppContextValue {
  state: AppState;
  addTask: (task: Task) => void;
  moveTask: (taskId: string, status: TaskStatus) => void;
  createSprint: (sprint: Sprint) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = "sprintboard-state-v1";

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_TASK":
      return { ...state, tasks: [action.payload, ...state.tasks] };

    case "MOVE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.taskId
            ? { ...task, status: action.payload.status }
            : task,
        ),
      };

    case "CREATE_SPRINT":
      return {
        ...state,
        sprint: action.payload,
        team: action.payload.members,
      };

    case "RESET_DEMO":
      return initialState;

    default:
      return state;
  }
}

function loadInitialState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as AppState) : initialState;
  } catch {
    return initialState;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value: AppContextValue = {
    state,
    addTask: (task) => dispatch({ type: "ADD_TASK", payload: task }),
    moveTask: (taskId, status) =>
      dispatch({ type: "MOVE_TASK", payload: { taskId, status } }),
    createSprint: (sprint) => dispatch({ type: "CREATE_SPRINT", payload: sprint }),
    resetDemo: () => dispatch({ type: "RESET_DEMO" }),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp должен использоваться внутри AppProvider");
  }

  return context;
}
