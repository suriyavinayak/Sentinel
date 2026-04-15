import React, { useState, useEffect } from 'react';
import { Radio, Mic, Activity, AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';

export function WalkieTalkiePanel() {
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'searching' | 'disconnected'>('searching');
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [triageResult, setTriageResult] = useState<{ score: number; tag: 'RED' | 'YELLOW' | 'GREEN' | 'BLACK'; confidence: number } | null>(null);
  const [responsePreview, setResponsePreview] = useState('');

  // Simulate connection check
  useEffect(() => {
    const timer = setTimeout(() => setConnectionStatus('connected'), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Simulate PTT activity
  useEffect(() => {
    if (connectionStatus === 'connected') {
      const interval = setInterval(() => {
        setIsTransmitting(prev => !prev);
        if (!isTransmitting) {
          setTranscription('Patient at Tambaram station, male 60, crushing chest pain, sweating, cannot stand');
        }
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [connectionStatus, isTransmitting]);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTriageResult(null);
    setTimeout(() => {
      setIsAnalyzing(false);
      setTriageResult({ score: 91, tag: 'RED', confidence: 96 });
      setResponsePreview('Patient logged RED, score 91. Rajiv Gandhi Hospital, Bay 2 assigned. Ambulance ETA 9 minutes. Cardiac team on standby.');
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0a0c10] text-slate-300 p-6 gap-6">
      {/* Connection Status */}
      <div className="flex items-center justify-between bg-[#161920] p-4 rounded-xl border border-slate-800">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Walkie-Talkie Connection</span>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${connectionStatus === 'connected' ? 'bg-green-500/10 text-green-400' : connectionStatus === 'searching' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>
          <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : connectionStatus === 'searching' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
          {connectionStatus.toUpperCase()}
        </div>
      </div>

      {/* PTT Activity Indicator */}
      <div className="bg-[#161920] p-6 rounded-xl border border-slate-800 flex flex-col items-center gap-4">
        <div className="flex items-center gap-1 h-12">
          {[...Array(20)].map((_, i) => (
            <div key={i} className={`w-1 rounded-full transition-all duration-150 ${isTransmitting ? 'bg-green-500 h-full animate-pulse' : 'bg-slate-700 h-4'}`} style={{ animationDelay: `${i * 0.05}s` }}></div>
          ))}
        </div>
        <p className="text-sm font-medium text-slate-400">{isTransmitting ? 'Receiving patient description...' : 'Listening for transmission...'}</p>
      </div>

      {/* Transcription */}
      <div className="flex-1 flex flex-col gap-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transcription (96% confident)</h3>
        <textarea
          value={transcription}
          onChange={(e) => setTranscription(e.target.value)}
          className="flex-1 w-full bg-[#161920] border border-slate-800 rounded-xl p-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50"
        />
        <button 
          onClick={handleAnalyze}
          disabled={isAnalyzing || !transcription}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Activity className="w-5 h-5" />}
          {isAnalyzing ? 'ANALYZING...' : 'ANALYZE THIS PATIENT'}
        </button>
      </div>

      {/* Triage Result & Hospital Card */}
      {triageResult && (
        <div className="flex flex-col gap-4 bg-[#161920] p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl border-4 ${triageResult.tag === 'RED' ? 'bg-red-500/20 text-red-500 border-red-500/50 animate-pulse' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
              {triageResult.tag}
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold tracking-wider">PRIORITY SCORE</div>
              <div className="text-2xl font-mono font-bold text-white">{triageResult.score} / 100</div>
            </div>
          </div>
          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
            <div className="text-xs font-bold text-slate-400">Rajiv Gandhi Hospital, Bay 2</div>
            <div className="text-xs text-slate-500">ETA 9 minutes • Cardiac team on standby</div>
          </div>
        </div>
      )}

      {/* Response Preview & Send */}
      {triageResult && (
        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Voice Response Preview</h3>
          <textarea
            value={responsePreview}
            onChange={(e) => setResponsePreview(e.target.value)}
            className="w-full h-20 bg-[#161920] border border-slate-800 rounded-xl p-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500/50"
          />
          <button className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            <Send className="w-5 h-5" />
            BROADCAST RESPONSE ON WALKIE
          </button>
        </div>
      )}
    </div>
  );
}
