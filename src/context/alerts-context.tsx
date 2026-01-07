
'use client';

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from 'react';
import type { Alert } from '@/lib/types';
import {
  Thermometer,
  Snowflake,
  TriangleAlert,
  Lightbulb,
} from 'lucide-react';

type AlertsContextType = {
  alerts: Alert[];
  setAlerts: Dispatch<SetStateAction<Alert[]>>;
};

const AlertsContext = createContext<AlertsContextType | undefined>(undefined);

const initialAlerts: Alert[] = [];


export function AlertsProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);

  return (
    <AlertsContext.Provider value={{ alerts, setAlerts }}>
      {children}
    </AlertsContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertsContext);
  if (context === undefined) {
    throw new Error('useAlerts must be used within an AlertsProvider');
  }
  return context;
}
