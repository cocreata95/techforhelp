import { IFinancialTool, ToolExecutionContext } from './types';
import {
  CalculateRunwayTool,
  CalculateNetWorthTool,
  DetectSubscriptionsTool,
  SimulatePurchaseTool,
  EvaluateGoalsTool,
  AuditBudgetTool,
  DetectAnomaliesTool,
} from './financialTools';

export class ToolRegistry {
  private tools: Map<string, IFinancialTool> = new Map();

  constructor() {
    this.registerDefaultTools();
  }

  private registerDefaultTools(): void {
    this.registerTool(new CalculateRunwayTool());
    this.registerTool(new CalculateNetWorthTool());
    this.registerTool(new DetectSubscriptionsTool());
    this.registerTool(new SimulatePurchaseTool());
    this.registerTool(new EvaluateGoalsTool());
    this.registerTool(new AuditBudgetTool());
    this.registerTool(new DetectAnomaliesTool());
  }

  public registerTool(tool: IFinancialTool): void {
    this.tools.set(tool.name, tool);
  }

  public getTool(name: string): IFinancialTool | undefined {
    return this.tools.get(name);
  }

  public getAllTools(): IFinancialTool[] {
    return Array.from(this.tools.values());
  }

  public async executeTool(name: string, params: any, context: ToolExecutionContext): Promise<any> {
    const tool = this.getTool(name);
    if (!tool) {
      throw new Error(`Financial tool "${name}" not found in ToolRegistry.`);
    }
    return await tool.execute(params, context);
  }
}

export const defaultToolRegistry = new ToolRegistry();

export * from './types';
export * from './financialTools';
