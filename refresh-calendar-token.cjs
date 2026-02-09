#!/usr/bin/env node

const { google } = require('googleapis');
const fs = require('fs').promises;
const path = require('path');
const http = require('http');
const url = require('url');
const open = require('open');

const SCOPES = ['https://www.googleapis.com/auth/calendar'];
const TOKEN_PATH = path.join(process.env.HOME, '.gcp-shared-tokens.json');
const KEYS_PATH = path.join(__dirname, 'gcp-oauth.keys.json');

async function main() {
  try {
    // Load client secrets
    const content = await fs.readFile(KEYS_PATH, 'utf8');
    const keys = JSON.parse(content);
    const { client_id, client_secret, redirect_uris } = keys.installed;

    const oAuth2Client = new google.auth.OAuth2(
      client_id,
      client_secret,
      redirect_uris[0]
    );

    // Generate the url that will be used for authorization
    const authorizeUrl = oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent' // Force consent screen to get new refresh token
    });

    console.log('\n🔐 Authorizing Google Calendar access...\n');
    console.log('Opening browser for authorization...\n');

    // Create a local server to handle the OAuth callback
    const server = http.createServer(async (req, res) => {
      try {
        if (req.url.indexOf('/oauth2callback') > -1) {
          const qs = new url.URL(req.url, 'http://localhost:3000').searchParams;
          const code = qs.get('code');
          
          res.end('Authentication successful! Please return to the console.');
          server.close();

          // Get the access token
          const { tokens } = await oAuth2Client.getToken(code);
          
          // Read existing tokens
          let existingTokens = {};
          try {
            const existing = await fs.readFile(TOKEN_PATH, 'utf8');
            existingTokens = JSON.parse(existing);
          } catch (e) {
            // File doesn't exist yet
          }

          // Merge calendar scope into existing scopes
          const existingScopes = existingTokens.scope || [];
          const mergedScopes = [...new Set([...existingScopes, ...SCOPES])];

          // Save the token
          const tokenData = {
            ...existingTokens,
            ...tokens,
            scope: mergedScopes
          };

          await fs.writeFile(TOKEN_PATH, JSON.stringify(tokenData, null, 2));
          console.log('\n✅ Token saved to:', TOKEN_PATH);
          console.log('✅ Calendar scope authorized successfully!\n');
          process.exit(0);
        }
      } catch (e) {
        console.error('Error during authentication:', e);
        process.exit(1);
      }
    }).listen(3000, () => {
      // Open the browser
      open(authorizeUrl, { wait: false }).then(cp => cp.unref());
    });

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();