import { FinancialEventType, FinancialEventPayloads, EventHandler } from './EventTypes';

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<FinancialEventType, Set<EventHandler<any>>> = new Map();

  private constructor() {}

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  public on<T extends FinancialEventType>(event: T, handler: EventHandler<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);

    // Unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(handler);
    };
  }

  public emit<T extends FinancialEventType>(event: T, payload: FinancialEventPayloads[T]): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(payload);
        } catch (err) {
          console.error(`Error in event listener for ${event}:`, err);
        }
      });
    }
  }

  public clearAll(): void {
    this.listeners.clear();
  }
}

export const eventBus = EventBus.getInstance();
