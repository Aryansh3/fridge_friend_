
'use client';
import { useState, useEffect } from 'react';
import { FoodLocationsClient } from '@/components/food-locations-client';
import type { InventoryItem } from '@/lib/types';
import { MapPin } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function FoodLocationsPage() {
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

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
            const items = snapshot.docs.map(
              (doc) =>
                ({
                  id: doc.id,
                  ...doc.data(),
                } as InventoryItem)
            );
            setInventoryItems(items);
            setIsLoading(false);
          },
          (error) => {
            console.error('Error fetching inventory for locations:', error);
            toast({
              title: 'Error',
              description: 'Could not fetch inventory for locations.',
              variant: 'destructive',
            });
            setIsLoading(false);
          }
        );
        return () => unsubSnapshot();
      } else {
        setInventoryItems([]);
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, [toast]);

  return (
    <>
      <div className="flex items-center gap-4">
        <MapPin className="h-6 w-6 text-primary" />
        <h1 className="text-lg font-semibold md:text-2xl">
          Food Location Management
        </h1>
      </div>
      <p className="text-muted-foreground">
        Your food items automatically organized by refrigerator zones.
      </p>
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <FoodLocationsClient inventoryItems={inventoryItems} />
      )}
    </>
  );
}
