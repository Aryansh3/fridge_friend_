
import type {
  Refrigerator,
  Alert,
  EnergyData,
  EnergySummary,
  CompartmentTemperature,
} from '@/lib/types';
import {
  Apple,
  Beef,
  Carrot,
  CupSoda,
  Grape,
  IceCream,
  Milk,
  DoorOpen,
  Thermometer,
  Snowflake,
  TriangleAlert,
  Lightbulb,
  Bot,
} from 'lucide-react';

export const manufacturers: Refrigerator[] = [
  { id: '1', name: 'Samsung' },
  { id: '2', name: 'LG' },
  { id: '3', name: 'Whirlpool' },
  { id: '4', name: 'GE Appliances' },
  { id: '5', name: 'Frigidaire' },
];

export const models: Refrigerator[] = [
  { id: '1', name: 'SmartHub 3.0' },
  { id: '2', name: 'InstaView Pro X' },
  { id: '3', name: 'CoolWave 5000' },
  { id: '4', name: 'Profile Smart Series' },
  { id: '5', name: 'Gallery Pro' },
];

export const staticAlerts: Alert[] = [
  {
    id: '1',
    title: 'Door Left Open',
    description: 'Refrigerator door has been open for 5 minutes',
    time: '2 minutes ago',
    variant: 'critical',
    icon: DoorOpen,
    actionText: 'Close Door',
  },
  {
    id: '2',
    title: 'Temperature Rising',
    description: 'Main compartment temperature increased to 42°F',
    time: '15 minutes ago',
    variant: 'warning',
    icon: Thermometer,
    actionText: 'Check Settings',
  },
  {
    id: '3',
    title: 'Ice Maker Completed',
    description: 'Fresh ice batch ready in freezer compartment',
    time: '30 minutes ago',
    variant: 'info',
    icon: Snowflake,
    actionText: 'View Details',
  },
  {
    id: '4',
    title: 'Food Expiring Soon',
    description: 'Milk expires in 1 day - consider using soon',
    time: '1 hour ago',
    variant: 'warning',
    icon: TriangleAlert,
    actionText: 'Add to Shopping List',
  },
  {
    id: '5',
    title: 'Energy Optimization Active',
    description: 'Compressor running in eco-mode, saving 15% energy',
    time: '2 hours ago',
    variant: 'success',
    icon: Lightbulb,
  },
];

export const energyUsage: EnergyData[] = [
  { day: 'Mon', consumption: 4.2 },
  { day: 'Tue', consumption: 3.8 },
  { day: 'Wed', consumption: 5.1 },
  { day: 'Thu', consumption: 4.5 },
  { day: 'Fri', consumption: 4.8 },
  { day: 'Sat', consumption: 5.5 },
  { day: 'Sun', consumption: 5.2 },
];

export const energySummary: EnergySummary = {
  current: 2.4,
  dailyAverage: 3.2,
  savings: 15,
  thisMonth: 76.8,
};

export const compartmentTemperatures: CompartmentTemperature[] = [
  {
    id: '1',
    name: 'Vegetables',
    icon: 'Carrot',
    idealTemp: '1-4°C',
    currentTemp: 2,
  },
  {
    id: '2',
    name: 'Milk/Dairy',
    icon: 'Milk',
    idealTemp: '1-3°C',
    currentTemp: 2,
  },
  {
    id: '3',
    name: 'Ice Cream',
    icon: 'IceCream',
    idealTemp: '< -18°C',
    currentTemp: -20,
  },
  {
    id: '4',
    name: 'Dry Fruits',
    icon: 'Grape',
    idealTemp: '10-15°C',
    currentTemp: 12,
  },
  {
    id: '5',
    name: 'Cold Drinks',
    icon: 'CupSoda',
    idealTemp: '3-5°C',
    currentTemp: 4,
  },
];

// Default icons for categories
export const categoryIcons: { [key: string]: any } = {
  Milk: Milk,
  Water: CupSoda,
  'Cold Drinks': CupSoda,
  'Ice Cream': IceCream,
  'Dry Fruits': Grape,
  Vegetables: Carrot,
  Meat: Beef,
  Fruits: Apple,
  Default: Apple,
  Dairy: Milk,
};
