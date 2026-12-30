export interface TodoItem {
  id: number;
  text: string;
  completed: boolean;
}

export type TodoList = TodoItem[];
export type FilterType = "all" | "active" | "completed";
