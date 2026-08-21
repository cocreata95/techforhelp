export interface ChatMessage {
  role: 'user' | 'ai' | 'system';
  content: string;
  provider?: string;
  model?: string;
  timestamp?: number;
}

export interface IWorkingMemory {
  getMessages(): ChatMessage[];
  addMessage(message: ChatMessage): void;
  clear(): void;
}

export interface IStructuredMemory {
  getPreference(key: string): any;
  setPreference(key: string, value: any): void;
}

export interface ISemanticMemory {
  search(query: string, limit?: number): Promise<any[]>;
}
