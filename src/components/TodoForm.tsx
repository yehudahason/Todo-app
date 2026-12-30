import { useState } from "react";
import type { FormEvent, RefObject } from "react";
import { assetPath } from "../utils/assetPath";

interface Props {
  inputRef: RefObject<HTMLInputElement | null>;
  onAdd: (text: string) => void;
}

export default function TodoForm({ inputRef, onAdd }: Props) {
  const [value, setValue] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!value.trim()) {
      inputRef.current?.focus();
      return;
    }
    onAdd(value.trim());
    setValue("");
    inputRef.current?.focus();
  }

  return (
    <form className="input-form" onSubmit={handleSubmit}>
      <div className="circle" aria-hidden="true" />
      <label htmlFor="new-todo-input" className="sr-only">Create a new todo item</label>
      <input
        ref={inputRef}
        id="new-todo-input"
        name="new-todo-input"
        className="text-preset-1"
        type="text"
        placeholder="Create a new todo..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button className="add-button" type="submit" aria-label="Add task">
        <img src={assetPath("add.svg")} alt="" />
      </button>
    </form>
  );
}
