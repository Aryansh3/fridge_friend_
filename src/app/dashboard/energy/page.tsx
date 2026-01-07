
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Power, Zap, Leaf, Clock, LineChart, Fan } from 'lucide-react';
import { energySummary, energyUsage } from '@/lib/data';
import { EnergyUsageChart } from '@/components/energy-usage-chart';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { auth, database } from '@/lib/firebase';
import { ref, onValue, set } from 'firebase/database';


export default function EnergyPage() {
  const [compressorMode, setCompressorMode] = useState('auto');
  const [isCompressorOn, setIsCompressorOn] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user && database && 'app' in database) {
        const userId = user.uid;
        const compressorStatusRef = ref(database, `users/${userId}/fridge/compressor/status`);
        const compressorModeRef = ref(database, `users/${userId}/fridge/compressor/mode`);

        const unsubStatus = onValue(compressorStatusRef, (snapshot) => {
          if (snapshot.exists()) {
            const val = snapshot.val();
            setIsCompressorOn(val === true || val === 'true');
          }
        });

        const unsubMode = onValue(compressorModeRef, (snapshot) => {
          if (snapshot.exists()) {
            setCompressorMode(snapshot.val());
          }
        });

        return () => {
          unsubStatus();
          unsubMode();
        };
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const handleDbUpdate = (path: string, value: any) => {
    const user = auth.currentUser;
    if (user && database && 'app' in database) {
      const userId = user.uid;
      set(ref(database, `users/${userId}/fridge/compressor/${path}`), value);
    }
  };


  return (
    <>
      <div className="flex items-center gap-4">
        <Power className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Energy Management
        </h1>
      </div>
      <p className="text-muted-foreground">
        Monitor and optimize your refrigerator's energy consumption.
      </p>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Usage</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{energySummary.current} kWh</div>
            <Badge className="mt-2" variant="secondary">
              Live
            </Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
            <LineChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {energySummary.dailyAverage} kWh
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Savings</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{energySummary.savings}%</div>
            <Badge className="mt-2">{energySummary.savings > 10 ? 'Good' : 'Okay'}</Badge>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {energySummary.thisMonth} kWh
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
         <Card>
            <CardHeader>
              <CardTitle>Usage History</CardTitle>
              <CardDescription>
                Daily energy consumption for the last week.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnergyUsageChart data={energyUsage} />
            </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fan /> Compressor Control
            </CardTitle>
             <CardDescription>
              Manually override the compressor settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <RadioGroup
              value={compressorMode}
              onValueChange={(value) => handleDbUpdate('mode', value)}
              className="flex gap-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="auto" id="compressor-auto" />
                <Label htmlFor="compressor-auto">Automatic</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="manual" id="compressor-manual" />
                <Label htmlFor="compressor-manual">Manual</Label>
              </div>
            </RadioGroup>
            <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <Label htmlFor="compressor-switch" className="font-medium">
                    Compressor Status
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    {compressorMode === 'manual' ? (isCompressorOn ? 'Forced On' : 'Forced Off') : 'Managed automatically'}
                  </p>
                </div>
                 <Switch
                  id="compressor-switch"
                  checked={isCompressorOn}
                  onCheckedChange={(checked) => handleDbUpdate('status', checked)}
                  disabled={compressorMode === 'auto'}
                />
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
