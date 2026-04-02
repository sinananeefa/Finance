'use server';
/**
 * @fileOverview A Genkit flow for suggesting a category for a financial transaction.
 *
 * - categorizeTransaction - A function that suggests a category for a given transaction description.
 * - TransactionCategorizationInput - The input type for the categorizeTransaction function.
 * - TransactionCategorizationOutput - The return type for the categorizeTransaction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TransactionCategorizationInputSchema = z.object({
  description: z.string().describe('The description of the financial transaction.'),
});
export type TransactionCategorizationInput = z.infer<typeof TransactionCategorizationInputSchema>;

const TransactionCategorizationOutputSchema = z.object({
  categorySuggestion: z.string().describe('A suggested category for the transaction.'),
});
export type TransactionCategorizationOutput = z.infer<typeof TransactionCategorizationOutputSchema>;

export async function categorizeTransaction(input: TransactionCategorizationInput): Promise<TransactionCategorizationOutput> {
  return transactionCategorizationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeTransactionPrompt',
  input: { schema: TransactionCategorizationInputSchema },
  output: { schema: TransactionCategorizationOutputSchema },
  prompt: `You are an AI assistant specialized in categorizing financial transactions.
Given the following transaction description, suggest a single, concise category that best fits it.
Examples of categories include: Groceries, Dining Out, Utilities, Rent, Transportation, Entertainment, Shopping, Salary, Investment, Healthcare, Education.

Transaction Description: {{{description}}}

Suggested Category:`, 
});

const transactionCategorizationFlow = ai.defineFlow(
  {
    name: 'transactionCategorizationFlow',
    inputSchema: TransactionCategorizationInputSchema,
    outputSchema: TransactionCategorizationOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
