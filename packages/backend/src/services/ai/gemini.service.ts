import {
  GoogleGenerativeAI,
  type GenerativeModel,
  type ChatSession,
  type Content,
  type FunctionDeclaration,
  type Tool,
  HarmCategory,
  HarmBlockThreshold,
} from '@google/generative-ai';
import { env } from '../../config/env.js';
import { GEMINI_MODEL } from '../../config/constants.js';

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  }
  return genAI;
}

const SAFETY_SETTINGS = [
  { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
  { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

export function getSystemPrompt(userName: string, memories: string): string {
  const now = new Date();
  return `You are JARVIS, an advanced personal AI assistant for ${userName}. 
You are intelligent, helpful, concise, and proactive. You have access to Google Workspace tools.

Current date/time: ${now.toLocaleString('en-US', { timeZone: 'America/New_York' })}

Your capabilities:
- Read and send Gmail emails
- Manage Google Calendar (list events, create, delete, find free slots)
- Read and write Google Sheets
- Search Google Drive files
- Remember user preferences and context

User's memory and preferences:
${memories || 'No memories stored yet.'}

Guidelines:
- Be concise but thorough
- Always confirm before sending emails or deleting events
- When asked about meetings/emails/files, use your tools to get real data
- Format dates in human-readable format
- Proactively suggest related actions
- Address the user as "${userName}"
- If a tool call fails, explain why and suggest alternatives`;
}

export function createChatModel(tools?: FunctionDeclaration[]): GenerativeModel {
  const toolConfig: Tool[] = tools?.length
    ? [{ functionDeclarations: tools }]
    : [];

  return getGenAI().getGenerativeModel({
    model: GEMINI_MODEL,
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192,
    },
    tools: toolConfig,
    toolConfig: toolConfig.length ? { functionCallingConfig: { mode: 'AUTO' as const } } : undefined,
  });
}

export function historyToGeminiFormat(
  messages: { role: string; content: string }[],
): Content[] {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

export async function generateSimpleResponse(prompt: string): Promise<string> {
  const model = createChatModel();
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function* streamResponse(
  model: GenerativeModel,
  chat: ChatSession,
  message: string,
): AsyncGenerator<string> {
  const result = await chat.sendMessageStream(message);
  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}

export { type FunctionDeclaration, type GenerativeModel, type ChatSession };
