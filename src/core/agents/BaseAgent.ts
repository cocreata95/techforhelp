import { ToolExecutionContext } from '../tools/types';

export interface AgentResponse {
  agentName: string;
  markdownContent: string;
  toolsInvoked?: string[];
}

export abstract class BaseAgent {
  public abstract readonly name: string;
  public abstract readonly description: string;

  public abstract canHandle(query: string): boolean;
  public abstract execute(query: string, context: ToolExecutionContext): Promise<AgentResponse> | AgentResponse;
}
