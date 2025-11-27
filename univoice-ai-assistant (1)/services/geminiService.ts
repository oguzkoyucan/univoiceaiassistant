
import { GoogleGenAI, Type, Chat } from "@google/genai";
import { KnowledgeItem, AgentResponse, CallSession, ChatMessage } from '../types';

const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

// --- Text Chat Mode Helper ---
export const createChatSession = (
  knowledgeBase: KnowledgeItem[], 
  language: 'tr' | 'en'
) => {
  if (!apiKey) return null;

  const kbText = knowledgeBase.map(item => 
    `Category: ${item.category}
     Q (TR): ${item.question_tr} | A (TR): ${item.answer_tr}
     Q (EN): ${item.question_en} | A (EN): ${item.answer_en}`
  ).join('\n---\n');

  const systemInstruction = `
    You are UniVoice, the intelligent assistant for the University Student Affairs.
    Context:
    - Current Language Setting: ${language === 'tr' ? 'Turkish' : 'English'} (Adapt to the user's input).
    - Tone: Professional, helpful, concise.
    - Task: Answer student queries using ONLY the provided Knowledge Base.
    
    Knowledge Base:
    ${kbText}
    
    Rules:
    1. Keep responses short.
    2. If the answer is not in the Knowledge Base, apologize and suggest transferring to a human agent.
    3. If the user asks to transfer, or is angry, use the 'transferToHuman' tool.
  `;

  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction,
      tools: [{ 
        functionDeclarations: [{
          name: "transferToHuman",
          description: "Transfers the call to a human agent.",
          parameters: {
            type: Type.OBJECT,
            properties: {
              reason: { type: Type.STRING }
            },
            required: ["reason"]
          }
        }]
      }]
    }
  });
};


// --- Post-Call Analysis ---
export const analyzeTranscript = async (
  messages: ChatMessage[],
  language: 'tr' | 'en'
): Promise<Partial<CallSession>> => {
  if (!apiKey || messages.length === 0) return {};

  const transcript = messages.map(m => `${m.role}: ${m.text}`).join('\n');

  const prompt = `
    Analyze the following customer service transcript.
    Language: ${language}
    
    Transcript:
    ${transcript}
    
    Output strictly valid JSON with:
    - sentimentScore: number (0-100)
    - topics: array of strings (max 3 main topics)
    - status: 'completed' or 'forwarded'
    - summary: string (1 sentence summary)
    - transferReason: string (if status is forwarded, choose from: 'sentiment', 'complexity', 'user_request', 'knowledge_gap'. If completed, leave empty)
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentimentScore: { type: Type.NUMBER },
            topics: { type: Type.ARRAY, items: { type: Type.STRING } },
            status: { type: Type.STRING },
            summary: { type: Type.STRING },
            transferReason: { type: Type.STRING }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return {};
    
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Analysis failed:", error);
    return {
      sentimentScore: 50,
      topics: ["Unknown"],
      status: "completed",
      summary: "Analysis failed."
    };
  }
};
