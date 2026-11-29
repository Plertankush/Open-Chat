import { describe, expect, it } from "vitest";
import { exportTargets } from "./index";

const ready = (typeId: string) => Object.fromEntries(exportTargets(typeId).map((target) => [target.id, target.ready]));

describe("diagram export targets", () => {
  it("offers SVG and PNG for Mermaid-based diagram types", () => {
    expect(ready("mermaid")).toMatchObject({ png: true, svg: true });
    expect(ready("er-diagram")).toMatchObject({ png: true, svg: true });
  });

  it("keeps PlantUML source-only", () => {
    expect(Object.keys(ready("plantuml"))).not.toContain("svg");
  });
});
