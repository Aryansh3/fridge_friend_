'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/health-and-diet-advice.ts';
import '@/ai/flows/recipe-assistant-flow.ts';
import '@/ai/flows/organize-inventory-into-locations.ts';
