type Edge = { from: string; to: string };

export type GraphAnalysis = {
  /** The ids of one cycle, first id repeated at the end, or null when there is none. */
  cycle: string[] | null;
  /** The longest chain of dependent nodes. Empty when the graph has a cycle. */
  criticalPath: string[];
};

/** Finds a cycle and, when there is none, the longest path through the graph. */
export function analyzeGraph(nodes: readonly string[], edges: readonly Edge[]): GraphAnalysis {
  const next = new Map<string, string[]>(nodes.map((id) => [id, []]));
  for (const edge of edges) {
    next.get(edge.from)?.push(edge.to);
  }

  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];
  let cycle: string[] | null = null;

  const visit = (id: string) => {
    if (cycle || state.get(id) === "done") {
      return;
    }
    if (state.get(id) === "visiting") {
      cycle = [...stack.slice(stack.indexOf(id)), id];
      return;
    }
    state.set(id, "visiting");
    stack.push(id);
    for (const to of next.get(id) ?? []) {
      visit(to);
    }
    stack.pop();
    state.set(id, "done");
  };
  for (const id of nodes) {
    visit(id);
  }
  if (cycle) {
    return { criticalPath: [], cycle };
  }

  const best = new Map<string, string[]>();
  const longest = (id: string): string[] => {
    const known = best.get(id);
    if (known) {
      return known;
    }
    const tail = (next.get(id) ?? []).map(longest).sort((a, b) => b.length - a.length)[0] ?? [];
    const path = [id, ...tail];
    best.set(id, path);
    return path;
  };
  const criticalPath = nodes.map(longest).sort((a, b) => b.length - a.length)[0] ?? [];
  return { criticalPath, cycle: null };
}
