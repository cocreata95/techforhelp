import { BaseAgent, AgentResponse } from './BaseAgent';
import { RiskAgent } from './RiskAgent';
import { GoalAgent } from './GoalAgent';
import { BudgetAgent } from './BudgetAgent';
import { ToolExecutionContext } from '../tools/types';
import { formatPromptCurrency } from '../prompts/contextPrompt';

export class SupervisorAgent extends BaseAgent {
  public readonly name = 'Afloat Chief Financial Supervisor Agent';
  public readonly description = 'Orchestrates specialized sub-agents and deterministic tools';

  private subAgents: BaseAgent[];

  constructor() {
    super();
    this.subAgents = [
      new RiskAgent(),
      new GoalAgent(),
      new BudgetAgent(),
    ];
  }

  public canHandle(): boolean {
    return true; // Root supervisor can handle any query
  }

  public async execute(query: string, context: ToolExecutionContext): Promise<AgentResponse> {
    // Check if a specialized agent matches the intent
    for (const agent of this.subAgents) {
      if (agent.canHandle(query)) {
        return await agent.execute(query, context);
      }
    }

    // Default Comprehensive Financial Overview
    const symbol = context.metrics.currency;
    const content = `### 👋 Hello! I am your Local Financial Advisor
*(Operating 100% privately on your local machine)*

Here is your current financial status summary:

- **Net Worth**: **${formatPromptCurrency(context.metrics.netWorth, symbol)}** (Health Score: **${context.metrics.healthScore}/100**)
- **Emergency Runway**: **${context.metrics.runwayMonths > 99 ? '∞' : `${context.metrics.runwayMonths.toFixed(1)} months`}** (Monthly Burn: **${formatPromptCurrency(context.metrics.burnRate, symbol)}**)
- **Savings Trajectory**: **${context.metrics.monthlySavingsRate >= 0 ? '+' : ''}${formatPromptCurrency(context.metrics.monthlySavingsRate, symbol)}/month**
- **Active Goals**: **${context.metrics.goalsStatus.length}** (${context.metrics.goalsStatus.filter(g => g.isOntrack).length} on track)

---

### 🚀 Enable Advanced Local AI Models (Ollama):
You can chat with advanced LLMs (e.g. **Llama 3.2**, **DeepSeek-R1**, **Qwen 2.5**, or **Mistral**) completely offline:
1. Install [Ollama](https://ollama.com) on your machine.
2. Open terminal and run: \`ollama run llama3.2\`
3. Afloat will automatically connect to your local model with zero cloud configuration required!

*(You can ask me anything about your runway, risk of bankruptcy, goals, or budgeting anytime.)*`;

    return {
      agentName: this.name,
      markdownContent: content,
      toolsInvoked: [],
    };
  }
}

export const defaultSupervisorAgent = new SupervisorAgent();
