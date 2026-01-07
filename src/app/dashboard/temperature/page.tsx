
'use client';
import { useState, useEffect } from 'react';
import { TemperatureControl } from '@/components/temperature-control';
import { compartmentTemperatures } from '@/lib/data';
import { Thermometer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { auth, database } from '@/lib/firebase';
import { ref, onValue, set } from 'firebase/database';

export default function TemperaturePage() {

   const getMinMax = (idealTemp: string) => {
    if (idealTemp.includes('<')) {
      const temp = parseInt(idealTemp.replace('<', '').replace('°C', ''));
      return { min: temp - 10, max: temp };
    }
    if (idealTemp.includes('-')) {
      const [min, max] = idealTemp.replace('°C', '').split('-').map(Number);
      return { min, max };
    }
    return { min: 0, max: 20 };
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <Thermometer className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Temperature Management
        </h1>
      </div>
      <p className="text-muted-foreground">
        Your refrigerator's temperature is being managed automatically.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
         <TemperatureControl
          title="Main Compartment"
          dbPath="temperature/main"
        />
        <TemperatureControl
          title="Freezer"
          dbPath="temperature/freezer"
        />
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Sub Compartments</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {compartmentTemperatures.map((compartment) => {
            return (
                <TemperatureControl
                key={compartment.id}
                title={compartment.name}
                initialTemp={compartment.currentTemp}
                icon={compartment.icon}
                />
            );
            })}
        </CardContent>
      </Card>
    </>
  );
}
