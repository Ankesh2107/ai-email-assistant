#!/usr/bin/env node
// Usage:  node cli.js "email text"   or   cat email.txt | node cli.js [--json]
import { text } from 'node:stream/consumers';
import { InputError, processEmail } from './src/core.js';

const args = process.argv.slice(2), asJson = args.includes('--json'), words = args.filter(a => a !== '--json').join(' ');
if (!words && process.stdin.isTTY) {
  console.log('Usage: node cli.js "email text"\n       cat email.txt | node cli.js --json');
  process.exit(1);
}
try {
  const result = await processEmail(words || await text(process.stdin), {
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_MODEL || undefined,
    onError: error => console.error(`AI unavailable, using a template (${error.message})`),
  });
  console.log(asJson ? JSON.stringify(result, null, 2) : `${result.category} (${result.source})\n\n${result.reply}`);
} catch (error) {
  if (!(error instanceof InputError)) throw error;
  console.error(error.message);
  process.exit(1);
}
