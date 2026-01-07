'use client';
import {
  GlassWater,
  Milk,
  IceCream,
  Apple,
  Beef,
  Carrot,
  LucideProps,
  Grape,
  CupSoda,
  Bot,
} from 'lucide-react';
import { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { IconName } from '@/lib/types';

const iconMap: Record<
  IconName,
  ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>>
> = {
  GlassWater,
  Milk,
  IceCream,
  Apple,
  Beef,
  Carrot,
  Grape,
  CupSoda,
  Bot,
};

type IconProviderProps = {
  name: IconName;
  className?: string;
};

export function IconProvider({ name, ...props }: IconProviderProps) {
  const Icon = iconMap[name] || Apple; // Fallback to Apple icon
  return <Icon {...props} />;
}
