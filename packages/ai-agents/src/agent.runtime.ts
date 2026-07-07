import { AiGateway, ChatMessage } from 'ai-core';

export interface AgentTool {
  name: string;
  description: string;
  execute(input: string): Promise<string>;
  type?: 'read' | 'write';
}

export type AutonomyLevel = 0 | 1 | 2 | 3;

const TOOL_ALLOWANCE: Record<AutonomyLevel, string[]> = {
  0: [],
  1: ['read'],
  2: ['read', 'write'],
  3: ['read', 'write'],
};

export class AgentRuntime {
  constructor(
    private gateway: AiGateway,
    private tools: AgentTool[],
    private maxIterations: number = 10,
  ) {}

  async run(goal: string, onProgress?: (msg: string) => void, autonomyLevel: AutonomyLevel = 1): Promise<string> {
    const allowedToolTypes = TOOL_ALLOWANCE[autonomyLevel];
    const allowedTools = this.tools.filter(t => allowedToolTypes.includes(t.type || 'write'));

    const toolDescriptions = allowedTools.map(t => `- ${t.name}: ${t.description}`).join('\n');
    let systemPrompt = `You are an AI agent with autonomy level ${autonomyLevel}.\n`;
    if (autonomyLevel === 0) {
      systemPrompt = `You are an AI advisor. You can only analyze and give advice. Do not attempt to use tools.\n`;
    } else if (autonomyLevel === 1) {
      systemPrompt += `You may use read-only tools to gather information.\n`;
    } else if (autonomyLevel === 2) {
      systemPrompt += `You may use tools, but any change-creating action will require approval.\n`;
    } else {
      systemPrompt += `You have full autonomy. Use tools as needed.\n`;
    }
    if (allowedTools.length > 0) {
      systemPrompt += `\nAvailable tools:\n${toolDescriptions}\nTo use a tool, output: TOOL: name | input\nAfter tool result, continue.\nOutput FINAL: when done.`;
    }

    let full = '';
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: goal },
    ];

    for (let i = 0; i < this.maxIterations; i++) {
      const response = await this.gateway.complete({ messages, maxTokens: 1024 });
      messages.push({ role: 'assistant', content: response });
      full += response;
      onProgress?.(response);

      const toolMatch = response.match(/TOOL:\s*(.+?)\s*\|\s*(.+)/);
      if (toolMatch) {
        const toolName = toolMatch[1].trim();
        const toolInput = toolMatch[2].trim();
        const tool = this.tools.find(t => t.name === toolName);
        if (!tool) {
          messages.push({ role: 'user', content: `Error: tool "${toolName}" not found. Available: ${this.tools.map(t => t.name).join(', ')}` });
          continue;
        }
        if (!allowedTools.find(t => t.name === toolName)) {
          const msg = autonomyLevel === 0
            ? `Tool "${toolName}" is not available at adviser level (0).`
            : `Tool "${toolName}" is not allowed at autonomy level ${autonomyLevel}.`;
          messages.push({ role: 'user', content: msg });
          onProgress?.(`[Tool Blocked] ${msg}`);
          continue;
        }
        try {
          const result = await tool.execute(toolInput);
          messages.push({ role: 'user', content: `Tool result: ${result}` });
          onProgress?.(`[Tool: ${toolName}] ${result}`);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : String(err);
          messages.push({ role: 'user', content: `Tool error: ${errorMsg}` });
          onProgress?.(`[Tool Error: ${toolName}] ${errorMsg}`);
        }
      }

      if (response.includes('FINAL:')) break;
    }

    return full;
  }
}
