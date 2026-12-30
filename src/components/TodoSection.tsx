import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DragEvent } from "react";
import type { FilterType, TodoItem } from "../types/types";
import {
  addTodo, clearCompleted, deleteTodo, filterTodos, loadTodos,
  moveTodo, remainingText, saveTodos, toggleTodo,
} from "../todos/model";
import TodoForm from "./TodoForm";
import TodoRow from "./TodoRow";
import TodoFilters from "./TodoFilters";

type FocusTarget = { id: number; selector: string } | "input" | "first-move";

export default function TodoSection() {
  const [todos, setTodos] = useState(loadTodos);
  const [filter, setFilter] = useState<FilterType>("all");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [showMoveButtons, setShowMoveButtons] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [storageError, setStorageError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const focusRequest = useRef<FocusTarget | null>(null);
  const dragIdRef = useRef<number | null>(null);

  const visibleTodos = filterTodos(todos, filter);

  useEffect(() => {
    // The app remains usable when storage is blocked or full.
    const saved = saveTodos(todos);
    const timer = window.setTimeout(() => setStorageError(!saved), 0);
    return () => window.clearTimeout(timer);
  }, [todos]);

  useLayoutEffect(() => {
    const request = focusRequest.current;
    if (!request) return;
    focusRequest.current = null;
    if (request === "input") {
      inputRef.current?.focus();
    } else if (request === "first-move") {
      listRef.current?.querySelector<HTMLButtonElement>(".move-down:not([aria-disabled='true']), .move-up:not([aria-disabled='true'])")?.focus();
    } else {
      const target = listRef.current?.querySelector<HTMLButtonElement>(`[data-todo-id="${request.id}"] ${request.selector}`);
      (target ?? inputRef.current)?.focus();
    }
  }, [todos, showMoveButtons]);

  function focusAfterRemoval(index: number, nextVisible: TodoItem[], selector: string) {
    const next = nextVisible[index] ?? nextVisible[index - 1];
    focusRequest.current = next ? { id: next.id, selector } : "input";
  }

  function handleAdd(text: string) {
    const next = addTodo(todos, text);
    setTodos(next);
    setAnnouncement(`Added ${text}. ${remainingText(next)}.${filter === "completed" ? " New tasks appear in All or Active." : ""}`);
  }

  function handleToggle(todo: TodoItem, index: number) {
    const next = toggleTodo(todos, todo.id);
    if (filter !== "all") focusAfterRemoval(index, filterTodos(next, filter), ".toggle-button");
    setTodos(next);
    setAnnouncement(`${todo.text} marked ${todo.completed ? "active" : "completed"}. ${remainingText(next)}.`);
  }

  function handleDelete(todo: TodoItem, index: number) {
    const next = deleteTodo(todos, todo.id);
    focusAfterRemoval(index, filterTodos(next, filter), ".delete-button");
    setTodos(next);
    setAnnouncement(`Deleted ${todo.text}. ${remainingText(next)}.`);
  }

  function handleClear() {
    const next = clearCompleted(todos);
    const removed = todos.length - next.length;
    setTodos(next);
    setAnnouncement(removed ? `Cleared ${removed} completed ${removed === 1 ? "task" : "tasks"}. ${remainingText(next)}.` : "No completed tasks to clear.");
  }

  function handleFilter(next: FilterType) {
    setFilter(next);
    const count = filterTodos(todos, next).length;
    setAnnouncement(`Showing ${count} ${next === "all" ? "" : `${next} `}${count === 1 ? "task" : "tasks"}.`);
  }

  function announceMove(id: number, list: TodoItem[]) {
    const index = list.findIndex((todo) => todo.id === id);
    if (index >= 0) setAnnouncement(`Moved ${list[index].text} to position ${index + 1} of ${list.length}.`);
  }

  function handleMove(todo: TodoItem, index: number, direction: -1 | 1) {
    const target = visibleTodos[index + direction];
    if (!target) return;
    const next = moveTodo(todos, todo.id, target.id);
    focusRequest.current = { id: todo.id, selector: direction === -1 ? ".move-up" : ".move-down" };
    setTodos(next);
    announceMove(todo.id, filterTodos(next, filter));
  }

  function handleDragStart(event: DragEvent<HTMLLIElement>, id: number) {
    dragIdRef.current = id;
    setDraggedId(id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(id));
  }

  function handleDragOver(event: DragEvent<HTMLLIElement>, targetId: number) {
    const sourceId = dragIdRef.current;
    if (sourceId === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (sourceId !== targetId) setTodos((current) => moveTodo(current, sourceId, targetId));
  }

  function handleDragEnd() {
    if (dragIdRef.current !== null) announceMove(dragIdRef.current, visibleTodos);
    dragIdRef.current = null;
    setDraggedId(null);
  }

  function toggleMoveButtons() {
    if (!showMoveButtons && visibleTodos.length > 1) focusRequest.current = "first-move";
    setShowMoveButtons(!showMoveButtons);
    setAnnouncement(showMoveButtons ? "Move buttons hidden." : "Move buttons shown. Use Move up or Move down to reorder tasks.");
  }

  return (
    <section className="todo-section" aria-label="Todo tasks">
      <TodoForm inputRef={inputRef} onAdd={handleAdd} />
      <div>
        <ul ref={listRef} id="todo-list" className="todo-list" role="list" aria-label="Tasks list">
          {visibleTodos.map((todo, index) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              dragging={draggedId === todo.id}
              showMoveButtons={showMoveButtons}
              canMoveUp={index > 0}
              canMoveDown={index < visibleTodos.length - 1}
              onToggle={() => handleToggle(todo, index)}
              onDelete={() => handleDelete(todo, index)}
              onMove={(direction) => handleMove(todo, index, direction)}
              onDragStart={(event) => handleDragStart(event, todo.id)}
              onDragOver={(event) => handleDragOver(event, todo.id)}
              onDragEnd={handleDragEnd}
            />
          ))}
        </ul>
        {visibleTodos.length === 0 && <span className="sr-only">No {filter === "all" ? "" : `${filter} `}tasks.</span>}
      </div>
      <TodoFilters filter={filter} remaining={remainingText(todos)} onFilter={handleFilter} onClear={handleClear} />
      <p className="reorder-help text-preset-2-regular">
        Drag and drop to reorder list or{" "}
        <button type="button" className="reorder-toggle" aria-expanded={showMoveButtons} aria-controls="todo-list" onClick={toggleMoveButtons}>
          {showMoveButtons ? "hide move buttons" : "use move buttons"}
        </button>
      </p>
      <div role="status" aria-atomic="true" className="sr-only">{announcement}</div>
      {storageError && <p className="storage-warning text-preset-2-regular" role="alert">Tasks cannot be saved to this browser. Changes may be lost when you reload.</p>}
    </section>
  );
}
