import { IWorkingMemory, ChatMessage } from './types';

export class LocalWorkingMemory implements IWorkingMemory {
  private messages: ChatMessage[] = [];
  private readonly maxWindow: number;

  constructor(maxWindow: number = 20) {
    this.maxWindow = maxWindow;
  }

  public getMessages(): ChatMessage[] {
    return [...this.messages];
  }

  public addMessage(message: ChatMessage): void {
    this.messages.push({ ...message, timestamp: message.timestamp || Date.now() });
    if (this.messages.length > this.maxWindow) {
      this.messages = this.messages.slice(-this.maxWindow);
    }
  }

  public clear(): void {
    this.messages = [];
  }
}

export const defaultWorkingMemory = new LocalWorkingMemory();
