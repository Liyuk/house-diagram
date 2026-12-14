#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distCli = path.resolve(__dirname, '../dist/cli.js');
const srcCli = path.resolve(__dirname, '../src/cli.ts');

const entry = existsSync(distCli) ? distCli : srcCli;
const { runCli } = await import(entry);
const exitCode = runCli(process.argv.slice(2));
process.exit(exitCode);
