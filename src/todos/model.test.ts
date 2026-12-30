import { describe, expect, it, vi } from "vitest";
import {
  addTodo, clearCompleted, deleteTodo, filterTodos, loadTodos,
  moveTodo, parseTodos, remainingText, saveTodos, storageKey, toggleTodo,
} from "./model";
import type { TodoList } from "../types/types";

const tasks: TodoList = [
  { id: 1, text: "A", completed: false },
  { id: 2, text: "B", completed: true },
  { id: 3, text: "C", completed: false },
];

const ids = (todos: TodoList) => todos.map((todo) => todo.id);

describe("todo model", () => {
  it("loads the sample tasks when storage is absent or invalid", () => {
    expect(parseTodos(null)).toHaveLength(6);
    for (const value of ["bad JSON", "null", "{}", '[{"id":1}]', JSON.stringify([tasks[0], tasks[0]])]) {
      expect(parseTodos(value)).toEqual(parseTodos(null));
    }
    expect(parseTodos("[]")).toEqual([]);
    expect(parseTodos(JSON.stringify(tasks))).toEqual(tasks);
  });

  it("trims new tasks, rejects whitespace and avoids duplicate IDs", () => {
    expect(addTodo(tasks, "   ")).toBe(tasks);
    const next = addTodo(tasks, "  New task  ", 3);
    expect(next.at(-1)).toEqual({ id: 4, text: "New task", completed: false });
    expect(tasks).toHaveLength(3);
  });

  it("toggles completeness and deletes or clears tasks independently", () => {
    expect(toggleTodo(tasks, 1)[0].completed).toBe(true);
    expect(toggleTodo(tasks, 2)[1].completed).toBe(false);
    expect(tasks[0].completed).toBe(false);
    expect(ids(deleteTodo(tasks, 1))).toEqual([2, 3]);
    expect(ids(clearCompleted(tasks))).toEqual([1, 3]);
  });

  it("filters and counts active tasks", () => {
    expect(ids(filterTodos(tasks, "all"))).toEqual([1, 2, 3]);
    expect(ids(filterTodos(tasks, "active"))).toEqual([1, 3]);
    expect(ids(filterTodos(tasks, "completed"))).toEqual([2]);
    expect(remainingText(tasks)).toBe("2 items left");
    expect(remainingText(tasks.slice(0, 2))).toBe("1 item left");
    expect(remainingText([])).toBe("0 items left");
  });

  it("moves tasks by ID in either direction, including through filtered items", () => {
    expect(ids(moveTodo(tasks, 1, 3))).toEqual([2, 3, 1]);
    expect(ids(moveTodo(tasks, 3, 1))).toEqual([3, 1, 2]);
    expect(moveTodo(tasks, 2, 2)).toBe(tasks);
    expect(moveTodo(tasks, 9, 2)).toBe(tasks);
    expect(ids(tasks)).toEqual([1, 2, 3]);
  });

  it("persists tasks using the existing storage key and handles blocked storage", () => {
    expect(saveTodos(tasks)).toBe(true);
    expect(localStorage.getItem(storageKey)).toBe(JSON.stringify(tasks));
    expect(loadTodos()).toEqual(tasks);
    const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    try {
      expect(loadTodos()).toHaveLength(6);
      expect(saveTodos(tasks)).toBe(false);
    } finally {
      get.mockRestore();
      set.mockRestore();
    }
  });
});
