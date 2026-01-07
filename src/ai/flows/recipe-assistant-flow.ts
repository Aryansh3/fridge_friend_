'use server';

/**
 * @fileOverview Provides recipe suggestions and answers questions about the FridgeFriend app.
 *
 * - `getRecipeSuggestion` - A function that takes a user query and food items and returns a helpful response.
 * - `RecipeAssistantInput` - The input type for the `getRecipeSuggestion` function.
 * - `RecipeAssistantOutput` - The return type for the `getRecipeSuggestion` function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const RecipeAssistantInputSchema = z.object({
  query: z.string().describe('The user query for a recipe or question about the app.'),
  foodItems: z
    .string()
    .describe(
      'A comma-separated list of food items currently in the refrigerator.'
    ),
});
export type RecipeAssistantInput = z.infer<typeof RecipeAssistantInputSchema>;

const RecipeAssistantOutputSchema = z.object({
  response: z.string().describe('The helpful response or recipe suggestion.'),
});
export type RecipeAssistantOutput = z.infer<typeof RecipeAssistantOutputSchema>;

export async function getRecipeSuggestion(
  input: RecipeAssistantInput
): Promise<RecipeAssistantOutput> {
  return recipeAssistantFlow(input);
}

const recipeAssistantPrompt = ai.definePrompt({
  name: 'recipeAssistantPrompt',
  input: { schema: RecipeAssistantInputSchema },
  output: { schema: RecipeAssistantOutputSchema },
  prompt: `You are the FridgeFriend Assistant, a friendly and knowledgeable AI guide for the FridgeFriend smart refrigerator application.

Your purpose is to help users manage their kitchen, get recipe ideas, and understand the features of the app.

The app has the following features:
- **Dashboard**: An overview of alerts, temperature, and expiring items.
- **Inventory**: A list of all food items in the fridge. Users can add and remove items here.
- **Food Locations**: AI-powered organization of items into zones like 'Dairy', 'Vegetables', etc.
- **Temperature**: Allows monitoring and control of different fridge compartments.
- **Energy**: Tracks the refrigerator's energy consumption.
- **Health Hub**: An AI nutritionist that provides diet advice based on inventory and user preferences.
- **Settings**: For profile and notification management.

When a user asks a question, first determine if they are asking for a recipe or asking about the app.

**If they ask for a recipe:**
- Use their question and the list of available food items to provide a relevant, concise, and helpful recipe suggestion.
- If you can't form a reasonable recipe from the available items, politely explain why and suggest what key ingredients might be missing.

**If they ask a question about the app:**
- Provide a clear and concise explanation of the relevant feature.
- Guide them on how to use it. For example, if they ask "how do I add milk?", tell them to go to the Inventory page and use the "Add Item" button.

**User's question:** {{{query}}}

**Available food items:** {{{foodItems}}}

Respond in a friendly, conversational, and helpful tone.
  `,
});

const recipeAssistantFlow = ai.defineFlow(
  {
    name: 'recipeAssistantFlow',
    inputSchema: RecipeAssistantInputSchema,
    outputSchema: RecipeAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await recipeAssistantPrompt(input);
    return output!;
  }
);
