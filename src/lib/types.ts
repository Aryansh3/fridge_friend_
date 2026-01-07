
import type { LucideIcon, LucideProps } from 'lucide-react';
import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import { z } from 'zod';

export type Refrigerator = {
  id: string;
  name: string;
};

export const InventoryItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  expiry: z.string(),
  quantity: z.number(),
  status: z.enum(['Okay', 'Low', 'Expiring Soon', 'Expired']),
});

export type InventoryItem = z.infer<typeof InventoryItemSchema> & {
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
};

export type Alert = {
  id: string;
  title: string;
  description: string;
  time: string;
  variant: 'critical' | 'warning' | 'info' | 'success';
  icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
  actionText?: string;
  href?: string;
};

export type FoodLocationItem = {
  id:string;
  name: string;
  current: number;
  total: number;
  unit: string;
  expiry?: string;
};

export type IconName =
  | 'GlassWater'
  | 'Milk'
  | 'IceCream'
  | 'Apple'
  | 'Beef'
  | 'Carrot'
  | 'Grape'
  | 'CupSoda'
  | 'Bot';

export const FoodLocationSchema = z.object({
  id: z.string(),
  name: z.string(),
  icon: z.string(), // Keeping as string, will be mapped to component
  items: z.array(z.object({
    id: z.string(),
    name: z.string(),
    current: z.number(),
    total: z.number(),
    unit: z.string(),
    expiry: z.string().optional(),
  })),
});

export type FoodLocation = z.infer<typeof FoodLocationSchema> & {
  icon: IconName;
};


export type EnergyData = {
  day: string;
  consumption: number;
};

export type EnergySummary = {
  current: number;
  dailyAverage: number;
  savings: number;
  thisMonth: number;
};

export type CompartmentTemperature = {
  id: string;
  name: string;
  icon: IconName;
  idealTemp: string;
  currentTemp: number;
};

export type ShoppingListItem = {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
  purchased: boolean;
  userId: string;
};
