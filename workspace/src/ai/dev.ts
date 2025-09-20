
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-stories-from-lesson-notes.ts';
import '@/ai/flows/convert-handwriting-to-text.ts';
import '@/ai/flows/detect-student-engagement.ts';
import '@/ai/flows/generate-quiz-from-engagement.ts';
import '@/ai/flows/get-whiteboard-help.ts';
import '@/ai/flows/analyze-whiteboard-for-mistakes.ts';
import '@/ai/flows/grade-assignment.ts';
import '@/ai/flows/generate-ppt-from-lesson.ts';
import '@/ai/flows/generate-lesson-from-topic.ts';
import '@/ai/flows/translate-text.ts';
import '@/ai/flows/recommend-fixes.ts';
import '@/ai/flows/detect-emotion-from-image.ts';
import '@/ai/flows/generate-quiz-from-context.ts';
import '@/ai/flows/generate-daily-english-task.ts';
import '@/ai/flows/generate-speech-from-text.ts';
import '@/ai/flows/generate-video-from-story.ts';
import '@/ai/flows/generate-personality-dev-story.ts';
