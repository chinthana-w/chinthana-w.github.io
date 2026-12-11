export type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

export type GenerateRequest = {
  systemPrompt: string;
  history: ChatTurn[];
  message: string;
};

/**
 * Swap the vendor by adding another implementation and selecting it in
 * createLlmProvider. The route handler only depends on this interface.
 */
export interface LlmProvider {
  name: string;
  embedDocuments(texts: string[]): Promise<number[][]>;
  embedQuery(text: string): Promise<number[]>;
  generate(request: GenerateRequest): Promise<AsyncIterable<string>>;
}

export class LlmBusyError extends Error {
  constructor() {
    super("busy");
    this.name = "LlmBusyError";
  }
}

export class LlmUnavailableError extends Error {
  constructor() {
    super("unavailable");
    this.name = "LlmUnavailableError";
  }
}
