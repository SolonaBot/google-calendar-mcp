const { google } = require('googleapis');
const fs = require('fs').promises;
const path = require('path');

const SCOPES = ['https://www.googleapis.com/auth/calendar'];
const TOKEN_PATH = path.join(process.env.HOME, '.gcp-shared-tokens.json');
const KEYS_PATH = path.join(__dirname, 'gcp-oauth.keys.json');
const AUTH_CODE = '4/0Ab32j93Is6Omq87igGHXj0chqJOFWLKSMzSg7nx5WD4R8cwj3eTSlxZRwC0wLrgbp-nPjQ';

async function main() {
  try {
    const content = await fs.readFile(KEYS_PATH, 'utf8');
    const keys = JSON.parse(content);
    const { client_id, client_secret, redirect_uris } = keys.installed;

    const oAuth2Client = new google.auth.OAuth2(
      client_id,
      client_secret,
      redirect_uris[0]
    );

    console.log('Exchanging authorization code for tokens...');
    const { tokens } = await oAuth2Client.getToken(AUTH_CODE);
    
    let existingTokens = {};
    try {
      const existing = await fs.readFile(TOKEN_PATH, 'utf8');
      existingTokens = JSON.parse(existing);
    } catch (e) {
      // File doesn't exist
    }

    const existingScopes = existingTokens.scope || [];
    const mergedScopes = [...new Set([...existingScopes, ...SCOPES])];

    const tokenData = {
      ...existingTokens,
      ...tokens,
      scope: mergedScopes
    };

    await fs.writeFile(TOKEN_PATH, JSON.stringify(tokenData, null, 2));
    console.log('✅ Token saved to:', TOKEN_PATH);
    console.log('✅ Calendar scope authorized successfully!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();