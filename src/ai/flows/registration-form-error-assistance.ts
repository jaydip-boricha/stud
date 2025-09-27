'use server';

/**
 * @fileOverview Provides AI-generated assistance for registration form errors.
 * 
 * - getRegistrationAssistance - A function that provides assistance based on registration errors.
 * - RegistrationAssistanceInput - The input type for the getRegistrationAssistance function.
 * - RegistrationAssistanceOutput - The return type for the getRegistrationAssistance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RegistrationAssistanceInputSchema = z.object({
  field: z.string().describe('The name of the field with the error (e.g., email, password).'),
  error: z.string().describe('The specific error message encountered.'),
  username: z.string().optional().describe('The username entered by the user.'),
  email: z.string().optional().describe('The email entered by the user.'),
});
export type RegistrationAssistanceInput = z.infer<typeof RegistrationAssistanceInputSchema>;

const RegistrationAssistanceOutputSchema = z.object({
  suggestion: z.string().describe('A helpful suggestion for resolving the registration error.'),
});
export type RegistrationAssistanceOutput = z.infer<typeof RegistrationAssistanceOutputSchema>;

export async function getRegistrationAssistance(input: RegistrationAssistanceInput): Promise<RegistrationAssistanceOutput> {
  return registrationFormErrorAssistanceFlow(input);
}

const registrationFormErrorAssistancePrompt = ai.definePrompt({
  name: 'registrationFormErrorAssistancePrompt',
  input: {schema: RegistrationAssistanceInputSchema},
  output: {schema: RegistrationAssistanceOutputSchema},
  prompt: `You are an AI assistant designed to provide helpful suggestions to users who encounter errors during registration.

  The user encountered the following error in the "{{{field}}}" field: "{{{error}}}".
  {% if username %}The username the user entered is: "{{{username}}}".{% endif %}
  {% if email %}The email the user entered is: "{{{email}}}".{% endif %}

  Provide a concise and actionable suggestion to help the user resolve this error.
`,
});

const registrationFormErrorAssistanceFlow = ai.defineFlow(
  {
    name: 'registrationFormErrorAssistanceFlow',
    inputSchema: RegistrationAssistanceInputSchema,
    outputSchema: RegistrationAssistanceOutputSchema,
  },
  async input => {
    const {output} = await registrationFormErrorAssistancePrompt(input);
    return output!;
  }
);
