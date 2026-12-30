import { describe, expect, it } from "vitest";
import styles from "./style.css?raw";
import footerStyles from "./components/footer.css?raw";

function declarations(css: string, selector: string): string {
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)].find((match) =>
    match[1].trim().split(",").some((part) => part.trim() === selector),
  );
  if (!rule) throw new Error(`Missing style: ${selector}`);
  return rule[2];
}

function property(rule: string, name: string): string {
  const match = rule.match(new RegExp(`(?:^|;)\\s*${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Missing declaration: ${name}`);
  return match[1].trim();
}

function luminance(hex: string): number {
  const [r, g, b] = hex.slice(1).match(/.{2}/g)!.map((value) => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first: string, second: string): number {
  const colors = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (colors[0] + 0.05) / (colors[1] + 0.05);
}

const root = declarations(styles, ":root");
const dark = declarations(styles, "body.dark");

function token(rule: string, name: string): string {
  return property(rule, name);
}

describe("accessible contrast", () => {
  it.each([
    ["light", root, "#ffffff", token(root, "--purple-100")],
    ["dark", dark, token(root, "--navy-900"), token(root, "--navy-950")],
  ])("maintains WCAG AA text and control contrast in %s theme", (_, rule, card, background) => {
    for (const name of ["--text-muted", "--text-accent"]) {
      expect(contrast(token(rule, name), card)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(token(rule, name), background)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token(rule, "--focus-ring"), card)).toBeGreaterThanOrEqual(3);
  });

  it("uses the protected color tokens on the actual task, filter, and focus selectors", () => {
    expect(property(declarations(styles, "input::placeholder"), "color")).toBe("var(--text-muted)");
    expect(property(declarations(styles, ".task.completed"), "color")).toBe("var(--text-muted)");
    expect(property(declarations(styles, "body.dark .todo-list .task.completed"), "color")).toBe("var(--text-muted)");
    expect(property(declarations(styles, ".count"), "color")).toBe("var(--text-muted)");
    expect(property(declarations(styles, ".count button.active"), "color")).toBe("var(--text-accent)");
    expect(property(declarations(styles, "body.dark .count button.active"), "color")).toBe("var(--text-accent)");
    expect(property(declarations(styles, ":focus-visible"), "outline")).toContain("var(--focus-ring)");
  });

  it("lets Clear Completed inherit its themed card background on desktop", () => {
    expect(property(declarations(styles, ".completed-btn"), "background-color")).toBe("transparent");
    expect(property(declarations(styles, "body.dark .count"), "background-color")).toBe("var(--navy-900)");
    expect(property(declarations(styles, "body.dark .completed-btn"), "color")).toBe("var(--text-muted)");
  });

  it("keeps footer attribution legible on both theme backgrounds", () => {
    for (const selector of [".attribution", ".attribution a"]) {
      expect(contrast(property(declarations(footerStyles, selector), "color"), token(root, "--purple-100"))).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(property(declarations(footerStyles, "body.dark .attribution a"), "color"), token(root, "--navy-950"))).toBeGreaterThanOrEqual(4.5);
    expect(property(declarations(footerStyles, ".attribution"), "background-color")).toBe("var(--purple-100)");
    expect(property(declarations(footerStyles, "body.dark .attribution"), "background-color")).toBe("var(--navy-950)");
    // Theme changes must update the link and its background at the same time.
    expect(declarations(footerStyles, ".attribution a")).not.toMatch(/transition(?:-[\w-]+)?\s*:/);
  });
});
