'use server';

/**
 * @fileOverview Generates level parameters using AI to introduce variety and challenge in each game run.
 *
 * - generateLevelParameters - A function that generates level parameters for the game.
 * - LevelParametersInput - The input type for the generateLevelParameters function.
 * - LevelParametersOutput - The return type for the generateLevelParameters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LevelParametersInputSchema = z.object({
  gameDifficulty: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the game.'),
});
export type LevelParametersInput = z.infer<typeof LevelParametersInputSchema>;

const LevelParametersOutputSchema = z.object({
  turnFrequency: z
    .number()
    .describe(
      'How often turns occur in the track. Higher values mean more frequent turns.'
    ),
  obstacleDensity: z
    .number()
    .describe(
      'The density of obstacles in the track. Higher values mean more obstacles.'
    ),
  coinDensity: z
    .number()
    .describe(
      'The density of coins in the track. Higher values mean more coins.'
    ),
  trackLength: z
    .number()
    .describe(
      'The length of the track segment to be generated. Higher values create longer segments.'
    ),
});
export type LevelParametersOutput = z.infer<typeof LevelParametersOutputSchema>;

export async function generateLevelParameters(
  input: LevelParametersInput
): Promise<LevelParametersOutput> {
  return generateLevelParametersFlow(input);
}

const levelParametersPrompt = ai.definePrompt({
  name: 'levelParametersPrompt',
  input: {schema: LevelParametersInputSchema},
  output: {schema: LevelParametersOutputSchema},
  prompt: `You are a game designer tasked with generating parameters for an endless runner game level.

Based on the game difficulty, define the following parameters:

- turnFrequency: How often turns occur in the track. Higher values mean more frequent turns. (Range: 0.1 to 1.0)
- obstacleDensity: The density of obstacles in the track. Higher values mean more obstacles. (Range: 0.1 to 1.0)
- coinDensity: The density of coins in the track. Higher values mean more coins. (Range: 0.1 to 1.0)
- trackLength: The length of the track segment to be generated. Higher values create longer segments. (Range: 50 to 200)

Game Difficulty: {{{gameDifficulty}}}

Ensure that the parameters are appropriate for the given difficulty level. For example, a hard difficulty should have higher obstacleDensity and turnFrequency compared to an easy difficulty.

Return the parameters as a JSON object.
`,
});

const generateLevelParametersFlow = ai.defineFlow(
  {
    name: 'generateLevelParametersFlow',
    inputSchema: LevelParametersInputSchema,
    outputSchema: LevelParametersOutputSchema,
  },
  async input => {
    const {output} = await levelParametersPrompt(input);
    return output!;
  }
);
