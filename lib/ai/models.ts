export const DEFAULT_CHAT_MODEL = "demo/assistant";

export type ModelCapabilities = {
  tools: boolean;
  vision: boolean;
  reasoning: boolean;
};

export type ChatModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
};

/** The models a user can choose between. One for now; the picker hides itself until there are two. */
export const chatModels: ChatModel[] = [
  {
    description: "Placeholder model for the demo",
    id: DEFAULT_CHAT_MODEL,
    name: "Demo Assistant",
    provider: "demo",
  },
];

export const modelCapabilities: Record<string, ModelCapabilities> = {
  [DEFAULT_CHAT_MODEL]: { reasoning: false, tools: false, vision: false },
};
