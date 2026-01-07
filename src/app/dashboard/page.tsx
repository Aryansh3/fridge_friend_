
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Bell,
  Snowflake,
  TriangleAlert,
  Power,
  Clock,
  Thermometer,
  DoorOpen,
  DoorClosed,
  Lightbulb,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { InventoryItem, Alert as AlertType } from '@/lib/types';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { auth, db, database } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { ref, onValue, set } from 'firebase/database';
import { categoryIcons } from '@/lib/data';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAlerts } from '@/context/alerts-context';
import { differenceInDays, parseISO } from 'date-fns';

export default function DashboardPage() {
  const { alerts, setAlerts } = useAlerts();
  const [iceMaker, setIceMaker] = useState(true);
  const [energyMode, setEnergyMode] = useState('Eco-Save');
  const { toast } = useToast();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [doorMode, setDoorMode] = useState('Automatic');
  const [isDoorOpen, setIsDoorOpen] = useState(false);

  const [mainCompartmentTemp, setMainCompartmentTemp] = useState(4);
  const [freezerTemp, setFreezerTemp] = useState(-18);

  const getStatus = (expiryDate: string): 'Expiring Soon' | 'Expired' | 'Okay' => {
      const daysUntilExpiry = differenceInDays(parseISO(expiryDate), new Date());
      if (daysUntilExpiry < 0) {
        return 'Expired';
      }
      if (daysUntilExpiry <= 7) {
        return 'Expiring Soon';
      }
      return 'Okay';
  };
  
  const getExpiryDays = (expiryDate: string) => {
    const days = differenceInDays(parseISO(expiryDate), new Date());
    if (days < 0) return 'Expired';
    if (days === 0) return 'today';
    if (days === 1) return 'in 1 day';
    return `in ${days} days`;
  }
  
  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        setIsLoading(true);
        // Firestore for inventory
        const q = query(
          collection(db, 'inventory'),
          where('userId', '==', user.uid)
        );
        const unsubSnapshot = onSnapshot(
          q,
          (snapshot) => {
            const items = snapshot.docs.map(
              (doc) =>
                ({
                  id: doc.id,
                  ...doc.data(),
                  icon:
                    categoryIcons[doc.data().category] || categoryIcons.Default,
                  status: getStatus(doc.data().expiry)
                } as InventoryItem)
            );
            setInventory(items);
            setIsLoading(false);
          },
          (error) => {
            console.error('Error fetching inventory:', error);
            setIsLoading(false);
          }
        );
        
        if (database && 'app' in database) {
            // Realtime DB for fridge controls
            const userId = user.uid; 
            const iceMakerStatusRef = ref(database, `users/${userId}/fridge/iceMaker/status`);
            const doorStatusRef = ref(database, `users/${userId}/fridge/door/status`);
            const doorModeRef = ref(database, `users/${userId}/fridge/door/mode`);
            const mainTempRef = ref(database, `users/${userId}/fridge/temperature/main/value`);
            const freezerTempRef = ref(database, `users/${userId}/fridge/temperature/freezer/value`);


            const unsubIceMaker = onValue(iceMakerStatusRef, (snapshot) => {
                if (snapshot.exists()) {
                  const val = snapshot.val();
                  setIceMaker(val === true || val === 'true');
                }
            });
            const unsubDoorStatus = onValue(doorStatusRef, (snapshot) => {
                if (snapshot.exists()) {
                  const val = snapshot.val();
                  setIsDoorOpen(val === true || val === 'true');
                }
            });
            const unsubDoorMode = onValue(doorModeRef, (snapshot) => {
                if (snapshot.exists()) setDoorMode(snapshot.val());
            });
            const unsubMainTemp = onValue(mainTempRef, (snapshot) => {
                if(snapshot.exists()) setMainCompartmentTemp(snapshot.val());
            });
            const unsubFreezerTemp = onValue(freezerTempRef, (snapshot) => {
                if(snapshot.exists()) setFreezerTemp(snapshot.val());
            });

            return () => {
                 unsubSnapshot();
                 unsubIceMaker();
                 unsubDoorStatus();
                 unsubDoorMode();
                 unsubMainTemp();
                 unsubFreezerTemp();
            }
        }
      } else {
        setInventory([]);
        setIsLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);
  
  const handleDbUpdate = (path: string, value: any) => {
    const user = auth.currentUser;
    if (user && database && 'app' in database) {
        const userId = user.uid;
        set(ref(database, `users/${userId}/fridge/${path}`), value);
    }
  }

  const expiringSoon = inventory.filter(
    (item) => item.status === 'Expiring Soon'
  );

  useEffect(() => {
    const doorAlert: AlertType = {
      id: '1',
      title: 'Door Left Open',
      description: 'Refrigerator door has been open for 5 minutes',
      time: '2 minutes ago',
      variant: 'critical',
      icon: DoorOpen,
      actionText: 'Close Door',
      href: '/dashboard',
    };
    if (isDoorOpen) {
      setAlerts((prevAlerts) => {
        if (!prevAlerts.find((a) => a.id === '1')) {
          return [doorAlert, ...prevAlerts];
        }
        return prevAlerts;
      });
    } else {
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== '1'));
    }
  }, [isDoorOpen, setAlerts]);

  useEffect(() => {
    const tempAlert: AlertType = {
      id: '2',
      title: 'Temperature Rising',
      description: 'Main compartment temperature is above ideal.',
      time: 'Just now',
      variant: 'warning',
      icon: Thermometer,
      actionText: 'Check Settings',
      href: '/dashboard/temperature',
    };
    if (mainCompartmentTemp > 5) {
      setAlerts((prevAlerts) => {
        if (!prevAlerts.find((a) => a.id === '2')) {
          return [tempAlert, ...prevAlerts];
        }
        return prevAlerts;
      });
    } else {
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== '2'));
    }
  }, [mainCompartmentTemp, setAlerts]);
  
  useEffect(() => {
    const iceMakerAlert: AlertType = {
        id: '3',
        title: 'Ice Maker On',
        description: 'Fresh ice batch is being prepared.',
        time: 'Just now',
        variant: 'info',
        icon: Snowflake,
      };
    if (iceMaker) {
      setAlerts((prevAlerts) => {
        if (!prevAlerts.find((a) => a.id === '3')) {
          return [iceMakerAlert, ...prevAlerts];
        }
        return prevAlerts;
      });
    } else {
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== '3'));
    }
  }, [iceMaker, setAlerts]);

  useEffect(() => {
    const foodExpiryAlert: AlertType = {
      id: '4',
      title: 'Food Expiring Soon',
      description: `${expiringSoon.length} item(s) are expiring soon.`,
      time: 'Just now',
      variant: 'warning',
      icon: TriangleAlert,
      actionText: 'View Inventory',
      href: '/dashboard/inventory',
    };
    if (expiringSoon.length > 0) {
      setAlerts((prevAlerts) => {
        const existingAlert = prevAlerts.find((a) => a.id === '4');
        if (existingAlert) {
            return prevAlerts.map(a => a.id === '4' ? foodExpiryAlert : a);
        }
        return [foodExpiryAlert, ...prevAlerts];
      });
    } else {
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== '4'));
    }
  }, [expiringSoon.length, setAlerts]);
  
    useEffect(() => {
    const energyAlert: AlertType = {
        id: '5',
        title: 'Energy Optimization Active',
        description: 'Compressor running in eco-mode, saving 15% energy',
        time: 'Just now',
        variant: 'success',
        icon: Lightbulb,
      };
    if (energyMode === 'Eco-Save') {
      setAlerts((prevAlerts) => {
        if (!prevAlerts.find((a) => a.id === '5')) {
          return [energyAlert, ...prevAlerts];
        }
        return prevAlerts;
      });
    } else {
      setAlerts((prevAlerts) => prevAlerts.filter((a) => a.id !== '5'));
    }
  }, [energyMode, setAlerts]);


  const handleDoorClose = () => {
    if (doorMode === 'Automatic') {
      handleDbUpdate('door/status', false);
      toast({
          title: "Door Closed",
          description: "The refrigerator door has been closed automatically."
      })
    }
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Dashboard</h1>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ice Maker</CardTitle>
            <Snowflake className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-2xl font-bold">{iceMaker ? 'On' : 'Off'}</div>
            <Switch
              id="ice-maker"
              checked={iceMaker}
              onCheckedChange={(checked) => handleDbUpdate('iceMaker/status', checked)}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Alerts</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length} Active</div>
            <p className="text-xs text-muted-foreground">
              {alerts.filter((a) => a.variant === 'warning').length} warnings
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Energy Mode</CardTitle>
            <Power className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Select value={energyMode} onValueChange={setEnergyMode}>
              <SelectTrigger className="text-2xl font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Eco-Save">Eco-Save</SelectItem>
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="Performance">Performance</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Temperature
            </CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span>Main Compartment</span>
                <span className="font-bold">{mainCompartmentTemp}°C</span>
              </div>
              <Progress value={(mainCompartmentTemp - 1) / (7 - 1) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span>Freezer</span>
                <span className="font-bold">{freezerTemp}°C</span>
              </div>
              <Progress value={(freezerTemp - (-25)) / (-15 - (-25)) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
           <CardHeader>
             <CardTitle className="flex items-center gap-2">
               <DoorOpen className="h-5 w-5 text-primary" />
              Door Control
            </CardTitle>
            <CardDescription>
              Manage refrigerator door settings and status.
            </CardDescription>
           </CardHeader>
           <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                    <Label className="font-medium">Door Status</Label>
                    <div className="flex items-center gap-2">
                        {isDoorOpen ? <DoorOpen className="text-destructive h-5 w-5" /> : <DoorClosed className="text-green-500 h-5 w-5" />}
                        <p className={isDoorOpen ? 'text-destructive' : 'text-green-500'}>
                        {isDoorOpen ? 'Open' : 'Closed'}
                        </p>
                    </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleDbUpdate('door/status', !isDoorOpen)} disabled={doorMode === 'Automatic'}>
                        {isDoorOpen ? 'Simulate Closing' : 'Simulate Opening'}
                    </Button>
                </div>

                <RadioGroup value={doorMode} onValueChange={(value) => handleDbUpdate('door/mode', value)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Automatic" id="door-auto" />
                        <Label htmlFor="door-auto">Automatic</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Manual" id="door-manual" />
                        <Label htmlFor="door-manual">Manual</Label>
                    </div>
                </RadioGroup>

                {isDoorOpen && (
                    <Alert variant="destructive">
                        <TriangleAlert className="h-4 w-4" />
                        <AlertTitle>Warning: Door is Open</AlertTitle>
                        <AlertDescription>
                           {doorMode === 'Automatic' ? 'The door will be closed automatically if no action is taken.' : 'Please close the refrigerator door manually.'}
                        </AlertDescription>
                         {doorMode === 'Automatic' && <Button size="sm" onClick={handleDoorClose} className="mt-4">Close Door Automatically</Button>}
                    </Alert>
                )}
           </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              Expiring Soon
            </CardTitle>
            <CardDescription>
              Use these items before they spoil.
            </CardDescription>
          </CardHeader>
          <CardContent>
            { isLoading ? <p>Loading...</p> :
            <ul className="space-y-3">
              {expiringSoon.length > 0 ? (
                expiringSoon.map((item: InventoryItem) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="flex-1 font-medium">{item.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {getExpiryDays(item.expiry)}
                    </span>
                  </li>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No items expiring soon.
                </p>
              )}
            </ul>
            }
          </CardContent>
        </Card>
      </div>
    </>
  );
}
