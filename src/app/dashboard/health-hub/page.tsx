
'use client';
import { useState, useEffect } from 'react';
import { HealthHubClient } from '@/components/health-hub-client';
import type { InventoryItem } from '@/lib/types';
import { auth, db } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';


export default function HealthHubPage() {
  const [foodItems, setFoodItems] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setIsLoading(true);
        const q = query(
          collection(db, 'inventory'),
          where('userId', '==', user.uid)
        );
        const unsubSnapshot = onSnapshot(
          q,
          (snapshot) => {
            const items = snapshot.docs.map((doc) => doc.data().name);
            setFoodItems(items.join(', '));
            setIsLoading(false);
          },
          (error) => {
            console.error('Error fetching inventory for health hub:', error);
            setIsLoading(false);
          }
        );
        return () => unsubSnapshot();
      } else {
        setFoodItems('');
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);


  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl">Health Hub</h1>
      </div>
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1 space-y-4">
             <Skeleton className="h-[360px] w-full" />
          </div>
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-[360px] w-full" />
          </div>
        </div>
      ) : (
        <HealthHubClient foodItems={foodItems} />
      )}
    </>
  );
}
