import { describe, expect, it } from "vitest";
import { extractMermaid, isMermaidSource, sizeSvg } from "./diagram-source";

describe("isMermaidSource", () => {
  it("skips comments, init blocks and front matter before the diagram type", () => {
    expect(isMermaidSource("%%{init: {}}%%\n%% note\nsequenceDiagram\n A->>B: hi")).toBe(true);
    expect(isMermaidSource("---\ntitle: T\n---\nerDiagram\n A ||--o{ B : has")).toBe(true);
  });

  it("does not match prose or other diagram languages", () => {
    expect(isMermaidSource("graphical thing")).toBe(false);
    expect(isMermaidSource("@startuml\nA -> B\n@enduml")).toBe(false);
  });
});

describe("extractMermaid", () => {
  it("returns the content itself when it is a diagram", () => {
    expect(extractMermaid("flowchart TD\n A-->B\n")).toBe("flowchart TD\n A-->B");
  });

  it("returns the first mermaid block of a document", () => {
    expect(extractMermaid("# Flow\n\n```mermaid\ngraph LR\n A-->B\n```\n\ntext")).toBe("graph LR\n A-->B");
  });

  it("returns null when there is no diagram", () => {
    expect(extractMermaid("# Title\nSome text about a graph")).toBeNull();
    expect(extractMermaid("```mermaid\nnot a diagram\n```")).toBeNull();
  });
});

describe("sizeSvg", () => {
  const svg = '<svg id="m" width="100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120.5 80"><g/></svg>';

  it("replaces a percentage size with pixels from the viewBox", () => {
    const sized = sizeSvg(svg);
    expect(sized.startsWith('<svg width="121" height="80"')).toBe(true);
    expect(sized).not.toContain('width="100%"');
  });

  it("adds a background and the xmlns when missing", () => {
    const sized = sizeSvg('<svg viewBox="0 0 10 10"><g/></svg>', { background: "#ffffff" });
    expect(sized).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(sized).toContain('<rect width="100%" height="100%" fill="#ffffff"/>');
  });

  it("leaves text without an svg tag alone", () => {
    expect(sizeSvg("hello")).toBe("hello");
  });
});
