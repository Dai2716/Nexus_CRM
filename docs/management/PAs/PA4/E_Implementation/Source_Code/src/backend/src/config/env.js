import 'dotenv/config';
import { readEnv } from './settings.js';

export const env = readEnv(process.env);
