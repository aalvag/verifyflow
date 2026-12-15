import { expect, type Page } from "@playwright/test";

interface AxeViolation {
  id: string;
  impact?: string | null;
  help: string;
  nodes: Array<{ target: string[] }>;
}

interface AxeRunResult {
  violations: AxeViolation[];
}

const AXE_SCRIPT_PATH = new URL("../../node_modules/axe-core/axe.min.js", import.meta.url)
  .pathname;

export async function auditRouteWithAxe(page: Page, routeLabel: string) {
  await page.addScriptTag({ path: AXE_SCRIPT_PATH });

  const results = await page.evaluate(async () => {
    const axeGlobal = (window as unknown as { axe: { run: (ctx: Document, opts: unknown) => Promise<AxeRunResult> } }).axe;
    return axeGlobal.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
      },
    });
  });

  const blocking = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );

  const summary = blocking
    .map(
      (v) =>
        `[${v.impact}] ${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
    )
    .join("\n");

  expect(blocking, `Accessibility violations on ${routeLabel}:\n${summary}`).toEqual([]);
}
