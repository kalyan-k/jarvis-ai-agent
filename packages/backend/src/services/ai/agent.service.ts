import {
  GoogleGenerativeAI,
  type Content,
  type FunctionCall,
  HarmCategory,
  HarmBlockThreshold,
  FunctionCallingMode,
} from '@google/generative-ai';
import { env } from '../../config/env.js';
import { AGENT_MAX_ITERATIONS } from '../../config/constants.js';
import { toolDeclarations, executeTool } from './tools/registry.js';
import { getSystemPrompt } from './gemini.service.js';
import { formatGeminiError } from './gemini-errors.js';
import { memoryRepository } from '../../repositories/memory.repository.js';
import { conversationRepository } from '../../repositories/conversation.repository.js';
import type { AgentStep, StreamChunk, ToolCall, Message } from '../../types/index.js';

export async function* runAgentStream(params: {
  userId: string;
  userName: string;
  conversationId: string;
  userMessage: string;
  history: Message[];
}): AsyncGenerator<StreamChunk> {
  const { userId, userName, conversationId, userMessage, history } = params;

  // Load memories for system prompt
  const memories = memoryRepository.findAll(userId);
  const memoryText = memories
    .map((m) => `${m.key}: ${m.value}`)
    .join('\n');

  const systemPrompt = getSystemPrompt(userName, memoryText);

  // Build conversation history in Gemini format
  const geminiHistory: Content[] = [];

  // Add system as first user+model pair
  geminiHistory.push({
    role: 'user',
    parts: [{ text: `System: ${systemPrompt}` }],
  });
  geminiHistory.push({
    role: 'model',
    parts: [{ text: 'Understood. I am JARVIS, ready to assist.' }],
  });

  // Add conversation history
  for (const msg of history.slice(-20)) {
    if (msg.role === 'user' || msg.role === 'assistant') {
      geminiHistory.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }
  }

  // Initialize Gemini
  const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: env.GEMINI_MODEL,
    safetySettings: [
      { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
      { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    ],
    generationConfig: {
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 8192,
    },
    tools: [{ functionDeclarations: toolDeclarations }],
    toolConfig: { functionCallingConfig: { mode: FunctionCallingMode.AUTO } },
  });

  const chat = model.startChat({ history: geminiHistory });

  // Agent ReAct loop
  let iteration = 0;
  let currentMessage = userMessage;
  let accumulatedResponse = '';
  const toolCallsUsed: ToolCall[] = [];
  const toolResultsUsed: ToolCall[] = [];

  while (iteration < AGENT_MAX_ITERATIONS) {
    iteration++;

    try {
      const result = await chat.sendMessage(currentMessage);
      const response = result.response;
      const candidate = response.candidates?.[0];

      if (!candidate) {
        yield { type: 'error', error: 'No response from AI model' };
        break;
      }

      const parts = candidate.content?.parts ?? [];
      let hasToolCalls = false;
      const functionCalls: FunctionCall[] = [];
      let textContent = '';

      // Parse response parts
      for (const part of parts) {
        if (part.text) {
          textContent += part.text;
        }
        if (part.functionCall) {
          functionCalls.push(part.functionCall);
          hasToolCalls = true;
        }
      }

      // Stream any text content
      if (textContent) {
        accumulatedResponse += textContent;
        yield { type: 'text', content: textContent };
      }

      // If no tool calls, we're done
      if (!hasToolCalls) {
        break;
      }

      // Emit agent step for each tool call
      const functionResponses = [];
      for (const fc of functionCalls) {
        const toolCall: ToolCall = {
          id: `${fc.name}-${Date.now()}`,
          name: fc.name,
          arguments: (fc.args as Record<string, unknown>) ?? {},
        };

        yield {
          type: 'tool_call',
          toolCall,
          agentStep: {
            type: 'action',
            content: `Calling tool: ${fc.name}`,
            toolCall,
            timestamp: new Date().toISOString(),
          } as AgentStep,
        };

        toolCallsUsed.push(toolCall);

        // Execute tool
        const toolResult = await executeTool(toolCall, userId);

        yield {
          type: 'tool_result',
          toolResult,
          agentStep: {
            type: 'observation',
            content: toolResult.error
              ? `Tool error: ${toolResult.error}`
              : `Tool ${fc.name} completed successfully`,
            toolResult,
            timestamp: new Date().toISOString(),
          } as AgentStep,
        };

        functionResponses.push({
          functionResponse: {
            name: fc.name,
            response: {
              result: toolResult.error
                ? { error: toolResult.error }
                : { data: JSON.stringify(toolResult.result) },
            },
          },
        });
      }

      // Feed tool results back to the model
      currentMessage = '';
      const toolResult2 = await chat.sendMessage(functionResponses);
      const toolResponseCandidate = toolResult2.response.candidates?.[0];
      const toolResponseText = toolResponseCandidate?.content?.parts
        ?.map((p) => p.text ?? '')
        .join('') ?? '';

      if (toolResponseText) {
        accumulatedResponse += toolResponseText;
        yield { type: 'text', content: toolResponseText };
        break; // Final response after tool use
      }

    } catch (error) {
      yield { type: 'error', error: formatGeminiError(error) };
      break;
    }
  }

  // Save messages to conversation
  conversationRepository.addMessage({
    conversationId,
    role: 'user',
    content: userMessage,
  });

  if (accumulatedResponse) {
    conversationRepository.addMessage({
      conversationId,
      role: 'assistant',
      content: accumulatedResponse,
      toolCalls: toolCallsUsed.length > 0 ? toolCallsUsed : undefined,
    });
  }

  // Auto-generate conversation title from first message
  const conv = conversationRepository.findById(conversationId);
  if (conv?.title === 'New Conversation' && userMessage.length > 5) {
    const title = userMessage.slice(0, 60) + (userMessage.length > 60 ? '...' : '');
    conversationRepository.updateTitle(conversationId, title);
  }

  yield { type: 'done' };
}
