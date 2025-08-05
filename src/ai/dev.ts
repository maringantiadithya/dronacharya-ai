import { config } from 'dotenv';
config();

import '@/ai/flows/get-suggestions-from-mistakes.ts';
import '@/ai/flows/recommend-fixes.ts';
import '@/ai/flows/generate-stories-from-lesson-notes.ts';
import '@/ai/flows/convert-handwriting-to-text.ts';
