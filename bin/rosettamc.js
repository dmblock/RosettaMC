#!/usr/bin/env node
import('../dist/cli/index.js').catch((e) => {
  console.error('[rosettamc] Failed to load CLI:', e.message);
  process.exit(1);
});
