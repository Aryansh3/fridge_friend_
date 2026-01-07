'use server';

/**
 * @fileOverview Organizes inventory items into food locations using AI.
 *
 * - `organizeInventoryIntoLocations` - A function that takes inventory items and returns structured food locations.
 * - `OrganizeInventoryInput` - The input type for the `organizeInventoryIntoLocations` function.
 * - `OrganizeInventoryOutput` - The return type for the `organizeInventoryIntoLocations` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  categoryIcons,
} from '@/lib/data';
import { FoodLocationSchema, InventoryItemSchema, IconName } from '@/lib/types';


const OrganizeInventoryInputSchema = z.object({
  inventoryItems: z.array(
    z.object({
      name: z.string(),
      category: z.string(),
      quantity: z.number(),
      expiry: z.string(),
    })
  ),
});
export type OrganizeInventoryInput = z.infer<
  typeof OrganizeInventoryInputSchema
>;

const OrganizeInventoryOutputSchema = z.object({
  locations: z.array(
    z.object({
      name: z.string().describe('The name of the food location, e.g., "Dairy" or "Vegetable Drawer".'),
      icon: z.string().describe('The corresponding icon name from the available list of icons.'),
      items: z.array(
        z.object({
          id: z.string().describe('A unique ID for the item.'),
          name: z.string().describe('The name of the food item.'),
          current: z.number().describe('The current quantity of the item.'),
          total: z.number().describe('The total or initial quantity of the item.'),
          unit: z.string().describe('The unit of measurement for the item (e.g., "items", "liters").'),
          expiry: z.string().optional().describe('The expiry date of the food item in YYYY-MM-DD format.'),
        })
      ),
    })
  ),
});
export type OrganizeInventoryOutput = z.infer<
  typeof OrganizeInventoryOutputSchema
>;

export async function organizeInventoryIntoLocations(
  input: OrganizeInventoryInput
): Promise<OrganizeInventoryOutput> {
  if (input.inventoryItems.length === 0) {
    return { locations: [] };
  }
  return organizeInventoryFlow(input);
}


const organizeInventoryPrompt = ai.definePrompt({
  name: 'organizeInventoryPrompt',
  input: { schema: OrganizeInventoryInputSchema },
  output: { schema: OrganizeInventoryOutputSchema },
  prompt: `You are a smart refrigerator assistant. Your task is to organize a given list of food items into logical locations within a refrigerator.

  Available location icons are: ${Object.keys(categoryIcons).join(', ')}.

  Based on the following inventory items, group them into appropriate locations. Each location should have a name and a suitable icon from the list provided. Each item within a location should have its current and total quantity (which will be the same initially), a unit, and its expiry date.

  Inventory:
  {{#each inventoryItems}}
  - {{name}} ({{quantity}}), expires on {{expiry}}
  {{/each}}

  Generate a structured list of locations with the items inside them. Ensure the 'current' and 'total' for each item are set to the item's quantity, and the unit is 'items' or another appropriate unit. Generate a unique ID for each item.`,
});

const organizeInventoryFlow = ai.defineFlow(
  {
    name: 'organizeInventoryFlow',
    inputSchema: OrganizeInventoryInputSchema,
    outputSchema: OrganizeInventoryOutputSchema,
  },
  async (input) => {
    const { output } = await organizeInventoryPrompt(input);
    return output!;
  }
);
