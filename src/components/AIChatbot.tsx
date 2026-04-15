import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Mic, 
  Send, 
  Brain, 
  Activity, 
  Clock, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  MoreHorizontal,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

type TriageLevel = 'Stable' | 'Moderate' | 'Critical';

interface TriageState {
  level: TriageLevel;
  score: number;
  confidence: number;
  detectedSymptoms: string[];
}

export function AIChatbot({ onTriageComplete }: { onTriageComplete?: (data: any) => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello, I am your AI Health Assistant. I'm here to help analyze your symptoms and connect you with the right care. How are you feeling today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [triage, setTriage] = useState<TriageState>({
    level: 'Stable',
    score: 10,
    confidence: 0.95,
    detectedSymptoms: []
  });
  const [reasoning, setReasoning] = useState('Awaiting input for symptom analysis...');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const simulateNLP = (text: string) => {
    const lowerText = text.toLowerCase();
    const symptoms = [];
    let severityInc = 0;

    if (lowerText.includes('fever') || lowerText.includes('hot')) {
      symptoms.push('Fever');
      severityInc += 30;
    }
    if (lowerText.includes('cough') || lowerText.includes('chest')) {
      symptoms.push('Cough/Chest Pain');
      severityInc += 20;
    }
    if (lowerText.includes('breath') || lowerText.includes('shortness') || lowerText.includes('gasp')) {
      symptoms.push('Respiratory Distress');
      severityInc += 50;
    }
    if (lowerText.includes('headache') || lowerText.includes('dizzy')) {
      symptoms.push('Neurological');
      severityInc += 15;
    }

    const newScore = Math.min(100, triage.score + severityInc);
    let newLevel: TriageLevel = 'Stable';
    if (newScore > 70) newLevel = 'Critical';
    else if (newScore > 30) newLevel = 'Moderate';

    const newSymptoms = Array.from(new Set([...triage.detectedSymptoms, ...symptoms]));
    
    setTriage({
      level: newLevel,
      score: newScore,
      confidence: 0.85 + Math.random() * 0.1,
      detectedSymptoms: newSymptoms
    });

    if (newSymptoms.length > 0) {
      setReasoning(`Detected: ${newSymptoms.join(' + ')}`);
    }

    return { level: newLevel, symptoms: newSymptoms };
  };

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate NLP Processing
    const analysis = simulateNLP(inputValue);

    // Simulate AI Response
    setTimeout(() => {
      let aiResponse = "";
      if (analysis.level === 'Critical') {
        aiResponse = "I've detected severe symptoms. I am immediately alerting the emergency dispatch team. Please stay where you are.";
      } else if (analysis.symptoms.length > 0) {
        aiResponse = `I've noted your ${analysis.symptoms.join(' and ')}. Can you tell me how long these symptoms have persisted?`;
      } else {
        aiResponse = "I understand. Are you experiencing any other symptoms like fever or difficulty breathing?";
      }

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);

      if (analysis.level === 'Critical' && onTriageComplete) {
        onTriageComplete({
          id: `PAT-${Math.floor(Math.random() * 10000)}`,
          symptoms: analysis.symptoms,
          score: triage.score,
          timestamp: new Date()
        });
      }
    }, 1500);
  };

  const toggleRecording = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      // Simulate voice to text after 2 seconds
      setTimeout(() => {
        setInputValue("I have a high fever and I'm struggling to breathe.");
        setIsRecording(false);
      }, 2000);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 leading-tight">AI Health Assistant</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Connected to Triage Engine</span>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Triage Indicator (Sticky) */}
      <div className="sticky top-0 z-10 px-6 py-2 bg-white/80 backdrop-blur-md border-b border-slate-50 flex justify-center">
        <motion.div 
          animate={{ 
            scale: triage.level === 'Critical' ? [1, 1.05, 1] : 1,
            backgroundColor: triage.level === 'Critical' ? '#FEE2E2' : triage.level === 'Moderate' ? '#FEF3C7' : '#DCFCE7'
          }}
          transition={{ duration: 0.3, repeat: triage.level === 'Critical' ? Infinity : 0, repeatType: "reverse" }}
          className={`px-4 py-1.5 rounded-full flex items-center gap-2 border ${
            triage.level === 'Critical' ? 'border-red-200 text-red-700' : 
            triage.level === 'Moderate' ? 'border-yellow-200 text-yellow-700' : 
            'border-green-200 text-green-700'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="text-xs font-bold uppercase tracking-widest">
            {triage.level === 'Critical' ? '🔴 Critical' : triage.level === 'Moderate' ? '🟡 Moderate Risk' : '🟢 Stable'}
          </span>
        </motion.div>
      </div>

      {/* Chat Window */}
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto p-6 space-y-6 scroll-smooth"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] group`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.sender === 'user' 
                  ? 'bg-[#F1F5F9] text-slate-800 rounded-tr-none' 
                  : 'bg-[#EAF2FF] text-blue-900 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
                <div className={`text-[10px] font-bold text-slate-400 mt-1.5 flex items-center gap-1 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <Clock className="w-3 h-3" />
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
              <div className="bg-[#EAF2FF] px-4 py-3 rounded-2xl rounded-tl-none flex gap-1">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full"></motion.div>
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full"></motion.div>
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-blue-400 rounded-full"></motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Reasoning Box */}
      <div className="px-6 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
        <Brain className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider truncate">
          {reasoning}
        </span>
        {triage.detectedSymptoms.length > 0 && (
          <div className="ml-auto flex gap-1">
            {triage.detectedSymptoms.map((s, i) => (
              <span key={i} className="px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded text-[8px] font-bold">{s}</span>
            ))}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-1.5 border border-slate-200 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all">
          <button 
            onClick={toggleRecording}
            className={`p-2 rounded-lg transition-colors ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-400 hover:bg-slate-200'}`}
          >
            <Mic className="w-5 h-5" />
          </button>
          <input 
            type="text" 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe your symptoms..."
            className="flex-grow bg-transparent border-none focus:ring-0 text-sm py-2 px-1 text-slate-700 placeholder:text-slate-400"
          />
          <button 
            onClick={handleSend}
            disabled={!inputValue.trim()}
            className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:hover:bg-blue-600 shadow-lg shadow-blue-100"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
