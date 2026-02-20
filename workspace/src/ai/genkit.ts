import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

const primaryApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const secondaryApiKey =
  process.env.GEMINI_API_KEY_SECONDARY ||
  process.env.GOOGLE_API_KEY_SECONDARY ||
  primaryApiKey;

// Client for core teaching tools (Whiteboard, Quiz, Grader) - uses primary key
export const ai = genkit({
  plugins: [primaryApiKey ? googleAI({apiKey: primaryApiKey}) : googleAI()],
});

// Client for creative & utility tools (PPT, Story, Lessons, etc.) - uses secondary key
export const aiCreative = genkit({
  plugins: [secondaryApiKey ? googleAI({apiKey: secondaryApiKey}) : googleAI()],
});
