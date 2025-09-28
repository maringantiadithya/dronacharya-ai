import {genkit} from 'genkit';
import {googleAI} from '@gen-ai/googleai';
import { AlwaysOnSampler, DotenvInstrumentation } from 'genkit/instrumentation';

// Client for core teaching tools (Whiteboard, Quiz, Grader) - uses primary key
export const ai = genkit({
  plugins: [googleAI({
    apiKey: process.env.GEMINI_API_KEY,
  })],
});

// Client for creative & utility tools (PPT, Story, Lessons, etc.) - uses secondary key
export const aiCreative = genkit({
    plugins: [googleAI({
        apiKey: process.env.GEMINI_API_KEY_SECONDARY,
    })],
});
