import React from 'react';
import { motion } from 'motion/react';
import { Truck, Hospital, Package, Activity, TrendingUp, AlertTriangle, CheckCircle2, Clock, MapPin, Zap, ArrowLeft } from 'lucide-react';

interface ResourceCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  trend?: string;
  status?: 'Normal' | 'Warning' | 'Critical';
}

const ResourceCard = ({ title, value, subtitle, icon, trend, status }: ResourceCardProps) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-xl text-slate-600">
        {icon}
      </div>
      {trend && (
        <div className={`text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 ${
          trend.startsWith('+') ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
        }`}>
          <TrendingUp className="w-3 h-3" /> {trend}
        </div>
      )}
    </div>
    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</div>
    <div className="text-2xl font-black text-slate-900 mb-1">{value}</div>
    <div className="flex items-center justify-between">
      <div className="text-xs text-slate-500 font-medium">{subtitle}</div>
      {status && (
        <div className={`w-2 h-2 rounded-full ${
          status === 'Normal' ? 'bg-green-500' : status === 'Warning' ? 'bg-yellow-500' : 'bg-red-500'
        }`}></div>
      )}
    </div>
  </div>
);

export function LogisticsSection({ onBack }: { onBack?: () => void }) {
  const ambulances = [
    { id: 'AMB-01', status: 'Active', location: 'Zone A', battery: 85, driver: 'John Doe' },
    { id: 'AMB-02', status: 'Idle', location: 'HQ', battery: 100, driver: 'Jane Smith' },
    { id: 'AMB-03', status: 'Maintenance', location: 'Garage', battery: 42, driver: 'N/A' },
    { id: 'AMB-04', status: 'Active', location: 'Zone C', battery: 68, driver: 'Mike Ross' },
  ];

  const hospitals = [
    { name: 'Central General', beds: 124, occupied: 112, status: 'Warning' },
    { name: 'Westside Clinic', beds: 45, occupied: 12, status: 'Normal' },
    { name: 'Northern Medical', beds: 210, occupied: 205, status: 'Critical' },
  ];

  return (
    <div className="flex-grow flex flex-col p-8 bg-[#F5F7FB] overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-8 shrink-0">
        <div className="flex items-center gap-4">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors" title="Back to Dashboard">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Resource Logistics</h2>
            <p className="text-slate-500 text-sm font-medium">Real-time supply chain and asset tracking</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-2">
            <Package className="w-4 h-4" /> Inventory Report
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2">
            <Zap className="w-4 h-4" /> Emergency Dispatch
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6 mb-8 shrink-0">
        <ResourceCard 
          title="Active Ambulances" 
          value="12/15" 
          subtitle="3 in maintenance" 
          icon={<Truck className="w-6 h-6" />} 
          trend="+2"
          status="Normal"
        />
        <ResourceCard 
          title="Hospital Beds" 
          value="452" 
          subtitle="82% Occupancy" 
          icon={<Hospital className="w-6 h-6" />} 
          trend="+12"
          status="Warning"
        />
        <ResourceCard 
          title="Oxygen Supply" 
          value="8.4k" 
          subtitle="Liters available" 
          icon={<Activity className="w-6 h-6" />} 
          trend="-5%"
          status="Normal"
        />
        <ResourceCard 
          title="Vaccine Stock" 
          value="1.2k" 
          subtitle="Doses remaining" 
          icon={<Package className="w-6 h-6" />} 
          trend="-15%"
          status="Critical"
        />
      </div>

      <div className="grid grid-cols-2 gap-8 flex-grow min-h-0">
        {/* Ambulance Fleet */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-blue-600" /> Ambulance Fleet
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Status</span>
          </div>
          <div className="p-6 space-y-4 overflow-y-auto flex-grow custom-scrollbar">
            {ambulances.map(amb => (
              <div key={amb.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-all group">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    amb.status === 'Active' ? 'bg-blue-100 text-blue-600' : 
                    amb.status === 'Idle' ? 'bg-green-100 text-green-600' : 'bg-slate-200 text-slate-500'
                  }`}>
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{amb.id}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">{amb.driver}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mb-1 ${
                    amb.status === 'Active' ? 'bg-blue-50 text-blue-600' : 
                    amb.status === 'Idle' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {amb.status}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1 justify-end">
                    <MapPin className="w-3 h-3" /> {amb.location}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hospital Capacity */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Hospital className="w-5 h-5 text-emerald-600" /> Hospital Capacity
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bed Tracking</span>
          </div>
          <div className="p-6 space-y-6 overflow-y-auto flex-grow custom-scrollbar">
            {hospitals.map(hosp => (
              <div key={hosp.name} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{hosp.name}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Available: {hosp.beds - hosp.occupied}</div>
                  </div>
                  <div className={`text-xs font-bold ${
                    hosp.status === 'Critical' ? 'text-red-600' : hosp.status === 'Warning' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {Math.round((hosp.occupied / hosp.beds) * 100)}% Full
                  </div>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(hosp.occupied / hosp.beds) * 100}%` }}
                    className={`h-full rounded-full ${
                      hosp.status === 'Critical' ? 'bg-red-500' : hosp.status === 'Warning' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                  />
                </div>
              </div>
            ))}

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-yellow-500" />
                <div className="text-xs font-bold text-slate-700">Capacity Warning</div>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                Northern Medical is approaching critical capacity. Redirecting non-emergency dispatches to Central General.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
