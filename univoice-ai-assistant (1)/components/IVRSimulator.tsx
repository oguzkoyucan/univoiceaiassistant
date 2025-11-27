
import React, { useState, useEffect, useRef } from 'react';
import { CallSession, KnowledgeItem, ChatMessage } from '../types';
import { GoogleGenAI, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type, Chat, GenerateContentResponse } from "@google/genai";
import { analyzeTranscript, createChatSession } from '../services/geminiService';

interface IVRSimulatorProps {
  knowledgeBase: KnowledgeItem[];
  onCallComplete: (session: CallSession) => void;
}

const transferTool: FunctionDeclaration = {
  name: "transferToHuman",
  description: "Transfers the call to a human agent. Use this IMMEDIATELY if the user asks for a human, 'transfer me', 'representative', or if the user is angry/frustrated, or if the query is complex/sensitive, or if you cannot answer the question from the knowledge base.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      reason: {
        type: Type.STRING,
        description: "The specific reason for transferring the call (e.g., 'user_request', 'knowledge_gap', 'frustration', 'complexity')."
      }
    },
    required: ["reason"]
  }
};

export const IVRSimulator: React.FC<IVRSimulatorProps> = ({ knowledgeBase, onCallComplete }) => {
  const [mode, setMode] = useState<'voice' | 'text'>('voice');
  const [isActive, setIsActive] = useState(false);
  const [language, setLanguage] = useState<'tr' | 'en'>('tr');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isModelSpeaking, setIsModelSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [systemLogs, setSystemLogs] = useState<string[]>([]);

  // Refs for Audio
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  
  // Refs for Text Chat
  const chatSessionRef = useRef<Chat | null>(null);
  
  // Common Refs
  const transferReasonRef = useRef<string | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]); // Keep track for closures
  const currentInputRef = useRef('');
  const currentOutputRef = useRef('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Sync state to ref
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [systemLogs]);

  useEffect(() => {
    return () => { disconnect(false); }; // cleanup without saving
  }, []);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString().split(' ')[0];
    setSystemLogs(prev => [...prev, `[${time}] ${msg}`]);
  };

  const buildSystemInstruction = () => {
    const kbText = knowledgeBase.map(item => 
      `Category: ${item.category}
       Q (TR): ${item.question_tr} | A (TR): ${item.answer_tr}
       Q (EN): ${item.question_en} | A (EN): ${item.answer_en}`
    ).join('\n---\n');

    return `
      You are UniVoice, the intelligent voice assistant for the University Student Affairs.
      
      Context:
      - Current Language Setting: ${language === 'tr' ? 'Turkish' : 'English'} (Adapt to the user's spoken language, but prefer the setting).
      - Tone: Professional, helpful, concise, and friendly.
      - Task: Answer student queries using ONLY the provided Knowledge Base.
      
      Knowledge Base:
      ${kbText}
      
      Rules:
      1. Keep responses short (under 2-3 sentences) as this is a voice conversation.
      2. If the answer is not in the Knowledge Base, politely apologize and IMMEDIATELY use the 'transferToHuman' tool. Do not try to make up an answer.
      3. If the user specifically asks to speak to a person, agent, or transfer, use the 'transferToHuman' tool.
      4. Assess user sentiment and query complexity. If the user seems angry/frustrated, or if the topic is too complex or sensitive for an automated response, use the 'transferToHuman' tool with reason 'sentiment_or_complexity'.
      5. Do not make up facts.
    `;
  };

  const startSession = async () => {
    setError(null);
    setIsActive(true);
    transferReasonRef.current = null;
    setSystemLogs([]);
    addLog("System Initializing...");
    addLog(`Mode: ${mode.toUpperCase()} | Language: ${language.toUpperCase()}`);
    addLog("Loading Knowledge Base into Context Window...");
    
    setMessages([{
      role: 'system',
      text: mode === 'voice' 
        ? (language === 'tr' ? "Bağlanıyor (Ses)..." : "Connecting (Voice)...")
        : (language === 'tr' ? "Sohbet başlatılıyor..." : "Starting chat..."),
      timestamp: Date.now()
    }]);

    if (mode === 'voice') {
      await startVoiceSession();
    } else {
      startTextSession();
    }
  };

  const startTextSession = () => {
    try {
      const chat = createChatSession(knowledgeBase, language);
      if (!chat) throw new Error("Could not initialize chat (API Key missing?)");
      chatSessionRef.current = chat;
      addLog("Chat Session Established.");
      setMessages(prev => [...prev, {
        role: 'system',
        text: language === 'tr' ? "Sohbet başladı. Lütfen sorunuzu yazın." : "Chat started. Please type your question.",
        timestamp: Date.now()
      }]);
    } catch (err: any) {
      setError(err.message);
      setIsActive(false);
    }
  };

  const handleTextMessageSend = async () => {
    if (!inputText.trim() || !chatSessionRef.current) return;
    
    const text = inputText;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text, timestamp: Date.now() }]);
    addLog(`User Input Received: "${text.substring(0, 20)}..."`);
    addLog("Performing RAG Retrieval...");

    try {
      const result = await chatSessionRef.current.sendMessageStream({ message: text });
      
      let fullResponse = "";
      setMessages(prev => [...prev, { role: 'model', text: "...", timestamp: Date.now() }]); // Placeholder

      for await (const chunk of result) {
        // Handle Tool Calls in stream
        const c = chunk as GenerateContentResponse;
        const toolCalls = (c as any).functionCalls; 
        if (toolCalls && toolCalls.length > 0) {
           for (const fc of toolCalls) {
             if (fc.name === 'transferToHuman') {
                transferReasonRef.current = fc.args['reason'] as string;
                addLog(`DECISION: Transfer Triggered (Reason: ${transferReasonRef.current})`);
                setMessages(prev => [...prev, { role: 'system', text: `📞 Transferring to agent... (${fc.args['reason']})`, timestamp: Date.now() }]);
                setTimeout(() => disconnect(true), 2000);
                return; 
             }
           }
        }

        const chunkText = c.text;
        if (chunkText) {
          fullResponse += chunkText;
          setMessages(prev => {
            const newArr = [...prev];
            newArr[newArr.length - 1].text = fullResponse;
            return newArr;
          });
        }
      }
      addLog("Response Generated via RAG.");

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'system', text: "Error getting response.", timestamp: Date.now() }]);
    }
  };

  const startVoiceSession = async () => {
    try {
      const apiKey = process.env.API_KEY || '';
      if (!apiKey) throw new Error("API Key missing");

      const ai = new GoogleGenAI({ apiKey });
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      await inputAudioContextRef.current.resume();
      await outputAudioContextRef.current.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      addLog("WebRTC Audio Stream: Connected");

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            addLog("Gemini Live WebSocket: OPEN");
            setMessages(prev => [...prev, {
              role: 'system',
              text: language === 'tr' ? "Bağlandı! Konuşabilirsiniz." : "Connected! Speak now.",
              timestamp: Date.now()
            }]);
            
            if (!inputAudioContextRef.current) return;
            const source = inputAudioContextRef.current.createMediaStreamSource(stream);
            const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current = processor;

            processor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }))
                .catch(() => {});
            };

            source.connect(processor);
            processor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: (msg) => handleVoiceMessage(msg),
          onclose: () => addLog("Gemini Live WebSocket: CLOSED"),
          onerror: (err) => {
            console.error("Session error", err);
            addLog(`ERROR: ${err.message}`);
            setError(err.message || "Connection error");
            if (err.message && (err.message.includes('Fatal') || err.message.includes('close'))) {
              disconnect(false);
            }
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          tools: [{ functionDeclarations: [transferTool] }],
          systemInstruction: buildSystemInstruction(),
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        }
      });
      sessionRef.current = sessionPromise;
    } catch (err: any) {
      setError(err.message);
      setIsActive(false);
    }
  };

  const handleVoiceMessage = async (message: LiveServerMessage) => {
    const serverContent = message.serverContent;

    if (message.toolCall) {
      for (const fc of message.toolCall.functionCalls) {
        if (fc.name === 'transferToHuman') {
          const reason = fc.args['reason'] as string;
          transferReasonRef.current = reason;
          addLog(`DECISION TREE: Routing to Human Agent (Reason: ${reason})`);
          setMessages(prev => [...prev, { role: 'system', text: `📞 Transferring call... (Reason: ${reason})`, timestamp: Date.now() }]);
          
          if (sessionRef.current) {
              sessionRef.current.then((s: any) => s.sendToolResponse({
                functionResponses: [{ id: fc.id, name: fc.name, response: { result: "Transfer initiated." } }]
              }));
          }
          setTimeout(() => disconnect(true), 4000);
        }
      }
    }

    if (serverContent?.inputTranscription) {
        const text = serverContent.inputTranscription.text;
        if (text && !currentInputRef.current.endsWith(text)) {
            currentInputRef.current += text;
        }
    }
    
    if (serverContent?.outputTranscription) {
        currentOutputRef.current += serverContent.outputTranscription.text;
    }

    if (serverContent?.turnComplete) {
      const userText = currentInputRef.current.trim();
      const modelText = currentOutputRef.current.trim();
      if (userText) {
        setMessages(prev => [...prev, { role: 'user', text: userText, timestamp: Date.now() }]);
        addLog(`STT (User): "${userText}"`);
        addLog(`INTENT: Querying Knowledge Base...`);
        currentInputRef.current = '';
      }
      if (modelText) {
        setMessages(prev => [...prev, { role: 'model', text: modelText, timestamp: Date.now() }]);
        addLog(`TTS (Agent): Generating Audio Response`);
        currentOutputRef.current = '';
      }
    }

    const audioData = serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (audioData && outputAudioContextRef.current) {
       setIsModelSpeaking(true);
       const ctx = outputAudioContextRef.current;
       
       try {
         const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
         const now = ctx.currentTime;
         nextStartTimeRef.current = Math.max(nextStartTimeRef.current, now);
         const source = ctx.createBufferSource();
         source.buffer = audioBuffer;
         source.connect(ctx.destination);
         source.onended = () => {
            sourcesRef.current.delete(source);
            if (sourcesRef.current.size === 0) setTimeout(() => setIsModelSpeaking(false), 200);
         };
         source.start(nextStartTimeRef.current);
         nextStartTimeRef.current += audioBuffer.duration;
         sourcesRef.current.add(source);
       } catch (e) {
         console.error("Audio decode error", e);
       }
    }

    if (serverContent?.interrupted) {
      addLog("INTERRUPT: User spoke while agent was speaking.");
      sourcesRef.current.forEach(s => s.stop());
      sourcesRef.current.clear();
      nextStartTimeRef.current = 0;
      setIsModelSpeaking(false);
      currentOutputRef.current = '';
    }
  };

  const disconnect = async (saveSession = true) => {
    // Stop Voice Stuff
    if (sessionRef.current) {
      sessionRef.current.then((s: any) => s.close()).catch(() => {});
      sessionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close().catch(() => {});
      inputAudioContextRef.current = null;
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close().catch(() => {});
      outputAudioContextRef.current = null;
    }

    chatSessionRef.current = null;
    addLog("Session Ended.");

    if (saveSession && isActive) {
      setIsAnalyzing(true);
      addLog("POST-PROCESS: Generating Sentiment Analysis & Summary...");
      const analysis = await analyzeTranscript(messagesRef.current, language);
      
      const isTransfer = !!transferReasonRef.current || analysis.status === 'forwarded';
      
      onCallComplete({
        id: `call_${Date.now()}`,
        customerName: mode === 'voice' ? "Student (Voice)" : "Student (Chat)",
        startTime: Date.now(), 
        duration: 45, // approximated
        language: language,
        status: isTransfer ? 'forwarded' : 'completed',
        sentimentScore: analysis.sentimentScore || 75,
        topics: analysis.topics || (isTransfer ? ['Transfer'] : ['General']),
        messages: messagesRef.current,
        summary: analysis.summary || "No summary available.",
        transferReason: transferReasonRef.current || analysis.transferReason
      });
      setIsAnalyzing(false);
    }

    setIsActive(false);
    setIsModelSpeaking(false);
  };

  // --- Audio Utilities ---
  function createBlob(data: Float32Array): Blob {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = Math.max(-32768, Math.min(32767, data[i] * 32768));
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }
  function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) { binary += String.fromCharCode(bytes[i]); }
    return btoa(binary);
  }
  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) { bytes[i] = binaryString.charCodeAt(i); }
    return bytes;
  }
  async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) { channelData[i] = dataInt16[i * numChannels + channel] / 32768.0; }
    }
    return buffer;
  }

  return (
    <div className="flex flex-col h-full items-center justify-center p-4 gap-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-slate-800 flex flex-col h-[600px]">
        
        {/* Phone Header */}
        <div className="bg-slate-800 text-white p-4">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-red-500 animate-pulse' : 'bg-slate-500'}`}></div>
              <span className="font-semibold tracking-wide">UniVoice Assistant</span>
            </div>
            <div className="flex bg-slate-700 rounded-lg p-1">
              <button onClick={() => !isActive && setMode('voice')} className={`px-2 py-1 text-xs rounded ${mode === 'voice' ? 'bg-slate-500 text-white' : 'text-slate-400'}`}>Voice</button>
              <button onClick={() => !isActive && setMode('text')} className={`px-2 py-1 text-xs rounded ${mode === 'text' ? 'bg-slate-500 text-white' : 'text-slate-400'}`}>Text</button>
            </div>
          </div>
          <div className="flex gap-2 justify-center">
             <button onClick={() => setLanguage('tr')} disabled={isActive} className={`text-xs px-3 py-1 rounded-full ${language === 'tr' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'}`}>TR</button>
             <button onClick={() => setLanguage('en')} disabled={isActive} className={`text-xs px-3 py-1 rounded-full ${language === 'en' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'}`}>EN</button>
          </div>
        </div>

        {/* Screen Area */}
        {!isActive && !isAnalyzing ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 p-8 text-center">
            <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center mb-6 border-4 border-indigo-100 relative">
              {mode === 'voice' ? (
                 <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
              ) : (
                 <svg className="w-12 h-12 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              {mode === 'voice' ? 'Voice Support' : 'Live Chat Support'}
            </h2>
            <p className="text-slate-500 mb-8 text-sm">
              {mode === 'voice' ? 'Speak naturally with our AI assistant.' : 'Type your questions to get instant answers.'}
            </p>
            {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}

            <button 
              onClick={startSession}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-8 py-4 rounded-full font-bold text-lg shadow-lg transform transition hover:scale-105 active:scale-95 w-full"
            >
              Start {mode === 'voice' ? 'Call' : 'Chat'}
            </button>
          </div>
        ) : isAnalyzing ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
            <h3 className="text-lg font-semibold text-slate-700">Analyzing Conversation...</h3>
            <p className="text-sm text-slate-500">Generating sentiment score and summary.</p>
          </div>
        ) : (
          <div className="flex-1 bg-slate-100 flex flex-col relative">
             {/* Visualizer Header */}
             {mode === 'voice' && (
               <div className={`h-24 flex items-center justify-center transition-colors duration-500 ${transferReasonRef.current ? 'bg-orange-100' : 'bg-slate-200'}`}>
                  {transferReasonRef.current ? (
                     <div className="text-orange-600 font-bold flex flex-col items-center animate-pulse text-sm">
                        <span>Transferring...</span>
                     </div>
                  ) : isModelSpeaking ? (
                     <div className="flex items-center gap-1 h-8">
                       {[...Array(6)].map((_, i) => (
                         <div key={i} className="w-1.5 bg-indigo-500 rounded-full animate-bounce" style={{height: '100%', animationDuration: `${0.4 + Math.random() * 0.4}s`}}></div>
                       ))}
                     </div>
                  ) : (
                    <div className="flex items-center gap-2 text-slate-500 text-xs font-medium animate-pulse">
                      <div className="w-2 h-2 bg-slate-400 rounded-full"></div>Listening...
                    </div>
                  )}
               </div>
             )}

             {/* Chat Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/50 scroll-smooth">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div 
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm whitespace-pre-wrap
                      ${msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-br-none' 
                        : msg.role === 'system' ? 'bg-slate-200 text-slate-600 text-xs italic border border-slate-300 mx-auto'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'}`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area (Text Mode) */}
            {mode === 'text' && (
               <div className="p-2 bg-white border-t border-slate-200">
                 <div className="flex gap-2">
                   <input 
                     type="text" 
                     value={inputText}
                     onChange={(e) => setInputText(e.target.value)}
                     onKeyDown={(e) => e.key === 'Enter' && handleTextMessageSend()}
                     placeholder="Type a message..."
                     className="flex-1 border border-slate-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
                   />
                   <button 
                     onClick={handleTextMessageSend}
                     className="bg-indigo-600 text-white rounded-full p-2 hover:bg-indigo-700"
                   >
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                   </button>
                 </div>
               </div>
            )}

            {/* End Button */}
            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <button 
                onClick={() => disconnect(true)} 
                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-100 transition-all transform active:scale-95 text-sm"
              >
                End {mode === 'voice' ? 'Call' : 'Chat'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Simulated Backend Logs */}
      <div className="w-full max-w-md bg-slate-900 rounded-xl p-4 h-40 overflow-y-auto border border-slate-700 shadow-inner font-mono text-[10px] text-green-400">
        <div className="text-slate-500 border-b border-slate-700 pb-1 mb-2 sticky top-0 bg-slate-900 font-bold">
          &gt; SYSTEM LOGS (Backend Simulation)
        </div>
        {systemLogs.length === 0 && <span className="text-slate-600">Waiting for call...</span>}
        {systemLogs.map((log, i) => (
           <div key={i} className="mb-1 break-words">{log}</div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};
