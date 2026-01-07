
'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { EnergyData } from '@/lib/types';

type EnergyUsageChartProps = {
  data: EnergyData[];
};

export function EnergyUsageChart({ data }: EnergyUsageChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ChartContainer
        config={{
          consumption: {
            label: 'kWh',
            color: 'hsl(var(--primary))',
          },
        }}
        className="h-full w-full"
      >
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value} kWh`}
            />
            <Tooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />
            <Bar dataKey="consumption" fill="var(--color-consumption)" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
