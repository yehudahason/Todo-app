import type { FilterType, TodoItem, TodoList } from "../types/types";

export const storageKey = "tasks";

const initialTodos: TodoList = [
  { id: 1, text: "Complete online JavaScript course", completed: true },
  { id: 2, text: "Jog around the park 3x", completed: false },
  { id: 3, text: "10 minutes meditation", completed: false },
  { id: 4, text: "Read for 1 hour", completed: false },
  { id: 5, text: "Pick up groceries", completed: false },
  { id: 6, text: "Complete Todo App on Frontend Mentor", completed: false },
];

function isTodo(value: unknown): value is TodoItem {
  if (typeof value !== "object" || value === null) return false;
  const { id, text, completed } = value as Partial<TodoItem>;
  return Number.isSafeInteger(id) && typeof text === "string" &&
    text.trim().length > 0 && typeof completed === "boolean";
}

export function parseTodos(raw: string | null): TodoList {
  if (raw !== null) {
    try {
      const data: unknown = JSON.parse(raw);
      if (Array.isArray(data) && data.every(isTodo) &&
          new Set(data.map((todo) => todo.id)).size === data.length) {
        return data;
      }
    } catch {
      // Fall back to the sample list when persisted JSON is invalid.
    }
  }
  return initialTodos.map((todo) => ({ ...todo }));
}

export function loadTodos(): TodoList {
  try {
    return parseTodos(localStorage.getItem(storageKey));
  } catch {
    return parseTodos(null);
  }
}

export function saveTodos(todos: TodoList): boolean {
  try {
    localStorage.setItem(storageKey, JSON.stringify(todos));
    return true;
  } catch {
    return false;
  }
}

export function filterTodos(todos: TodoList, filter: FilterType): TodoList {
  return todos.filter((todo) => filter === "all" || todo.completed === (filter === "completed"));
}

export function addTodo(todos: TodoList, text: string, now = Date.now()): TodoList {
  const trimmed = text.trim();
  if (!trimmed) return todos;
  let id = now;
  const ids = new Set(todos.map((todo) => todo.id));
  while (ids.has(id)) id++;
  return [...todos, { id, text: trimmed, completed: false }];
}

export function toggleTodo(todos: TodoList, id: number): TodoList {
  return todos.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
}

export function deleteTodo(todos: TodoList, id: number): TodoList {
  return todos.filter((todo) => todo.id !== id);
}

export function clearCompleted(todos: TodoList): TodoList {
  return todos.filter((todo) => !todo.completed);
}

// Both drag-and-drop and the move buttons use IDs in the full list. This
// preserves the original drag behavior even when some tasks are filtered out.
export function moveTodo(todos: TodoList, sourceId: number, targetId: number): TodoList {
  const from = todos.findIndex((todo) => todo.id === sourceId);
  const to = todos.findIndex((todo) => todo.id === targetId);
  if (from < 0 || to < 0 || from === to) return todos;
  const result = [...todos];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
}

export function remainingText(todos: TodoList): string {
  const count = todos.filter((todo) => !todo.completed).length;
  return `${count} ${count === 1 ? "item" : "items"} left`;
}
