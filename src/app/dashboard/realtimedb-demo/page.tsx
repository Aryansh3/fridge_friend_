
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Database, AlertTriangle } from 'lucide-react';
import { auth, database } from '@/lib/firebase';
import { ref, onValue, set, push } from 'firebase/database';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type RealtimeDataItem = {
  id: string;
  text: string;
  createdAt: string;
};

export default function RealtimeDemoPage() {
  const [data, setData] = useState<RealtimeDataItem[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isDbConfigured, setIsDbConfigured] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if database is configured by checking if it has the 'app' property
    if (database && 'app' in database) {
      setIsDbConfigured(true);
    }
  }, []);

  useEffect(() => {
    if (!isDbConfigured) {
      setIsLoading(false);
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return () => unsubscribeAuth();
  }, [isDbConfigured]);

  useEffect(() => {
    if (!user || !isDbConfigured) {
      setData([]);
      return;
    }

    const dataRef = ref(database, `realtime-demo/${user.uid}`);
    const unsubscribeDb = onValue(dataRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const items = Object.entries(val).map(([id, itemData]) => ({
          id,
          ...(itemData as Omit<RealtimeDataItem, 'id'>),
        }));
        setData(items);
      } else {
        setData([]);
      }
    });

    return () => unsubscribeDb();
  }, [user, isDbConfigured]);

  const handleAddData = async () => {
    if (!inputText.trim()) {
      toast({
        title: 'Input is empty',
        description: 'Please enter some text to add.',
        variant: 'destructive',
      });
      return;
    }
    if (!user) {
      toast({
        title: 'Not Authenticated',
        description: 'You must be logged in to add data.',
        variant: 'destructive',
      });
      return;
    }
    if (!isDbConfigured) {
      toast({
        title: 'Database not configured',
        description: 'Please set up your Realtime Database URL in the environment variables.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const dataRef = ref(database, `realtime-demo/${user.uid}`);
      const newItemRef = push(dataRef);
      await set(newItemRef, {
        text: inputText,
        createdAt: new Date().toISOString(),
      });
      setInputText('');
      toast({
        title: 'Success',
        description: 'Data added to Realtime Database.',
      });
    } catch (error) {
      console.error('Error adding data to Realtime Database:', error);
      toast({
        title: 'Error',
        description: 'Could not add data. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      <div className="flex items-center gap-4">
        <Database className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Firebase Realtime Database Demo
        </h1>
      </div>
      <p className="text-muted-foreground">
        This page demonstrates reading from and writing to the Realtime
        Database.
      </p>

      {!isDbConfigured && (
         <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Realtime Database Not Configured</AlertTitle>
            <AlertDescription>
                Please add your Firebase Realtime Database URL to the `.env` file as `NEXT_PUBLIC_FIREBASE_DATABASE_URL` to use this feature.
            </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Add Data</CardTitle>
            <CardDescription>
              Enter some text and click "Add" to save it to the database.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="realtime-input">Your Text</Label>
              <Input
                id="realtime-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter some data..."
                disabled={!user || isLoading || !isDbConfigured}
              />
            </div>
            <Button
              onClick={handleAddData}
              disabled={!user || isLoading || !isDbConfigured}
            >
              Add to Database
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Live Data</CardTitle>
            <CardDescription>
              This list updates in real-time as data changes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Authenticating...</p>
            ) : !isDbConfigured ? (
                 <p className="text-muted-foreground">
                    Database not configured.
                </p>
            ) : !user ? (
              <p className="text-muted-foreground">
                Please log in to use the demo.
              </p>
            ) : data.length === 0 ? (
              <p className="text-muted-foreground">No data yet. Add some!</p>
            ) : (
              <ul className="space-y-2">
                {data.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-md border bg-muted/50 p-3 text-sm"
                  >
                    {item.text}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
