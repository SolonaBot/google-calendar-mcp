#!/usr/bin/env node
import { authenticate } from '@google-cloud/local-auth';
import * as fs from 'fs/promises';
import * as path from 'path';
import { OAuth2Client } from 'google-auth-library';

function getKeysFilePath(): string {
  const relativePath = path.join(
    path.dirname(new URL(import.meta.url).pathname),
    './gcp-oauth.keys.json'
  );
  return path.resolve(relativePath);
}

function getSecureTokenPath(): string {
  return path.join(
    path.dirname(new URL(import.meta.url).pathname),
    '../.gcp-saved-tokens.json'
  );
}

async function forceTokenRefresh(): Promise<void> {
  console.log("Starting token refresh process...");
  
  // 1. Check if keys file exists
  const keysPath = getKeysFilePath();
  try {
    await fs.access(keysPath);
  } catch (error) {
    console.error("OAuth keys file not found. Please ensure gcp-oauth.keys.json exists.");
    process.exit(1);
  }

  // 2. Remove existing tokens to force new authentication
  const tokenPath = getSecureTokenPath();
  try {
    await fs.unlink(tokenPath);
    console.log("Removed existing token file.");
  } catch (error) {
    // Ignore if file doesn't exist
  }

  // 3. Perform new authentication
  try {
    console.log("Initiating new authentication...");
    const auth = await authenticate({
      keyfilePath: keysPath,
      scopes: [
        'https://www.googleapis.com/auth/calendar',
        'https://www.googleapis.com/auth/calendar.events'
      ],
    });

    // 4. Save new tokens
    await fs.writeFile(
      tokenPath,
      JSON.stringify(auth.credentials, null, 2),
      { mode: 0o600 }
    );
    
    console.log("Successfully refreshed and saved new tokens!");
    process.exit(0);
  } catch (error) {
    console.error("Error during authentication:", error);
    process.exit(1);
  }
}

// Run the refresh
forceTokenRefresh().catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
