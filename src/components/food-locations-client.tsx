
'use client';

import { useState, useEffect } from 'react';
import { FoodLocationCard } from '@/components/food-location-card';
import type { FoodLocation, InventoryItem } from '@/lib/types';
import { organizeInventoryIntoLocations } from '@/ai/flows/organize-inventory-into-locations';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type FoodLocationsClientProps = {
  inventoryItems: InventoryItem[];
};

export function FoodLocationsClient({
  inventoryItems,
}: FoodLocationsClientProps) {
  const [foodLocations, setFoodLocations] = useState<FoodLocation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function organizeInventory() {
      if (inventoryItems.length === 0) {
        setFoodLocations([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const simpleInventory = inventoryItems.map((item) => ({
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          expiry: item.expiry,
        }));

        const result = await organizeInventoryIntoLocations({
          inventoryItems: simpleInventory,
        });

        const locations = result.locations.map((loc, index) => ({
          id: `${loc.name}-${index}`,
          ...loc,
        })) as FoodLocation[];

        setFoodLocations(locations);
      } catch (error: any) {
        console.error('Error organizing inventory:', error);
        const description =
          error.message?.includes('503') ||
          error.message?.includes('overloaded')
            ? 'The AI organizer is currently busy. Please try again in a few moments.'
            : 'Could not organize food locations.';
        toast({
          title: 'Error',
          description,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }

    organizeInventory();
  }, [inventoryItems, toast]);

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (foodLocations.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No food locations to display.</p>
        <p className="text-sm">
          Add items to your inventory to see them organized here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {foodLocations.map((location) => (
        <FoodLocationCard key={location.id} location={location} />
      ))}
    </div>
  );
}
