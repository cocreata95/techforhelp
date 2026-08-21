import { DBData, FinancialHealthMetrics } from '../types';

export interface ToolExecutionContext {
  dbData: DBData;
  metrics: FinancialHealthMetrics;
}

export interface ToolParameterDefinition {
  type: 'string' | 'number' | 'boolean' | 'array';
  description: string;
  required?: boolean;
  enum?: string[];
}

export interface IFinancialTool<TParams = any, TResult = any> {
  name: string;
  description: string;
  parameters: {
    [paramName: string]: ToolParameterDefinition;
  };
  execute(params: TParams, context: ToolExecutionContext): Promise<TResult> | TResult;
}
