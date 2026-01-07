
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Snowflake, Thermometer } from 'lucide-react';
import type { IconName } from '@/lib/types';
import { IconProvider } from './icon-provider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { auth, database } from '@/lib/firebase';
import { ref, onValue, set } from 'firebase/database';


type TemperatureControlProps = {
  title: string;
  initialTemp?: number;
  icon?: IconName;
  isManual?: boolean;
  dbPath?: string;
};

export function TemperatureControl({
  title,
  initialTemp = 4,
  icon,
  isManual = false,
  dbPath,
}: TemperatureControlProps) {
  const [temp, setTemp] = useState(initialTemp);
  const [mode, setMode] = useState('auto');

  useEffect(() => {
    if (!dbPath) return;

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
        if (user && database && 'app' in database) {
            const userId = user.uid;
            const tempRef = ref(database, `users/${userId}/fridge/${dbPath}/value`);
            const modeRef = ref(database, `users/${userId}/fridge/${dbPath}/mode`);

            const unsubTemp = onValue(tempRef, (snapshot) => {
                if (snapshot.exists()) {
                    setTemp(snapshot.val());
                } else {
                    // Set initial value if it doesn't exist
                    set(tempRef, initialTemp);
                }
            });

            const unsubMode = onValue(modeRef, (snapshot) => {
                if (snapshot.exists()) {
                    setMode(snapshot.val());
                } else {
                    set(modeRef, 'auto');
                }
            });

            return () => {
                unsubTemp();
                unsubMode();
            };
        }
    });

    return () => unsubscribeAuth();
  }, [dbPath, initialTemp]);

  const handleDbUpdate = (path: string, value: any) => {
    if (!dbPath) return;
    const user = auth.currentUser;
    if (user && database && 'app' in database) {
        const userId = user.uid;
        set(ref(database, `users/${userId}/fridge/${dbPath}/${path}`), value);
    }
  }

  const renderIcon = () => {
    if (icon) {
      return <IconProvider name={icon} className="h-5 w-5 text-primary" />;
    }
    if (title === 'Freezer') {
      return <Snowflake className="h-5 w-5 text-primary" />;
    }
    return <Thermometer className="h-5 w-5 text-primary" />;
  };

  const isControlledByDb = !!dbPath;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {renderIcon()}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isControlledByDb && (
          <RadioGroup
            value={mode}
            onValueChange={(value) => handleDbUpdate('mode', value)}
            className="flex gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="auto" id={`${title}-auto`} />
              <Label htmlFor={`${title}-auto`}>Automatic</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="manual" id={`${title}-manual`} />
              <Label htmlFor={`${title}-manual`}>Manual</Label>
            </div>
          </RadioGroup>
        )}
        <div className="space-y-4 pt-4 text-center">
          <div className="text-4xl font-bold">{temp}°C</div>
          {mode === 'manual' ? (
            <div className="px-4">
              <Slider
                value={[temp]}
                onValueChange={(value) => handleDbUpdate('value', value[0])}
                min={title === 'Freezer' ? -25 : 1}
                max={title === 'Freezer' ? -15 : 7}
                step={1}
                disabled={!isControlledByDb || mode === 'auto'}
              />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Automatic Control</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
