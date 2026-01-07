'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { manufacturers, models } from '@/lib/data';

export default function SettingsPage() {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [spoilageAlerts, setSpoilageAlerts] = useState(true);
  const [doorAlerts, setDoorAlerts] = useState(true);
  
  const [isChangeFridgeOpen, setIsChangeFridgeOpen] = useState(false);
  const [currentModel, setCurrentModel] = useState('LG InstaView Pro X');
  const [selectedModel, setSelectedModel] = useState(currentModel);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setName(currentUser.displayName || '');
        setEmail(currentUser.email || '');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleUpdateProfile = () => {
    toast({
      title: 'Profile Updated',
      description: 'Your profile information has been saved.',
    });
  };

  const handleSavePreferences = () => {
    toast({
      title: 'Preferences Saved',
      description: 'Your notification settings have been updated.',
    });
  };
  
  const handleUpdateRefrigerator = () => {
    setCurrentModel(selectedModel);
    setIsChangeFridgeOpen(false);
     toast({
      title: 'Refrigerator Updated',
      description: `Your refrigerator has been set to ${selectedModel}.`,
    });
  }

  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Settings</h1>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Update your personal information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button onClick={handleUpdateProfile}>Update Profile</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Manage how you receive alerts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox id="email-notifications" checked={emailNotifications} onCheckedChange={(checked) => setEmailNotifications(Boolean(checked))} />
              <Label htmlFor="email-notifications">Email Notifications</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="push-notifications" checked={pushNotifications} onCheckedChange={(checked) => setPushNotifications(Boolean(checked))} />
              <Label htmlFor="push-notifications">Push Notifications</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="spoilage-alerts" checked={spoilageAlerts} onCheckedChange={(checked) => setSpoilageAlerts(Boolean(checked))} />
              <Label htmlFor="spoilage-alerts">Food Spoilage Alerts</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox id="door-alerts" checked={doorAlerts} onCheckedChange={(checked) => setDoorAlerts(Boolean(checked))} />
              <Label htmlFor="door-alerts">Door Open Alerts</Label>
            </div>
            <Button onClick={handleSavePreferences}>Save Preferences</Button>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle>Refrigerator</CardTitle>
            <CardDescription>
              Manage your connected appliance.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="font-medium">Model: {currentModel}</p>
              <p className="text-sm text-muted-foreground">Connected</p>
            </div>
             <Dialog open={isChangeFridgeOpen} onOpenChange={setIsChangeFridgeOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">Change Refrigerator</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Change Refrigerator</DialogTitle>
                        <DialogDescription>
                            Select a new manufacturer and model for your appliance.
                        </DialogDescription>
                    </DialogHeader>
                     <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="manufacturer">Manufacturer</Label>
                            <Select>
                            <SelectTrigger id="manufacturer">
                                <SelectValue placeholder="Select a manufacturer" />
                            </SelectTrigger>
                            <SelectContent>
                                {manufacturers.map((m) => (
                                <SelectItem key={m.id} value={m.name}>
                                    {m.name}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="model">Model</Label>
                            <Select value={selectedModel} onValueChange={setSelectedModel}>
                            <SelectTrigger id="model">
                                <SelectValue placeholder="Select a model" />
                            </SelectTrigger>
                            <SelectContent>
                                {models.map((m) => (
                                <SelectItem key={m.id} value={m.name}>
                                    {m.name}
                                </SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleUpdateRefrigerator}>Update Refrigerator</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
