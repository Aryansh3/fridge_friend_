
'use client';

import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TriangleAlert, Clock } from 'lucide-react';
import type { Alert } from '@/lib/types';
import { useAlerts } from '@/context/alerts-context';
import Link from 'next/link';

export default function AlertsPage() {
  const { alerts } = useAlerts();

  const getVariantClasses = (variant: Alert['variant']) => {
    switch (variant) {
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'info':
        return 'bg-sky-50 border-sky-200 text-sky-800';
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
    }
  };

  const getIconColor = (variant: Alert['variant']) => {
    switch (variant) {
      case 'critical':
        return 'text-red-500';
      case 'warning':
        return 'text-amber-500';
      case 'info':
        return 'text-sky-500';
      case 'success':
        return 'text-green-500';
    }
  };
  
    const getBadgeVariant = (variant: Alert['variant']) => {
    switch (variant) {
      case 'critical':
        return 'destructive';
      case 'warning':
        return 'default';
      case 'info':
        return 'secondary';
      case 'success':
        return 'default';
      default:
        return 'default';
    }
  };


  return (
    <>
      <div className="flex items-center gap-4">
        <TriangleAlert className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">System Alerts</h1>
      </div>
      <p className="text-muted-foreground">
        Monitor important notifications and alerts from your smart
        refrigerator.
      </p>

      <div className="space-y-4">
        {alerts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
                <p>No active alerts.</p>
            </div>
        ) : (
            alerts.map((alert) => (
              <Card
                key={alert.id}
                className={cn(
                  'flex flex-col md:flex-row items-start md:items-center gap-4 p-4',
                  getVariantClasses(alert.variant)
                )}
              >
                <div className="flex items-center gap-4">
                  <alert.icon className={cn('h-6 w-6', getIconColor(alert.variant))} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{alert.title}</p>
                       <Badge variant={getBadgeVariant(alert.variant)} className="capitalize">{alert.variant}</Badge>
                    </div>
                    <p className="text-sm">{alert.description}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      <span>{alert.time}</span>
                    </div>
                  </div>
                </div>
                <div className="md:ml-auto">
                  {alert.actionText && alert.href && (
                     <Button variant="outline" size="sm" asChild>
                      <Link href={alert.href}>{alert.actionText}</Link>
                    </Button>
                  )}
                </div>
              </Card>
            ))
        )}
      </div>
    </>
  );
}
