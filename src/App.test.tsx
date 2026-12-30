import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

const tasks = [
  { id: 1, text: "Learn React", completed: false },
  { id: 2, text: "Read a book", completed: true },
  { id: 3, text: "Go for a walk", completed: false },
];

const taskNames = () => within(screen.getByRole("list", { name: "Tasks list" })).queryAllByRole("checkbox")
  .map((button) => button.getAttribute("aria-label"));

const button = (name: string) => screen.getByRole("button", { name });
const checkbox = (name: string) => screen.getByRole("checkbox", { name });
const input = () => screen.getByRole("textbox", { name: "Create a new todo item" });

beforeEach(() => localStorage.setItem("tasks", JSON.stringify(tasks)));

describe("accessible Todo app", () => {
  it("keeps the initial dark theme and toggles it with a named button", () => {
    render(<App />);
    expect(document.body).toHaveClass("dark");
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "TODO", level: 1 })).toBeInTheDocument();
    fireEvent.click(button("Switch to light theme"));
    expect(document.body).not.toHaveClass("dark");
    expect(button("Switch to dark theme")).toBeInTheDocument();
  });

  it("adds tasks through form submission and the add button, trims input and persists", () => {
    render(<App />);
    fireEvent.change(input(), { target: { value: "  New task  " } });
    fireEvent.submit(input().closest("form")!);
    expect(checkbox("New task")).not.toBeChecked();
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Added New task. 3 items left.");
    fireEvent.change(input(), { target: { value: "Second task" } });
    fireEvent.click(button("Add task"));
    expect(checkbox("Second task")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("tasks")!)).toHaveLength(5);
    fireEvent.change(input(), { target: { value: " " } });
    fireEvent.click(button("Add task"));
    expect(taskNames()).toHaveLength(5);
  });

  it("exposes completion and filter states and restores focus when a task disappears", () => {
    render(<App />);
    expect(checkbox("Read a book")).toBeChecked();
    expect(button("All")).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(button("Active"));
    expect(button("Active")).toHaveAttribute("aria-pressed", "true");
    expect(button("All")).toHaveAttribute("aria-pressed", "false");
    expect(taskNames()).toEqual(["Learn React", "Go for a walk"]);
    fireEvent.click(checkbox("Learn React"));
    expect(checkbox("Go for a walk")).toHaveFocus();
    fireEvent.click(checkbox("Go for a walk"));
    expect(input()).toHaveFocus();
    expect(taskNames()).toEqual([]);
    expect(screen.getByRole("status")).toHaveTextContent("0 items left");
    fireEvent.click(button("Completed"));
    expect(taskNames()).toHaveLength(3);
    expect(checkbox("Learn React")).toBeChecked();
  });

  it("gives delete controls distinct names and focuses the nearest remaining item", () => {
    render(<App />);
    fireEvent.click(button("Delete Read a book"));
    expect(button("Delete Go for a walk")).toHaveFocus();
    fireEvent.click(button("Delete Go for a walk"));
    expect(button("Delete Learn React")).toHaveFocus();
    fireEvent.click(button("Delete Learn React"));
    expect(input()).toHaveFocus();
    expect(taskNames()).toEqual([]);
  });

  it("clears completed tasks and announces the outcome", () => {
    const { unmount } = render(<App />);
    const clear = button("Clear Completed");
    clear.focus();
    fireEvent.click(clear);
    expect(taskNames()).toEqual(["Learn React", "Go for a walk"]);
    expect(clear).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Cleared 1 completed task.");
    fireEvent.click(clear);
    expect(screen.getByRole("status")).toHaveTextContent("No completed tasks to clear.");
    unmount();
    render(<App />);
    expect(taskNames()).toEqual(["Learn React", "Go for a walk"]);
  });

  it("supports reordering filtered tasks without dragging and retains focus at boundaries", () => {
    render(<App />);
    fireEvent.click(button("Active"));
    fireEvent.click(button("use move buttons"));
    expect(button("hide move buttons")).toHaveAttribute("aria-expanded", "true");
    expect(button("Move Learn React down")).toHaveFocus();
    const down = button("Move Learn React down");
    fireEvent.click(down);
    expect(taskNames()).toEqual(["Go for a walk", "Learn React"]);
    expect(down).toHaveFocus();
    expect(down).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Moved Learn React to position 2 of 2.");
    fireEvent.click(down);
    expect(taskNames()).toEqual(["Go for a walk", "Learn React"]);
    fireEvent.click(button("All"));
    expect(taskNames()).toEqual(["Read a book", "Go for a walk", "Learn React"]);
    fireEvent.click(button("hide move buttons"));
    expect(screen.queryByRole("button", { name: "Move Learn React up" })).not.toBeInTheDocument();
  });
});
