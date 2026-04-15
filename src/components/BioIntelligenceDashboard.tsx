import React, { useState } from 'react';
import { Shield, Activity, ShieldAlert, MapPin, Zap, AlertTriangle, Search, Layers, Filter, Clock, User, ArrowLeft, TrendingUp, Users, CheckCircle2, ChevronRight, Stethoscope, Truck, Hospital, AlertCircle, Timer, Brain, Maximize } from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import { ContainmentSection } from './ContainmentSection';
import { AIChatbot } from './AIChatbot';
import { LogisticsSection } from './LogisticsSection';
import { ResourceLogisticsPanel } from './ResourceLogisticsPanel';

interface Patient {
  id: string;
  name: string;
  age: number;
  symptoms: string[];
  score: number;
  timestamp: Date;
  status: 'Critical' | 'Moderate' | 'Stable';
  stage: 'AI-Monitored' | 'Pending Consult' | 'Dispatched';
  vitals: {
    bp: string;
    o2: number;
  };
  lastCheckIn: Date;
  aiRecommendation: string;
  riskScore: number;
  waitTime: number; // in seconds
  assignedDoctor?: string;
  ambulanceId?: string;
  eta?: number; // in seconds
  hospital?: string;
  bedNo?: string;
}

export function BioIntelligenceDashboard({ onBack, onSwitchMode }: { onBack: () => void, onSwitchMode: () => void, key?: React.Key }) {
  const [activeTab, setActiveTab] = useState<'Bio-Intel' | 'Containment' | 'Chatbot' | 'Patients' | 'Logistics'>('Bio-Intel');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [mapMode, setMapMode] = useState<'2D' | 'Topology' | 'Heatmap'>('Heatmap');
  const [isTimelineOpen, setIsTimelineOpen] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<{ id: string, name: string, risk: number, rate: string, x: number, y: number } | null>(null);
  const [toasts, setToasts] = useState<{ id: string, message: string, type: 'info' | 'warning' | 'critical' }[]>([]);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const showToast = (message: string, type: 'info' | 'warning' | 'critical' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
  };

  const hotspots = [
    { id: 'Z-B', name: 'Zone B', risk: 0.84, rate: '+12%', x: 45, y: 35 },
    { id: 'Z-D', name: 'Zone D', risk: 0.62, rate: '+5%', x: 65, y: 55 },
    { id: 'S-7', name: 'Sector 7', risk: 0.91, rate: '+24%', x: 30, y: 70 },
  ];

  const handleMapMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - mapOffset.x, y: e.clientY - mapOffset.y });
  };

  const handleMapMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setMapOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMapMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoom = (delta: number) => {
    setMapZoom(prev => Math.min(Math.max(prev + delta, 0.5), 3));
  };

  React.useEffect(() => {
    const interval = setInterval(() => {
      setPatients(prev => prev.map(p => {
        const updates: Partial<Patient> = {};
        if (p.stage === 'Pending Consult') {
          updates.waitTime = (p.waitTime || 0) + 1;
        }
        if (p.stage === 'Dispatched' && p.eta && p.eta > 0) {
          updates.eta = p.eta - 1;
        }
        return Object.keys(updates).length > 0 ? { ...p, ...updates } : p;
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const movePatient = (id: string, newStage: Patient['stage']) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, stage: newStage } : p));
  };

  const handleTriageComplete = (data: any) => {
    const status = data.score > 70 ? 'Critical' : data.score > 30 ? 'Moderate' : 'Stable';
    const newPatient: Patient = {
      id: data.id || `P-${Math.floor(Math.random() * 10000)}`,
      name: data.name || "Anonymous Patient",
      age: data.age || 35,
      symptoms: data.symptoms || [],
      score: data.score,
      timestamp: new Date(),
      status: status,
      stage: status === 'Critical' ? 'Dispatched' : status === 'Moderate' ? 'Pending Consult' : 'AI-Monitored',
      vitals: {
        bp: `${110 + Math.floor(Math.random() * 30)}/${70 + Math.floor(Math.random() * 20)}`,
        o2: 94 + Math.floor(Math.random() * 6)
      },
      lastCheckIn: new Date(),
      aiRecommendation: status === 'Critical' ? "Immediate dispatch required." : status === 'Moderate' ? "Doctor consultation pending." : "Continuous AI monitoring.",
      riskScore: data.score,
      waitTime: 0,
      assignedDoctor: status === 'Moderate' ? "Unassigned" : undefined,
      ambulanceId: status === 'Critical' ? `AMB-${Math.floor(Math.random() * 999)}` : undefined,
      eta: status === 'Critical' ? 480 : undefined,
      hospital: status === 'Critical' ? "Central General" : undefined,
      bedNo: status === 'Critical' ? `B-${Math.floor(Math.random() * 50)}` : undefined
    };
    setPatients(prev => [newPatient, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] font-sans text-slate-900 flex">
      {/* Sidebar */}
      <nav className="w-20 bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6 shrink-0 z-20">
        {(activeTab === 'Containment' || activeTab === 'Chatbot') && (
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors mb-2" title="Back to Dashboard">
            <ArrowLeft className="w-6 h-6" />
          </button>
        )}
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-100">
          <Shield className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-6 w-full items-center">
          {[
            { icon: Activity, label: 'Bio-Intel' },
            { icon: ShieldAlert, label: 'Containment' },
            { icon: Search, label: 'Chatbot' },
            { icon: User, label: 'Patients' },
            { icon: Layers, label: 'Logistics' },
          ].map((item, i) => (
            <button 
              key={i} 
              onClick={() => setActiveTab(item.label as any)}
              className={`flex flex-col items-center gap-1 transition-all ${activeTab === item.label ? 'text-blue-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <item.icon className={`w-6 h-6 ${activeTab === item.label ? 'drop-shadow-[0_0_8px_rgba(37,99,235,0.3)]' : ''}`} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-auto">
          {/* User image removed as requested */}
          <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-slate-400">
            <User className="w-6 h-6" />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Toast System */}
        <div className="absolute bottom-8 right-8 z-50 flex flex-col gap-3 pointer-events-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className={`pointer-events-auto px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-3 min-w-[280px] ${
                  toast.type === 'critical' ? 'bg-red-600 border-red-500 text-white' :
                  toast.type === 'warning' ? 'bg-orange-500 border-orange-400 text-white' :
                  'bg-slate-900 border-slate-800 text-white'
                }`}
              >
                {toast.type === 'critical' ? <AlertTriangle className="w-5 h-5" /> : 
                 toast.type === 'warning' ? <AlertCircle className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                <span className="text-xs font-bold">{toast.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Expanded Timeline Panel */}
        <AnimatePresence>
          {isTimelineOpen && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-y-0 right-0 w-[400px] bg-white shadow-2xl z-40 border-l border-slate-200 flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tighter">Anomaly Timeline</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Historical Event Log</p>
                </div>
                <button 
                  onClick={() => setIsTimelineOpen(false)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 rotate-180" />
                </button>
              </div>
              <div className="flex-grow overflow-y-auto p-6 space-y-8 custom-scrollbar">
                {[
                  { date: 'Today', events: [
                    { title: "Viral RNA spike +320%", zone: "Zone B", time: "16:45", type: 'critical' },
                    { title: "Humidity Threshold Breach", zone: "Sector 4", time: "16:31", type: 'warning' },
                    { title: "Station 02 Recalibration", zone: "Zone A", time: "15:12", type: 'info' }
                  ]},
                  { date: 'Yesterday', events: [
                    { title: "Baseline Reset Successful", zone: "Global", time: "23:00", type: 'info' },
                    { title: "Thermal Anomaly Detected", zone: "Cluster X", time: "19:45", type: 'warning' },
                    { title: "Node 12 Maintenance", zone: "Sector 2", time: "14:20", type: 'info' }
                  ]}
                ].map((group, idx) => (
                  <div key={idx} className="space-y-4">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100 pb-2">{group.date}</div>
                    {group.events.map((event, eIdx) => (
                      <div key={eIdx} className="relative pl-6 border-l-2 border-slate-100 py-1">
                        <div className={`absolute left-[-5px] top-2 w-2 h-2 rounded-full ${
                          event.type === 'critical' ? 'bg-red-500' : 
                          event.type === 'warning' ? 'bg-orange-500' : 'bg-blue-500'
                        }`} />
                        <div className="text-xs font-black text-slate-900">{event.title}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{event.zone}</span>
                          <span className="text-[9px] font-bold text-slate-300">•</span>
                          <span className="text-[9px] font-bold text-slate-400">{event.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100">
                <button className="w-full py-3 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                  Export Full Report (PDF)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeTab === 'Bio-Intel' ? (
            <motion.div 
              key="bio-intel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-8 pb-8 flex-grow grid grid-cols-12 gap-6 overflow-y-auto custom-scrollbar"
            >
              {/* Integrated Header */}
              <div className="col-span-12 flex items-center justify-between py-6 shrink-0">
                <div className="flex items-center gap-4">
                  <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors" title="Back to Dashboard">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Bio-Intelligence Surveillance</h2>
                    <p className="text-slate-500 text-sm font-medium">Real-time pathogenic anomaly detection & spatial analysis</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">System Active</span>
                  </div>
                  <div className="h-8 w-px bg-slate-200 mx-2" />
                  <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
                    <Maximize className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {/* Left: Environmental Load */}
              <div className="col-span-3 flex flex-col gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                  <div className="absolute inset-0 bg-blue-50/5 pointer-events-none" />
                  <h3 className="text-sm font-bold text-slate-500 mb-6 flex justify-between uppercase tracking-widest relative z-10">Environmental Load <span>ⓘ</span></h3>
                  <div className="relative h-40 flex items-center justify-center z-10">
                    <motion.div 
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="text-center"
                    >
                      <div className="text-5xl font-black text-slate-900">0.72</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Regional Risk</div>
                      <div className="text-sm font-bold text-orange-500 mt-1">Elevated Risk</div>
                    </motion.div>
                  </div>
                  <div className="space-y-4 mt-6 relative z-10">
                    <div className="bg-blue-50/30 p-4 rounded-xl border border-blue-100/50 hover:bg-blue-50/50 transition-colors">
                      <div className="text-xs font-bold text-blue-400 mb-1 uppercase tracking-wider">Viral Load Spike</div>
                      <div className="text-2xl font-bold text-slate-900">+320%</div>
                      <div className="text-xs text-slate-500">VS LAST 24H AVERAGE</div>
                    </div>
                    <div className="bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/50 hover:bg-emerald-50/50 transition-colors">
                      <div className="text-xs font-bold text-emerald-400 mb-1 uppercase tracking-wider">Humidity Factor</div>
                      <div className="text-2xl font-bold text-slate-900">84%</div>
                      <div className="text-xs text-slate-500 font-medium">OPTIMAL TRANSMISSION RANGE</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Center: Transmission Analysis */}
              <div className="col-span-6 flex flex-col gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex-grow flex flex-col relative overflow-hidden group hover:shadow-md transition-all">
                  <div className="absolute inset-0 bg-slate-50/5 pointer-events-none" />
                  <div className="flex justify-between items-center mb-6 relative z-10">
                    <h3 className="text-sm font-bold text-slate-500 flex items-center gap-2 uppercase tracking-widest"><MapPin className="w-4 h-4"/> Spatial Transmission Analysis</h3>
                    <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-bold shadow-inner">
                      {(['2D', 'Topology', 'Heatmap'] as const).map(mode => (
                        <button 
                          key={mode}
                          onClick={() => setMapMode(mode)}
                          className={`px-3 py-1 rounded transition-all ${mapMode === mode ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div 
                    className="flex-grow bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden cursor-move select-none"
                    onMouseDown={handleMapMouseDown}
                    onMouseMove={handleMapMouseMove}
                    onMouseUp={handleMapMouseUp}
                    onMouseLeave={handleMapMouseUp}
                  >
                    {/* Map Content Wrapper for Zoom/Pan */}
                    <motion.div 
                      className="absolute inset-0 w-full h-full"
                      animate={{ 
                        scale: mapZoom,
                        x: mapOffset.x,
                        y: mapOffset.y
                      }}
                      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                    >
                      {/* Simulated Map Background */}
                      <div className="absolute inset-0 opacity-30">
                        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                          <path d="M0,20 Q25,10 50,20 T100,20 V100 H0 Z" fill="#1e293b" />
                          <path d="M0,50 Q30,40 60,50 T100,50 V100 H0 Z" fill="#0f172a" />
                          <circle cx="20" cy="30" r="15" fill="#334155" opacity="0.5" />
                          <circle cx="80" cy="70" r="20" fill="#334155" opacity="0.5" />
                        </svg>
                      </div>

                      {/* Topology Links */}
                      {mapMode === 'Topology' && (
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                          {hotspots.map((h, i) => hotspots.slice(i + 1).map((h2, j) => (
                            <motion.line
                              key={`${h.id}-${h2.id}`}
                              x1={`${h.x}%`} y1={`${h.y}%`}
                              x2={`${h2.x}%`} y2={`${h2.y}%`}
                              stroke="rgba(59, 130, 246, 0.3)"
                              strokeWidth="1"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 2, repeat: Infinity }}
                            />
                          )))}
                        </svg>
                      )}

                      {/* Heatmap Gradients */}
                      {mapMode === 'Heatmap' && (
                        <div className="absolute inset-0 pointer-events-none">
                          {hotspots.map(h => (
                            <div 
                              key={h.id}
                              className="absolute rounded-full blur-3xl opacity-40 animate-pulse"
                              style={{ 
                                left: `${h.x}%`, 
                                top: `${h.y}%`, 
                                width: '150px', 
                                height: '150px', 
                                backgroundColor: h.risk > 0.8 ? '#ef4444' : '#f59e0b',
                                transform: 'translate(-50%, -50%)'
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {/* Hotspots */}
                      {hotspots.map(h => (
                        <motion.button
                          key={h.id}
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedHotspot(h);
                          }}
                          className="absolute z-20 group"
                          style={{ left: `${h.x}%`, top: `${h.y}%`, transform: 'translate(-50%, -50%)' }}
                        >
                          <div className={`w-4 h-4 rounded-full border-2 border-white shadow-lg ${h.risk > 0.8 ? 'bg-red-500' : 'bg-orange-500'} relative`}>
                            <div className={`absolute inset-0 rounded-full animate-ping ${h.risk > 0.8 ? 'bg-red-400' : 'bg-orange-400'}`} />
                          </div>
                          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-slate-900/90 backdrop-blur-sm text-white text-[8px] font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {h.name} • Risk: {Math.round(h.risk * 100)}%
                          </div>
                        </motion.button>
                      ))}
                    </motion.div>

                    {/* Map Controls Overlay */}
                    <div className="absolute top-4 left-4 z-30 flex flex-col gap-2">
                      <button 
                        onClick={() => handleZoom(0.2)}
                        className="w-8 h-8 bg-white/90 backdrop-blur rounded-lg shadow-lg flex items-center justify-center text-slate-600 hover:bg-white transition-colors font-bold"
                      >
                        +
                      </button>
                      <button 
                        onClick={() => handleZoom(-0.2)}
                        className="w-8 h-8 bg-white/90 backdrop-blur rounded-lg shadow-lg flex items-center justify-center text-slate-600 hover:bg-white transition-colors font-bold"
                      >
                        -
                      </button>
                      <button 
                        onClick={() => {
                          setMapZoom(1);
                          setMapOffset({ x: 0, y: 0 });
                        }}
                        className="w-8 h-8 bg-white/90 backdrop-blur rounded-lg shadow-lg flex items-center justify-center text-slate-600 hover:bg-white transition-colors"
                      >
                        <Maximize className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Hotspot Detail Panel */}
                    <AnimatePresence>
                      {selectedHotspot && (
                        <motion.div
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="absolute top-4 right-4 w-48 bg-white/95 backdrop-blur-md rounded-xl border border-slate-200 shadow-2xl p-4 z-30"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">{selectedHotspot.name}</h4>
                            <button onClick={() => setSelectedHotspot(null)} className="text-slate-400 hover:text-slate-600">×</button>
                          </div>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Risk Level</span>
                              <span className={`text-xs font-black ${selectedHotspot.risk > 0.8 ? 'text-red-600' : 'text-orange-600'}`}>
                                {Math.round(selectedHotspot.risk * 100)}%
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Spread Rate</span>
                              <span className="text-xs font-black text-slate-900">{selectedHotspot.rate}</span>
                            </div>
                            <div className="pt-2 border-t border-slate-100 flex gap-2">
                              <button 
                                onClick={() => {
                                  setActiveTab('Containment');
                                  showToast(`Navigating to ${selectedHotspot.name} containment map`, 'info');
                                }}
                                className="flex-1 py-1.5 bg-blue-600 text-white text-[9px] font-bold rounded-lg hover:bg-blue-700 transition-all"
                              >
                                Containment
                              </button>
                              <button 
                                onClick={() => showToast(`Alert sent to ${selectedHotspot.name} response team`, 'warning')}
                                className="flex-1 py-1.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded-lg hover:bg-slate-200 transition-all"
                              >
                                Alert Team
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="absolute bottom-4 left-4 z-20">
                      <button onClick={() => setActiveTab('Containment')} className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg shadow-lg shadow-blue-900/20 hover:bg-blue-700 transition-all flex items-center gap-2 active:scale-95">
                        <Layers className="w-3 h-3" /> Open Containment Map
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-6 mt-6 text-center relative z-10">
                    <div className="p-3 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Population Exposed</div>
                      <div className="text-xl font-bold text-slate-900">142,500</div>
                    </div>
                    <div className="p-3 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Active Clusters</div>
                      <div className="text-xl font-bold text-slate-900">08</div>
                    </div>
                    <div className="p-3 rounded-xl hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Nodes Online</div>
                      <div className="text-xl font-bold text-slate-900">24 / 24</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Anomaly Feed */}
              <div className="col-span-3 flex flex-col gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex-grow overflow-hidden flex flex-col relative group hover:shadow-md transition-all">
                  <div className="absolute inset-0 bg-red-50/5 pointer-events-none" />
                  <h3 className="text-sm font-bold text-slate-500 mb-6 uppercase tracking-widest relative z-10">Anomaly Feed (Live)</h3>
                  <div className="space-y-6 overflow-y-auto flex-grow custom-scrollbar pr-2 relative z-10">
                    {[
                      { title: "Viral RNA spike +320% (Zone B)", time: "JUST NOW", critical: true, hotspotId: 'Z-B' },
                      { title: "Humidity >82% sustained (Sector 4)", time: "14 MINS AGO", critical: true },
                      { title: "Minor fluctuation detected in Station 02", time: "42 MINS AGO", critical: false },
                      { title: "Monitoring Node 12: Baseline reset successful", time: "1 HOUR AGO", critical: false },
                      { title: "Thermal anomaly: Incinerator Cluster X", time: "3 HOURS AGO", critical: false },
                      { title: "Wind shift detected: Northerly flow +8km/h", time: "5 HOURS AGO", critical: false },
                      { title: "Calibration completed for Bio-Scanner Z", time: "8 HOURS AGO", critical: false },
                    ].map((item, i) => (
                      <motion.div 
                        key={i} 
                        whileHover={{ x: 4 }}
                        onClick={() => {
                          if (item.hotspotId) {
                            const h = hotspots.find(hs => hs.id === item.hotspotId);
                            if (h) {
                              setSelectedHotspot(h);
                              // Auto-zoom to hotspot
                              setMapZoom(2);
                              setMapOffset({ 
                                x: (50 - h.x) * 2, 
                                y: (50 - h.y) * 2 
                              });
                            }
                          }
                          showToast(`Viewing details for: ${item.title}`, 'info');
                        }}
                        className="flex gap-3 group cursor-pointer"
                      >
                        <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.critical ? 'bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-blue-400'}`}></div>
                        <div>
                          <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.title}</div>
                          <div className="text-[10px] font-bold text-slate-400">{item.time}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <button 
                    onClick={() => setIsTimelineOpen(true)}
                    className="w-full mt-8 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all active:scale-95 relative z-10"
                  >
                    View All Activity
                  </button>
                </div>
              </div>

              {/* Bottom: Future State Analysis */}
              <div className="col-span-12 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                <div className="absolute inset-0 bg-blue-50/5 pointer-events-none" />
                <div className="flex justify-between items-center mb-6 relative z-10">
                  <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    Future State Analysis 
                    <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-black">CONFIDENCE: 87%</span>
                  </h3>
                  <div className="text-xs font-bold text-slate-400">Predictive modeling of pathogenic concentration over 72-hour window</div>
                </div>
                <div className="h-40 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 italic relative overflow-hidden z-10">
                  <div className="absolute inset-0 flex items-end px-12 pb-8 gap-4">
                    {[40, 35, 45, 60, 85, 75, 90, 80, 95, 100, 85, 70].map((h, i) => (
                      <div key={i} className="flex-1 bg-blue-100/50 rounded-t-sm relative group" style={{ height: `${h}%` }}>
                        <motion.div 
                          initial={{ height: 0 }}
                          animate={{ height: '100%' }}
                          transition={{ delay: i * 0.05, duration: 0.5 }}
                          className={`absolute inset-0 rounded-t-sm opacity-60 group-hover:opacity-100 transition-opacity ${h > 80 ? 'bg-red-500' : 'bg-blue-500'}`}
                        />
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[8px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          {h}%
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="relative z-10 font-black text-blue-900/20 tracking-[0.5em] uppercase text-xl pointer-events-none">Predictive Trend</div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'Containment' ? (
            <motion.div 
              key="containment"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="flex-grow flex flex-col"
            >
              <ContainmentSection />
            </motion.div>
          ) : activeTab === 'Chatbot' ? (
            <motion.div 
              key="chatbot"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-8 flex-grow grid grid-cols-12 gap-6 overflow-hidden"
            >
              <div className="col-span-8 flex flex-col h-full overflow-hidden">
                <AIChatbot onTriageComplete={handleTriageComplete} />
              </div>
              <div className="col-span-4 flex flex-col gap-6 h-full overflow-hidden">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col h-[40%] shrink-0">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Priority Triage Queue
                    </h3>
                    <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold">{patients.length} PENDING</span>
                  </div>
                  <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                    <AnimatePresence initial={false}>
                      {patients.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-100 rounded-xl">
                          <Users className="w-12 h-12 text-slate-200 mb-4" />
                          <p className="text-sm text-slate-400 font-medium italic">No patients in queue. Awaiting AI intake...</p>
                        </div>
                      ) : (
                        patients.map((patient) => (
                          <motion.div
                            key={patient.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-slate-50 border border-slate-100 rounded-xl p-4 hover:border-blue-200 transition-all group cursor-pointer"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="text-xs font-bold text-slate-900">{patient.id}</div>
                              <div className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                                patient.status === 'Critical' ? 'bg-red-100 text-red-600' : 
                                patient.status === 'Moderate' ? 'bg-yellow-100 text-yellow-600' : 
                                'bg-green-100 text-green-600'
                              }`}>
                                {patient.status}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {patient.symptoms.map((s, i) => (
                                <span key={i} className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[9px] text-slate-500 font-medium">{s}</span>
                              ))}
                            </div>
                            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {patient.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>
                <div className="flex-grow overflow-hidden">
                  <ResourceLogisticsPanel redPatientCount={patients.filter(p => p.stage === 'Dispatched').length} />
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'Patients' ? (
            <motion.div 
              key="patients"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-8 flex-grow flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between mb-8 shrink-0">
                <div className="flex items-center gap-4">
                  <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors" title="Back to Dashboard">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Patient Lifecycle Board</h2>
                    <p className="text-slate-500 text-sm font-medium">Tracking intake to recovery pipeline</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> SYNCED WITH LOGISTICS
                  </div>
                  <button 
                    onClick={() => {
                      handleTriageComplete({ score: Math.random() * 100, symptoms: ['Simulated Case'] });
                      showToast('New patient intake simulated', 'info');
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors shadow-sm flex items-center gap-2"
                  >
                    <Users className="w-3 h-3" /> Simulate Intake
                  </button>
                  <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Intake</div>
                    <div className="text-xl font-bold text-slate-900">{patients.length}</div>
                  </div>
                  <div className="bg-red-50 px-4 py-2 rounded-xl border border-red-100 text-center shadow-sm">
                    <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Critical</div>
                    <div className="text-xl font-bold text-red-600">{patients.filter(p => p.status === 'Critical').length}</div>
                  </div>
                </div>
              </div>

              <div className="flex-grow grid grid-cols-12 gap-8 overflow-hidden pb-4">
                <div className="col-span-9 grid grid-cols-3 gap-8 overflow-hidden">
                  {/* AI-Monitored (Green) */}
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="flex items-center justify-between p-4 bg-[#ECFDF5] border border-[#D1FAE5] rounded-t-2xl shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#22C55E]"></div>
                        <h3 className="text-sm font-bold text-[#065F46] uppercase tracking-widest">AI-Monitored</h3>
                      </div>
                      <span className="bg-white/50 text-[#065F46] px-2 py-0.5 rounded text-[10px] font-bold">
                        {patients.filter(p => p.stage === 'AI-Monitored').length}
                      </span>
                    </div>
                    <div className="flex-grow bg-[#F8FAFC] border-x border-b border-slate-200 rounded-b-2xl p-4 space-y-4 overflow-y-auto custom-scrollbar">
                      <AnimatePresence mode="popLayout">
                        {patients.filter(p => p.stage === 'AI-Monitored').map(p => (
                          <motion.div
                            layout
                            key={p.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-[#22C55E] border-slate-200 hover:shadow-md transition-all group"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="text-sm font-bold text-slate-900">{p.name}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{p.id} • AGE: {p.age}</div>
                              </div>
                              <div className={`w-2 h-2 rounded-full ${p.score > 30 ? 'bg-yellow-400 animate-pulse' : 'bg-[#22C55E]'}`}></div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase">Vitals: BP</div>
                                <div className="text-xs font-bold text-slate-700">{p.vitals.bp}</div>
                              </div>
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase">Vitals: O2</div>
                                <div className={`text-xs font-bold ${p.vitals.o2 < 95 ? 'text-red-500' : 'text-slate-700'}`}>{p.vitals.o2}%</div>
                              </div>
                            </div>

                            <div className="mb-4">
                              <div className="text-[8px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1">
                                <Brain className="w-2 h-2" /> AI Recommendation
                              </div>
                              <p className="text-[10px] text-slate-600 font-medium leading-relaxed italic">"{p.aiRecommendation}"</p>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                              <div className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {p.lastCheckIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              <button 
                                onClick={() => {
                                  movePatient(p.id, 'Pending Consult');
                                  showToast(`Patient ${p.id} moved to Consult`, 'info');
                                }}
                                className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 active:scale-95 transition-transform"
                              >
                                Monitor <ChevronRight className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Pending Consult (Yellow) */}
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="flex items-center justify-between p-4 bg-[#FFFBEB] border border-[#FEF3C7] rounded-t-2xl shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#F59E0B]"></div>
                        <h3 className="text-sm font-bold text-[#92400E] uppercase tracking-widest">Pending Consult</h3>
                      </div>
                      <span className="bg-white/50 text-[#92400E] px-2 py-0.5 rounded text-[10px] font-bold">
                        {patients.filter(p => p.stage === 'Pending Consult').length}
                      </span>
                    </div>
                    <div className="flex-grow bg-[#F8FAFC] border-x border-b border-slate-200 rounded-b-2xl p-4 space-y-4 overflow-y-auto custom-scrollbar">
                      <AnimatePresence mode="popLayout">
                        {patients.filter(p => p.stage === 'Pending Consult').map(p => (
                          <motion.div
                            layout
                            key={p.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={`bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-[#F59E0B] border-slate-200 hover:shadow-md transition-all group ${p.waitTime > 900 ? 'ring-2 ring-red-400 ring-opacity-50' : ''}`}
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="text-sm font-bold text-slate-900">{p.name}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{p.id}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-[8px] font-bold text-slate-400 uppercase">Risk Score</div>
                                <div className={`text-sm font-black ${p.riskScore > 50 ? 'text-red-500' : 'text-yellow-600'}`}>{p.riskScore}</div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-1">
                                  <Timer className="w-2 h-2" /> Wait Time
                                </div>
                                <div className={`text-xs font-bold ${p.waitTime > 900 ? 'text-red-600' : 'text-slate-700'}`}>
                                  {Math.floor(p.waitTime / 60)}m {p.waitTime % 60}s
                                </div>
                              </div>
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-1">
                                  <Stethoscope className="w-2 h-2" /> Doctor
                                </div>
                                <div className="text-[10px] font-bold text-slate-700 truncate">{p.assignedDoctor || 'Unassigned'}</div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                              <div className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${p.waitTime <= 900 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600 animate-pulse'}`}>
                                {p.waitTime <= 900 ? 'SLA OK' : 'SLA BREACH'}
                              </div>
                              <button 
                                onClick={() => {
                                  movePatient(p.id, 'Dispatched');
                                  showToast(`Emergency dispatch triggered for ${p.id}`, 'critical');
                                }}
                                className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 active:scale-95 transition-transform"
                              >
                                Dispatch <ChevronRight className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Dispatched (Red) */}
                  <div className="flex flex-col h-full overflow-hidden">
                    <div className="flex items-center justify-between p-4 bg-[#FEF2F2] border border-[#FEE2E2] rounded-t-2xl shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#EF4444]"></div>
                        <h3 className="text-sm font-bold text-[#991B1B] uppercase tracking-widest">Dispatched</h3>
                      </div>
                      <span className="bg-white/50 text-[#991B1B] px-2 py-0.5 rounded text-[10px] font-bold">
                        {patients.filter(p => p.stage === 'Dispatched').length}
                      </span>
                    </div>
                    <div className="flex-grow bg-[#F8FAFC] border-x border-b border-slate-200 rounded-b-2xl p-4 space-y-4 overflow-y-auto custom-scrollbar">
                      <AnimatePresence mode="popLayout">
                        {patients.filter(p => p.stage === 'Dispatched').map(p => (
                          <motion.div
                            layout
                            key={p.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-l-[#EF4444] border-slate-200 hover:shadow-md transition-all group"
                          >
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="text-sm font-bold text-slate-900">{p.name}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{p.id}</div>
                              </div>
                              <div className="bg-red-50 text-red-600 p-1.5 rounded-lg">
                                <Truck className="w-4 h-4" />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase">Ambulance ID</div>
                                <div className="text-xs font-bold text-slate-700">{p.ambulanceId || 'N/A'}</div>
                              </div>
                              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                                <div className="text-[8px] font-bold text-slate-400 uppercase">ETA</div>
                                <div className="text-xs font-bold text-red-600">
                                  {p.eta ? `${Math.floor(p.eta / 60)}m ${p.eta % 60}s` : 'Arrived'}
                                </div>
                              </div>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                              <div className="flex items-center gap-2 mb-1">
                                <Hospital className="w-3 h-3 text-slate-400" />
                                <div className="text-[10px] font-bold text-slate-700">{p.hospital || 'Assigning...'}</div>
                              </div>
                              <div className="text-[9px] font-bold text-slate-400 ml-5">BED NO: {p.bedNo || '--'}</div>
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                              <div className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3 text-red-400" /> Critical Status
                              </div>
                              <button 
                                onClick={() => {
                                  movePatient(p.id, 'AI-Monitored');
                                  showToast(`Patient ${p.id} stabilized & moved to monitoring`, 'info');
                                }}
                                className="text-[10px] font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1 active:scale-95 transition-transform"
                              >
                                Reset <ChevronRight className="w-3 h-3" />
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
                <div className="col-span-3 overflow-hidden">
                  <ResourceLogisticsPanel redPatientCount={patients.filter(p => p.stage === 'Dispatched').length} />
                </div>
              </div>
            </motion.div>
          ) : activeTab === 'Logistics' ? (
            <motion.div 
              key="logistics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-grow grid grid-cols-12 overflow-hidden"
            >
              <div className="col-span-9 overflow-y-auto custom-scrollbar">
                <LogisticsSection onBack={onBack} />
              </div>
              <div className="col-span-3 border-l border-slate-200 bg-white overflow-hidden">
                <ResourceLogisticsPanel redPatientCount={patients.filter(p => p.stage === 'Dispatched').length} />
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-8 pb-8 flex-grow flex items-center justify-center text-slate-400 italic"
            >
              {activeTab} Module Under Construction
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
