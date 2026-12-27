#!/usr/bin/env node
/**
 * Generate a strong random private access code or SHA-256 hash for .env / config.local.php
 *
 * Usage:
 *   node scripts/hash-code.mjs                 # Generates a random 24-char secret + its sha256 hash
 *   node scripts/hash-code.mjs "my-secret"     # Outputs sha256:<hex> for your chosen secret
 */

import crypto from 'node:crypto';

const input = process.argv[2];

if (!input) {
  const generated = crypto.randomBytes(18).toString('base64url');
  const hashed = 'sha256:' + crypto.createHash('sha256').update(generated, 'utf8').digest('hex');
  console.log('');
  console.log('Generated Private Access Code (share with reviewers):');
  console.log(`  ${generated}`);
  console.log('');
  console.log('Store this hash in .env or php/config.local.php:');
  console.log(`  HAMESH_ACCESS_CODE=${hashed}`);
  console.log('');
} else {
  const hashed = 'sha256:' + crypto.createHash('sha256').update(input, 'utf8').digest('hex');
  console.log(hashed);
}
