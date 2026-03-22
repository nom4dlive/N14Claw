import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Terminal, Sparkles, Paperclip, Mic, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { SoulId } from '../types';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { GEMINI_MODELS } from '../constants';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, limit } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: any;
  soulId: string;
}

export const NeuralChat: React.FC<{ 
  activeSoulId: SoulId, 
  onResponse?: (text: string) => void,
  isSpeaking?: boolean,
  onStopSpeaking?: () => void
}> = ({ activeSoulId, onResponse, isSpeaking, onStopSpeaking }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const q = query(
      collection(db, 'chat_messages'),
      orderBy('timestamp', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMessages: Message[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.soulId === activeSoulId) {
          newMessages.push({ id: doc.id, ...data } as Message);
        }
      });
      setMessages(newMessages);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'chat_messages');
    });

    return () => unsubscribe();
  }, [activeSoulId]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userContent = input;
    setInput('');
    setIsTyping(true);

    try {
      await addDoc(collection(db, 'chat_messages'), {
        role: 'user',
        content: userContent,
        soulId: activeSoulId,
        timestamp: serverTimestamp()
      });

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const recentContext = messages.slice(-5).map(m => `${m.role === 'user' ? 'User' : 'You'}: ${m.content}`).join('\n');
      
      const response = await ai.models.generateContent({
        model: GEMINI_MODELS.CORE,
        contents: `You are acting through the Soul: ${activeSoulId}. 
        Recent context:
        ${recentContext}
        
        Respond to the user's new input: "${userContent}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
        }
      });

      const responseText = response.text || 'Não consegui processar a resposta.';

      await addDoc(collection(db, 'chat_messages'), {
        role: 'assistant',
        content: responseText,
        soulId: activeSoulId,
        timestamp: serverTimestamp()
      });

      if (onResponse && response.text) {
        onResponse(response.text.substring(0, 500));
      }
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass-panel overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Conversa</h3>
            <p className="text-[9px] text-white/40 uppercase tracking-widest">Agente: {activeSoulId}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-black/20">
        <AnimatePresence initial={false}>
          {messages.map((msg, index) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border ${
                  msg.role === 'user' ? 'bg-white/5 border-white/10 text-white/40' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                }`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed relative ${
                  msg.role === 'user' ? 'bg-emerald-500/10 border border-emerald-500/20 text-white' : 'bg-white/5 border border-white/10 text-white/80'
                }`}>
                  <div className="markdown-body">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="max-w-[80%] flex gap-4 flex-row">
                <div className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border bg-emerald-500/20 border-emerald-500/30 text-emerald-400">
                  <Bot size={16} />
                </div>
                <div className="p-4 rounded-2xl text-sm leading-relaxed relative bg-white/5 border border-white/10 text-white/80 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-black/40 border-t border-white/5">
        <div className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Digite sua mensagem..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-16 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-emerald-500/50 transition-all resize-none h-20 custom-scrollbar"
          />
          <button 
            onClick={handleSend}
            className="absolute right-4 bottom-4 p-3 bg-emerald-500 rounded-xl text-black hover:bg-emerald-400 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
