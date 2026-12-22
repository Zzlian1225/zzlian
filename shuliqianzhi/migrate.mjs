#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { migrate } from './anchors.mjs';

const args = process.argv.slice(2);
if (args.length !== 3 || args.includes('--help')) {
  console.error('Usage: node migrate.mjs before.md after.md notes.json');
  process.exitCode = args.includes('--help') ? 0 : 1;
} else {
  try {
    const [before, after, json] = await Promise.all(args.map(path => readFile(path, 'utf8')));
    const results = migrate(before, after, JSON.parse(json));
    const review = results.filter(r => r.status === 'review').length;
    const report = { total: results.length, review, results };
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    // Never silently turn an unresolved batch into a fully migrated document.
    if (review) process.exitCode = 2;
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
