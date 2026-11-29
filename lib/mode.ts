/** Ask / Create mode of the workspace. Kept in memory: every visit starts in Ask. */

export type AppMode = "ask" | "create";

export type ModeOption = {
  value: AppMode;
  label: string;
  /** One short line in the mode menu. */
  description: string;
  /** False while the mode is not built yet: picking it opens the coming-soon page and the mode does not change. */
  available: boolean;
};

/** Page shown when someone picks a mode that is not available yet. */
export const COMING_SOON_HREF = "/create";

export const MODE_OPTIONS: readonly ModeOption[] = [
  {
    available: true,
    description: "Chat, learn, write and research.",
    label: "Ask",
    value: "ask",
  },
  {
    available: false,
    description: "Create documents, files and more. Coming soon.",
    label: "Create",
    value: "create",
  },
];

export type ModeState = {
  mode: AppMode;
  /** Goes up by one on every switch. The shine effect uses it to play again. */
  changeId: number;
};

type Listener = () => void;

const INITIAL_STATE: ModeState = { changeId: 0, mode: "ask" };

const listeners = new Set<Listener>();
let state = INITIAL_STATE;

export function getModeState(): ModeState {
  return state;
}

export function getServerModeState(): ModeState {
  return INITIAL_STATE;
}

export function setMode(mode: AppMode): void {
  if (mode === state.mode) {
    return;
  }
  state = { changeId: state.changeId + 1, mode };
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeMode(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
