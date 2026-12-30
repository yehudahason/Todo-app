import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import axe from "axe-core";

const dist = fileURLToPath(new URL("../../dist/", import.meta.url));
const base = "http://todo.test/Todo-app/";
let browser;
const initialTasks = [
  { id: 1, text: "Learn React", completed: false },
  { id: 2, text: "Read a book", completed: true },
  { id: 3, text: "Go for a walk", completed: false },
];

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  t.after(() => page.close());
  // Exercise the production artifact at its actual GitHub Pages base path.
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const relative = new URL(url).pathname.slice(new URL(base).pathname.length);
    const path = resolve(dist, relative || "index.html");
    if (!path.startsWith(resolve(dist) + sep) || !existsSync(path)) return route.fulfill({ status: 404 });
    return route.fulfill({ path });
  });
  await page.addInitScript((tasks) => {
    if (!localStorage.getItem("tasks")) localStorage.setItem("tasks", JSON.stringify(tasks));
  }, initialTasks);
  await page.goto(base);
  await page.getByRole("checkbox", { name: "Learn React" }).waitFor();
  return page;
}

const focused = (locator) => locator.evaluate((el) => el === document.activeElement);
const taskNames = (page) => page.getByRole("checkbox").evaluateAll((items) => items.map((el) => el.getAttribute("aria-label")));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const checkbox = (page, name) => page.getByRole("checkbox", { name, exact: true });
const textbox = (page) => page.getByRole("textbox", { name: "Create a new todo item" });

