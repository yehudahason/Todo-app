import type { DragEvent } from "react";
import type { TodoItem } from "../types/types";
import { assetPath } from "../utils/assetPath";

interface Props {
  todo: TodoItem;
  dragging: boolean;
  showMoveButtons: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onMove: (direction: -1 | 1) => void;
  onDragStart: (event: DragEvent<HTMLLIElement>) => void;
  onDragOver: (event: DragEvent<HTMLLIElement>) => void;
  onDragEnd: () => void;
}

export default function TodoRow({
  todo, dragging, showMoveButtons, canMoveUp, canMoveDown,
  onToggle, onDelete, onMove, onDragStart, onDragOver, onDragEnd,
}: Props) {
  return (
    <li
      className={`todo-item${dragging ? " dragging" : ""}${showMoveButtons ? " reorder-mode" : ""}`}
      data-todo-id={todo.id}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={(event) => event.preventDefault()}
      onDragEnd={onDragEnd}
    >
      <button
        className="toggle-button"
        type="button"
        role="checkbox"
        aria-checked={todo.completed}
        aria-label={todo.text}
        onClick={onToggle}
      >
        {todo.completed && (
          <span className="icon" aria-hidden="true">
            <img src={assetPath("icon-check.svg")} alt="" />
          </span>
        )}
      </button>
      <span className={`task text-preset-1${todo.completed ? " completed" : ""}`} aria-hidden="true">
        {todo.text}
      </span>
      <button className="delete-button" type="button" onClick={onDelete} aria-label={`Delete ${todo.text}`}>
        <img src={assetPath("icon-cross.svg")} alt="" />
      </button>
      {showMoveButtons && (
        <div className="move-controls" role="group" aria-label={`Reorder ${todo.text}`}>
          <button type="button" className="move-up text-preset-2-bold" aria-label={`Move ${todo.text} up`}
            aria-disabled={!canMoveUp} onClick={() => canMoveUp && onMove(-1)}>
            ↑ Move up
          </button>
          <button type="button" className="move-down text-preset-2-bold" aria-label={`Move ${todo.text} down`}
            aria-disabled={!canMoveDown} onClick={() => canMoveDown && onMove(1)}>
            ↓ Move down
          </button>
        </div>
      )}
    </li>
  );
}
