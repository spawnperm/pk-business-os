import { AiGateway, ChatMessage } from 'ai-core';

export interface AgentTool {
  name: string;
  description: string;
  execute(input: string): Promise<string>;
}

export class AgentRuntime {
  constructor(private gateway: AiGateway, private tools: AgentTool[]) {}

  async run(goal: string, onProgress?: (msg: string) => void): Promise<string> {
    const toolDescriptions = this.tools.map(t => `- ${t.name}: ${t.description}`).join('\n');
    const systemPrompt = `You are an AI agent. Available tools:\n${toolDescriptions}\nThink step by step. To use a tool, output: TOOL: name | input. After tool result, continue. Output FINAL: when done.`;

    let full = '';
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: goal },
    ];

    const MAX_ITERATIONS = 10;
    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const response = await this.gateway.complete({ messages, maxTokens: 1024 });
      messages.push({ role: 'assistant', content: response });
      full += response;
      onProgress?.(response);

      const toolMatch = response.match(/TOOL:\s*(\w+)\s*\|\s*(.+)/);
      if (toolMatch) {
        const tool = this.tools.find(t => t.name === toolMatch[1]);
        if (!tool) {
          messages.push({ role: 'user', content: `Error: tool "${toolMatch[1]}" not found` });
          continue;
        }
        const result = await tool.execute(toolMatch[2]);
        messages.push({ role: 'user', content: `Tool result: ${result}` });
        onProgress?.(`[Tool: ${toolMatch[1]}] ${result}`);
      }

      if (response.includes('FINAL:')) break;
    }

    return full;
  }
}
