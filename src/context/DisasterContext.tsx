import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export type RiskLevel = 'None' | 'Low' | 'Moderate' | 'High';

export interface Patient {
  id: string;
  score: number;
  tag: 'RED' | 'YELLOW' | 'GREEN' | 'BLACK';
  hospital: string;
  eta: string;
  status: 'awaiting' | 'dispatched';
  location: string;
  vitals: {
    heartRate: number;
    bloodPressure: string;
    oxygen: number;
  };
}

export interface Hospital {
  id: string;
  name: string;
  capacity: number;
  incoming: number;
  totalBeds: number;
  availableBeds: number;
}

export interface SystemEvent {
  id: string;
  timestamp: string;
  type: 'alert' | 'dispatch' | 'sensor' | 'system';
  message: string;
  severity: 'info' | 'warning' | 'critical';
}

interface DisasterContextType {
  riskLevel: RiskLevel;
  setRiskLevel: (level: RiskLevel) => void;
  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  hospitals: Hospital[];
  updateHospital: (id: string, updates: Partial<Hospital>) => void;
  events: SystemEvent[];
  addEvent: (event: Omit<SystemEvent, 'id' | 'timestamp'>) => void;
  broadcastAlert: (message: string, severity: SystemEvent['severity']) => void;
}

const DisasterContext = createContext<DisasterContextType | undefined>(undefined);

export const useDisaster = () => {
  const context = useContext(DisasterContext);
  if (!context) {
    throw new Error('useDisaster must be used within a DisasterProvider');
  }
  return context;
};

const INITIAL_PATIENTS: Patient[] = [
  { 
    id: 'P-047', 
    score: 91, 
    tag: 'RED', 
    hospital: 'Rajiv Gandhi GH', 
    eta: '9 min', 
    status: 'dispatched',
    location: '12.927°N, 80.128°E',
    vitals: { heartRate: 112, bloodPressure: '90/60', oxygen: 88 }
  },
  { 
    id: 'P-082', 
    score: 75, 
    tag: 'YELLOW', 
    hospital: 'Apollo Hospital', 
    eta: '14 min', 
    status: 'awaiting',
    location: '12.935°N, 80.142°E',
    vitals: { heartRate: 98, bloodPressure: '110/70', oxygen: 94 }
  },
  { 
    id: 'P-012', 
    score: 45, 
    tag: 'GREEN', 
    hospital: 'Fortis', 
    eta: '22 min', 
    status: 'dispatched',
    location: '12.912°N, 80.115°E',
    vitals: { heartRate: 76, bloodPressure: '120/80', oxygen: 98 }
  },
];

const INITIAL_HOSPITALS: Hospital[] = [
  { id: 'h1', name: 'Rajiv Gandhi GH', capacity: 92, incoming: 5, totalBeds: 500, availableBeds: 40 },
  { id: 'h2', name: 'Apollo Hospital', capacity: 75, incoming: 3, totalBeds: 350, availableBeds: 87 },
  { id: 'h3', name: 'Fortis', capacity: 40, incoming: 2, totalBeds: 200, availableBeds: 120 },
];

export const DisasterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [riskLevel, setRiskLevelState] = useState<RiskLevel>('Moderate');
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [events, setEvents] = useState<SystemEvent[]>([]);

  const addEvent = useCallback((event: Omit<SystemEvent, 'id' | 'timestamp'>) => {
    const newEvent: SystemEvent = {
      ...event,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
    };
    setEvents(prev => [newEvent, ...prev].slice(0, 50));
  }, []);

  const setRiskLevel = useCallback((level: RiskLevel) => {
    setRiskLevelState(level);
    addEvent({
      type: 'system',
      message: `Tsunami Risk Level updated to ${level.toUpperCase()}`,
      severity: level === 'High' ? 'critical' : level === 'Moderate' ? 'warning' : 'info',
    });
  }, [addEvent]);

  const addPatient = useCallback((patient: Omit<Patient, 'id'>) => {
    const newPatient: Patient = {
      ...patient,
      id: `P-${Math.floor(100 + Math.random() * 900)}`,
    };
    setPatients(prev => [...prev, newPatient]);
    addEvent({
      type: 'system',
      message: `New patient ${newPatient.id} logged with ${newPatient.tag} priority`,
      severity: newPatient.tag === 'RED' ? 'critical' : 'info',
    });
  }, [addEvent]);

  const updatePatient = useCallback((id: string, updates: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const updateHospital = useCallback((id: string, updates: Partial<Hospital>) => {
    setHospitals(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
  }, []);

  const broadcastAlert = useCallback((message: string, severity: SystemEvent['severity']) => {
    addEvent({
      type: 'alert',
      message: `BROADCAST: ${message}`,
      severity,
    });
  }, [addEvent]);

  // Auto-dispatch logic for RED patients
  useEffect(() => {
    const redAwaiting = patients.filter(p => p.tag === 'RED' && p.status === 'awaiting');
    if (redAwaiting.length > 0) {
      redAwaiting.forEach(patient => {
        // Simulate dispatch engine delay
        setTimeout(() => {
          updatePatient(patient.id, { status: 'dispatched', eta: '8 min' });
          addEvent({
            type: 'dispatch',
            message: `Emergency dispatch triggered for ${patient.id} to ${patient.hospital}`,
            severity: 'critical',
          });
        }, 2000);
      });
    }
  }, [patients, updatePatient, addEvent]);

  return (
    <DisasterContext.Provider value={{
      riskLevel,
      setRiskLevel,
      patients,
      addPatient,
      updatePatient,
      hospitals,
      updateHospital,
      events,
      addEvent,
      broadcastAlert,
    }}>
      {children}
    </DisasterContext.Provider>
  );
};
