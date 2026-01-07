'use client';

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PlusCircle } from 'lucide-react';
import type { FoodLocation } from '@/lib/types';
import { IconProvider } from './icon-provider';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { differenceInDays, parseISO } from 'date-fns';

type FoodLocationCardProps = {
  location: FoodLocation;
};

export function FoodLocationCard({ location }: FoodLocationCardProps) {
    
  const getProgressColor = (expiryDate: string): string => {
    if (!expiryDate) return '';
    try {
      const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
      if (daysUntilExpiry <= 2) return 'bg-red-500';
      if (daysUntilExpiry <= 6) return 'bg-orange-500';
      if (daysUntilExpiry <= 13) return 'bg-yellow-500';
      return '';
    } catch(e) {
      return '';
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconProvider name={location.icon} className="h-5 w-5 text-primary" />
          {location.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {location.items.map((item) => {
          const percentage = (item.current / item.total) * 100;
          return (
            <div key={item.id}>
              <div className="flex justify-between text-sm">
                <p className="font-medium">{item.name}</p>
                <p className="text-muted-foreground">
                  {item.current}/{item.total} {item.unit}
                </p>
              </div>
              <Progress 
                value={percentage} 
                className="mt-1 h-2"
                indicatorClassName={item.expiry ? getProgressColor(item.expiry) : ''}
              />
            </div>
          );
        })}
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full" asChild>
          <Link href="/dashboard/inventory">
            <PlusCircle className="mr-2 h-4 w-4" /> Add Items
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