test("keyboard users can change theme, add, complete, and delete tasks with visible focus", async (t) => {
  const page = await open(t);
  await page.keyboard.press("Tab");
  const theme = button(page, "Switch to light theme");
  assert.ok(await focused(theme));
  assert.equal(await theme.evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
  await page.keyboard.press("Space");
  assert.ok(await focused(button(page, "Switch to dark theme")));
  await page.keyboard.press("Tab");
  assert.ok(await focused(textbox(page)));
  await page.keyboard.type("New task");
  await page.keyboard.press("Enter");
  assert.ok(await checkbox(page, "New task").isVisible());
  assert.ok(await focused(textbox(page)));
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Add task")));
  await page.keyboard.press("Tab");
  assert.ok(await focused(checkbox(page, "Learn React")));
  await page.keyboard.press("Space");
  assert.ok(await checkbox(page, "Learn React").isChecked());
  await page.keyboard.press("Tab");
  assert.ok(await focused(button(page, "Delete Learn React")));
  await page.keyboard.press("Enter");
  assert.ok(await focused(button(page, "Delete Read a book")));
  assert.match(await page.getByRole("status").textContent(), /Deleted Learn React/);
});

test("filtering, clearing and completing tasks retain sensible focus", async (t) => {
  const page = await open(t);
  await button(page, "Active").click();
  assert.equal(await button(page, "Active").getAttribute("aria-pressed"), "true");
  await checkbox(page, "Learn React").focus();
  await page.keyboard.press("Space");
  assert.ok(await focused(checkbox(page, "Go for a walk")));
  await page.keyboard.press("Space");
  assert.ok(await focused(textbox(page)));
  await button(page, "Completed").click();
  assert.equal(await page.getByRole("checkbox").count(), 3);
  await button(page, "Clear Completed").focus();
  await page.keyboard.press("Enter");
  assert.ok(await focused(button(page, "Clear Completed")));
  assert.equal(await page.getByRole("checkbox").count(), 0);
});

test("keyboard and single-pointer move controls reorder tasks and preserve focus and storage", async (t) => {
  const page = await open(t);
  await button(page, "Active").click();
  await button(page, "use move buttons").focus();
  await page.keyboard.press("Enter");
  const down = button(page, "Move Learn React down");
  assert.ok(await focused(down));
  await page.keyboard.press("Space");
  assert.deepEqual(await taskNames(page), ["Go for a walk", "Learn React"]);
  assert.ok(await focused(down));
  assert.equal(await down.getAttribute("aria-disabled"), "true");
  assert.match(await page.getByRole("status").textContent(), /position 2 of 2/);
  await button(page, "Move Learn React up").click();
  assert.deepEqual(await taskNames(page), ["Learn React", "Go for a walk"]);
  await button(page, "Move Learn React down").click();
  await page.reload();
  await checkbox(page, "Read a book").waitFor();
  assert.deepEqual(await taskNames(page), ["Read a book", "Go for a walk", "Learn React"]);
});

test("showing and hiding move buttons preserves task spacing on mobile and desktop", async (t) => {
  const page = await open(t);
  const row = page.locator(".todo-item").first();
  const geometry = () => row.evaluate((el) => {
    const checkbox = el.querySelector(".toggle-button").getBoundingClientRect();
    const task = el.querySelector(".task").getBoundingClientRect();
    const remove = el.querySelector(".delete-button").getBoundingClientRect();
    const rowBounds = el.getBoundingClientRect();
    return {
      checkboxGap: task.left - checkbox.right,
      deleteGap: remove.left - task.right,
      taskWidth: task.width,
      topPadding: checkbox.top - rowBounds.top,
    };
  });
  for (const width of [320, 375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const hidden = await geometry();
    assert.equal(hidden.checkboxGap, 16);
    assert.equal(hidden.deleteGap, 16);
    await button(page, "use move buttons").click();
    assert.deepEqual(await geometry(), hidden);
    await button(page, "hide move buttons").click();
    assert.deepEqual(await geometry(), hidden);
  }
});

test("original HTML drag and drop works in a filtered list", async (t) => {
  const page = await open(t);
  await button(page, "Active").click();
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  const source = page.locator('[data-todo-id="1"]');
  const target = page.locator('[data-todo-id="3"]');
  await source.dispatchEvent("dragstart", { dataTransfer });
  await target.dispatchEvent("dragover", { dataTransfer });
  await source.dispatchEvent("drop", { dataTransfer });
  await source.dispatchEvent("dragend", { dataTransfer });
  await page.waitForFunction(() => document.querySelector(".todo-item")?.getAttribute("data-todo-id") === "3");
  assert.deepEqual(await taskNames(page), ["Go for a walk", "Learn React"]);
  assert.equal(await page.locator(".dragging").count(), 0);
  await button(page, "All").click();
  assert.deepEqual(await taskNames(page), ["Read a book", "Go for a walk", "Learn React"]);
  await dataTransfer.dispose();
});

test("production assets load and layout fits at mobile and desktop widths", async (t) => {
  const page = await open(t);
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const themeName of ["Switch to light theme", "Switch to dark theme"]) {
      await button(page, themeName).click();
      await page.waitForFunction(() => Array.from(document.images).every((img) => img.complete && img.naturalWidth > 0));
    }
  }
});

test("both themes pass automated axe WCAG A/AA checks, including move controls", async (t) => {
  const page = await open(t);
  await page.addScriptTag({ content: axe.source });
  await button(page, "use move buttons").click();
  for (const themeName of ["Switch to light theme", "Switch to dark theme"]) {
    const result = await page.evaluate(() => window.axe.run({ runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } }));
    assert.deepEqual(result.violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    })), [], `Accessibility violations in ${themeName === "Switch to light theme" ? "dark" : "light"} theme`);
    await button(page, themeName).click();
  }
});

test("high contrast and reduced motion retain checked state, icons and focus", async (t) => {
  const page = await open(t, { forcedColors: "active", reducedMotion: "reduce" });
  const checked = checkbox(page, "Read a book");
  assert.ok(await checked.isChecked());
  assert.match(await checked.locator(".icon").evaluate((el) => getComputedStyle(el, "::before").content), /✓/);
  assert.match(await button(page, "Delete Read a book").evaluate((el) => getComputedStyle(el, "::before").content), /×/);
  assert.equal(await page.locator(".todo-item").first().evaluate((el) => getComputedStyle(el).transitionDuration), "0s");
  await page.keyboard.press("Tab");
  assert.equal(await button(page, "Switch to light theme").evaluate((el) => getComputedStyle(el).outlineStyle), "solid");
});
