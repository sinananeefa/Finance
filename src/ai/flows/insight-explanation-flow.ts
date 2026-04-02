'use server';
/**
 * @fileOverview This file provides an AI-powered explanation of financial spending patterns.
 *
 * - explainSpendingInsights - A function that generates an explanation and financial tips based on spending data.
 * - InsightExplanationInput - The input type for the explainSpendingInsights function.
 * - InsightExplanationOutput - The return type for the explainSpendingInsights function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

/**
 * Zod schema for the input to the insight explanation flow.
 */
const InsightExplanationInputSchema = z.object({
  highestSpendingCategory: z.string().describe('The category with the highest spending.'),
  monthlyComparison: z
    .string()
    .describe('A comparison of spending between different months, e.g., "Spending increased by 10% from last month."'),
  otherObservations: z.string().optional().describe('Any other significant observations about spending patterns.'),
});
/**
 * TypeScript type for the input to the insight explanation flow.
 */
export type InsightExplanationInput = z.infer<typeof InsightExplanationInputSchema>;

/**
 * Zod schema for the output of the insight explanation flow.
 */
const InsightExplanationOutputSchema = z.object({
  explanation: z.string().describe('A concise, personalized explanation of the spending patterns and financial tips.'),
});
/**
 * TypeScript type for the output of the insight explanation flow.
 */
export type InsightExplanationOutput = z.infer<typeof InsightExplanationOutputSchema>;

/**
 * Generates an AI-powered explanation of financial spending patterns and provides financial tips.
 *
 * @param input - An object containing the highest spending category, monthly comparison, and other observations.
 * @returns A promise that resolves to an object containing the AI-generated explanation.
 */
export async function explainSpendingInsights(
  input: InsightExplanationInput
): Promise<InsightExplanationOutput> {
  return insightExplanationFlow(input);
}

/**
 * Defines the prompt for the insight explanation, instructing the AI to act as a financial advisor.
 */
const insightExplanationPrompt = ai.definePrompt({
  name: 'insightExplanationPrompt',
  input: { schema: InsightExplanationInputSchema },
  output: { schema: InsightExplanationOutputSchema },
  prompt: `You are a helpful financial advisor. Analyze the following spending patterns and provide a concise, personalized explanation and actionable financial tips.

Spending Data:
- Highest Spending Category: {{{highestSpendingCategory}}}
- Monthly Comparison: {{{monthlyComparison}}}
{{#if otherObservations}}
- Other Observations: {{{otherObservations}}}
{{/if}}

Based on this data, explain the spending patterns and offer practical advice to improve financial habits. Keep the explanation clear, encouraging, and actionable.

Response format should be JSON with a single 'explanation' field.`,
});

/**
 * Defines the Genkit flow for generating spending insight explanations.
 * This flow calls the `insightExplanationPrompt` with the provided input.
 */
const insightExplanationFlow = ai.defineFlow(
  {
    name: 'insightExplanationFlow',
    inputSchema: InsightExplanationInputSchema,
    outputSchema: InsightExplanationOutputSchema,
  },
  async (input) => {
    const { output } = await insightExplanationPrompt(input);
    if (!output) {
      throw new Error('No explanation returned from the AI model.');
    }
    return output;
  }
);
