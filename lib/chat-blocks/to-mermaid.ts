import type { BlockOf } from "./schema";

/** Mermaid ids may only use letters, digits and underscores. */
const nodeId = (id: string) => `n_${id.replace(/[^A-Za-z0-9]/g, "_")}`;

/** A label is always quoted, so punctuation cannot break the diagram. */
const label = (text: string) => `"${text.replace(/"/g, "'").replace(/\n/g, " ")}"`;

const edge = (from: string, to: string, text?: string) =>
  text ? `  ${nodeId(from)} -->|${label(text)}| ${nodeId(to)}` : `  ${nodeId(from)} --> ${nodeId(to)}`;

const FLOW_SHAPES = {
  box: (id: string, text: string) => `${nodeId(id)}[${label(text)}]`,
  decision: (id: string, text: string) => `${nodeId(id)}{${label(text)}}`,
  round: (id: string, text: string) => `${nodeId(id)}(${label(text)})`,
  start: (id: string, text: string) => `${nodeId(id)}([${label(text)}])`,
};

const KIND_SHAPES = {
  api: (id: string, text: string) => `${nodeId(id)}[${label(text)}]`,
  client: (id: string, text: string) => `${nodeId(id)}([${label(text)}])`,
  database: (id: string, text: string) => `${nodeId(id)}[(${label(text)})]`,
  external: (id: string, text: string) => `${nodeId(id)}{{${label(text)}}}`,
  queue: (id: string, text: string) => `${nodeId(id)}[[${label(text)}]]`,
  service: (id: string, text: string) => `${nodeId(id)}[${label(text)}]`,
};

export function flowchartToMermaid(block: BlockOf<"flowchart">): string {
  const nodes = block.nodes.map((node) => `  ${FLOW_SHAPES[node.shape ?? "box"](node.id, node.label)}`);
  const edges = block.edges.map((item) => edge(item.from, item.to, item.label));
  return [`flowchart ${block.direction ?? "TB"}`, ...nodes, ...edges].join("\n");
}

export function architectureToMermaid(block: BlockOf<"architecture-diagram">): string {
  const grouped = new Set<string>();
  const lines = ["flowchart LR"];

  for (const group of block.groups ?? []) {
    lines.push(`  subgraph ${nodeId(group.id)}[${label(group.label)}]`);
    for (const item of block.components.filter((component) => component.group === group.id)) {
      lines.push(`    ${KIND_SHAPES[item.kind](item.id, item.label)}`);
      grouped.add(item.id);
    }
    lines.push("  end");
  }
  for (const item of block.components.filter((component) => !grouped.has(component.id))) {
    lines.push(`  ${KIND_SHAPES[item.kind](item.id, item.label)}`);
  }
  return [...lines, ...block.links.map((item) => edge(item.from, item.to, item.label))].join("\n");
}

const ER_ARROWS = { "many-to-many": "}o--o{", "one-to-many": "||--o{", "one-to-one": "||--||" };

export function erToMermaid(block: BlockOf<"er-diagram">): string {
  const entities = block.entities.map((entity) => {
    const fields = entity.fields.map((field) => `    ${field.type.replace(/\s+/g, "_")} ${field.name.replace(/\s+/g, "_")}${field.key ? ` ${field.key.toUpperCase()}` : ""}`);
    return [`  ${nodeId(entity.name)} {`, ...fields, "  }"].join("\n");
  });
  const relations = block.relations.map((item) => `  ${nodeId(item.from)} ${ER_ARROWS[item.kind]} ${nodeId(item.to)} : ${label(item.label ?? "has")}`);
  return ["erDiagram", ...entities, ...relations].join("\n");
}

export function sequenceToMermaid(block: BlockOf<"sequence-diagram">): string {
  const actors = block.actors.map((actor) => `  participant ${nodeId(actor)} as ${actor.replace(/[;#]/g, "")}`);
  const messages = block.messages.map((message) => `  ${nodeId(message.from)}${message.kind === "reply" ? "-->>" : "->>"}${nodeId(message.to)}: ${message.text.replace(/[;#]/g, "")}`);
  return ["sequenceDiagram", ...actors, ...messages].join("\n");
}

export function stateToMermaid(block: BlockOf<"state-diagram">): string {
  const start = block.initial ? [`  [*] --> ${nodeId(block.initial)}`] : [];
  const states = block.states.map((state) => `  state ${label(state)} as ${nodeId(state)}`);
  const moves = block.transitions.map((move) => `  ${nodeId(move.from)} --> ${nodeId(move.to)}${move.on ? ` : ${move.on.replace(/[;#]/g, "")}` : ""}`);
  return ["stateDiagram-v2", ...states, ...start, ...moves].join("\n");
}

const CLASS_ARROWS = { contains: (a: string, b: string) => `${a} *-- ${b}`, inherits: (a: string, b: string) => `${b} <|-- ${a}`, uses: (a: string, b: string) => `${a} --> ${b}` };

export function classToMermaid(block: BlockOf<"class-diagram">): string {
  const classes = block.classes.map((item) => {
    const members = [...item.fields.map((field) => `    +${field}`), ...item.methods.map((method) => `    +${method}()`)];
    return [`  class ${nodeId(item.name)} {`, ...members, "  }"].join("\n");
  });
  const relations = block.relations.map((item) => `  ${CLASS_ARROWS[item.kind](nodeId(item.from), nodeId(item.to))}`);
  return ["classDiagram", ...classes, ...relations].join("\n");
}

export function swimlaneToMermaid(block: BlockOf<"swimlane">): string {
  const lines = ["flowchart LR"];
  block.lanes.forEach((lane, index) => {
    lines.push(`  subgraph lane_${index}[${label(lane)}]`);
    for (const step of block.steps.filter((item) => item.lane === lane)) {
      lines.push(`    ${FLOW_SHAPES.box(step.id, step.label)}`);
    }
    lines.push("  end");
  });
  for (const step of block.steps) {
    for (const next of step.next ?? []) {
      lines.push(edge(step.id, next));
    }
  }
  return lines.join("\n");
}

/** Nodes on the critical path get a thick orange border. */
export function dependencyToMermaid(block: BlockOf<"dependency-graph">, criticalPath: readonly string[] = []): string {
  const nodes = block.nodes.map((node) => `  ${FLOW_SHAPES.box(node.id, node.status ? `${node.label} (${node.status})` : node.label)}`);
  const marks = criticalPath.length > 0 ? ["  classDef critical stroke:#FF4F18,stroke-width:3px", `  class ${criticalPath.map(nodeId).join(",")} critical`] : [];
  return ["flowchart LR", ...nodes, ...block.edges.map((item) => edge(item.from, item.to)), ...marks].join("\n");
}
