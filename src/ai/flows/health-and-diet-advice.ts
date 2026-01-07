'use server';

/**
 * @fileOverview Provides health and diet advice based on the user's refrigerator contents and preferences.
 *
 * - `getHealthAndDietAdvice` - A function that takes refrigerator contents and user preferences as input and returns health and diet advice.
 * - `HealthAndDietAdviceInput` - The input type for the `getHealthAndDietAdvice` function.
 * - `HealthAndDietAdviceOutput` - The return type for the `getHealthAndDietAdvice` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HealthAndDietAdviceInputSchema = z.object({
  foodItems: z
    .string()
    .describe('A comma-separated list of food items currently in the refrigerator.'),
  userPreferences: z
    .string()
    .describe(
      'A description of the user preferences, such as dietary restrictions, allergies, and health goals.'
    ),
});
export type HealthAndDietAdviceInput = z.infer<typeof HealthAndDietAdviceInputSchema>;

const HealthAndDietAdviceOutputSchema = z.object({
  advice: z.string().describe('Health and diet advice based on the input.'),
});
export type HealthAndDietAdviceOutput = z.infer<typeof HealthAndDietAdviceOutputSchema>;

export async function getHealthAndDietAdvice(input: HealthAndDietAdviceInput): Promise<HealthAndDietAdviceOutput> {
  return healthAndDietAdviceFlow(input);
}

const healthAndDietAdvicePrompt = ai.definePrompt({
  name: 'healthAndDietAdvicePrompt',
  input: {schema: HealthAndDietAdviceInputSchema},
  output: {schema: HealthAndDietAdviceOutputSchema},
  prompt: `You are a nutritionist providing health and diet advice based on the user's refrigerator contents and preferences.

  Provide advice based on the following information:

  Refrigerator contents: {{{foodItems}}}
  User preferences: {{{userPreferences}}}
  `,
});

const healthAndDietAdviceFlow = ai.defineFlow(
  {
    name: 'healthAndDietAdviceFlow',
    inputSchema: HealthAndDietAdviceInputSchema,
    outputSchema: HealthAndDietAdviceOutputSchema,
  },
  async input => {
    const {output} = await healthAndDietAdvicePrompt(input);
    return output!;
  }
);
