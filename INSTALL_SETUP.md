# Detailed Installation Guide

This guide provides comprehensive, step-by-step instructions for setting up the Google Calendar MCP server.

## Prerequisites

- Node.js 16 or higher
- npm (comes with Node.js)
- Git
- A Google account
- Basic terminal/command line knowledge

## Step 1: System Setup

1. **Check Node.js Installation**
   ```bash
   node --version   # Should be 16 or higher
   npm --version    # Verify npm is installed
   ```
   If Node.js is not installed or needs updating:
   - Download from [nodejs.org](https://nodejs.org/)
   - Choose the LTS version for stability

2. **Create Project Directory**
   ```bash
   # Create a directory in your preferred location
   mkdir -p ~/Documents/Cline/MCP
   cd ~/Documents/Cline/MCP
   ```

## Step 2: Clone and Install

1. **Clone Repository**
   ```bash
   # Create directory and clone repo
   mkdir google-calendar-mcp
   cd google-calendar-mcp
   git clone https://github.com/pashpashpash/google-calendar-mcp.git .
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build Project**
   ```bash
   npm run build
   ```

## Step 3: Google Cloud Setup

1. **Create Google Cloud Project**
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Click "Select a project" → "New Project"
   - Enter a project name (e.g., "Google Calendar MCP")
   - Click "Create"

2. **Enable Google Calendar API**
   - In the Cloud Console, go to [API Library](https://console.cloud.google.com/apis/library)
   - Search for "Google Calendar API"
   - Click "Enable"

3. **Configure OAuth Consent Screen**
   - Go to [OAuth consent screen](https://console.cloud.google.com/apis/credentials/consent)
   - Choose "External" user type
   - Fill in required information:
     - App name: "Google Calendar MCP"
     - User support email: Your email
     - Developer contact email: Your email
   - Click "Save and Continue"
   - Add scope: `https://www.googleapis.com/auth/calendar.events`
   - Add your email as a test user
   - Complete the configuration

4. **Create OAuth Credentials**
   - Go to [Credentials](https://console.cloud.google.com/apis/credentials)
   - Click "Create Credentials" → "OAuth client ID"
   - Choose "Desktop app"
   - Enter name (e.g., "Google Calendar MCP Desktop")
   - Click "Create"
   - Download the JSON file
   - Rename it to `gcp-oauth.keys.json`
   - Move it to your project root directory

## Step 4: Authentication Setup

1. **Place Credentials**
   ```bash
   # Ensure gcp-oauth.keys.json is in the project root
   mv /path/to/downloaded/gcp-oauth.keys.json .
   ```

2. **Run Authentication**
   ```bash
   npm run auth
   ```
   - Browser will open for Google authentication
   - Select your Google account
   - Grant requested permissions
   - Tokens will be saved to `.gcp-saved-tokens.json`

## Step 5: MCP Configuration

1. **Create/Update MCP Settings**
   - Location: 
     - macOS: `~/Library/Application Support/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`
     - Windows: `%APPDATA%/Code/User/globalStorage/saoudrizwan.claude-dev/settings/cline_mcp_settings.json`

2. **Add Server Configuration**
   ```json
   {
     "mcpServers": {
       "github.com/pashpashpash/google-calendar-mcp": {
         "command": "node",
         "args": ["/absolute/path/to/google-calendar-mcp/build/index.js"],
         "cwd": "/absolute/path/to/google-calendar-mcp",
         "env": {
           "GOOGLE_APPLICATION_CREDENTIALS": "/absolute/path/to/google-calendar-mcp/gcp-oauth.keys.json"
         },
         "disabled": false,
         "autoApprove": [
           "list_calendars",
           "list_events",
           "create_event",
           "update_event",
           "delete_event"
         ]
       }
     }
   }
   ```
   Replace `/absolute/path/to/` with your actual path

## Step 6: Verification

1. **Check Installation**
   ```bash
   # Verify the build exists
   ls build/index.js
   
   # Check credentials
   ls gcp-oauth.keys.json
   ls .gcp-saved-tokens.json
   ```

2. **Test Server**
   - Restart VSCode/Claude Desktop
   - Try a simple calendar command like "Show my calendar events for today"

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify `gcp-oauth.keys.json` is in the correct location
   - Check file permissions
   - Try deleting `.gcp-saved-tokens.json` and re-authenticating

2. **Build Errors**
   ```bash
   # Clean and rebuild
   rm -rf build/
   rm -rf node_modules/
   npm install
   npm run build
   ```

3. **Path Issues**
   - Ensure all paths in MCP settings are absolute
   - Verify file permissions
   - Check for typos in file names

4. **OAuth Issues**
   - Confirm API is enabled
   - Verify you're added as a test user
   - Check OAuth consent screen configuration

### Getting Help

1. **Check Logs**
   ```bash
   # View MCP logs
   tail -f ~/Library/Logs/Claude/mcp*.log
   ```

2. **Update Dependencies**
   ```bash
   npm update
   ```

3. **Clean Start**
   - Delete credentials and tokens
   - Re-authenticate
   - Restart VSCode/Claude Desktop

## Security Notes

- Keep `gcp-oauth.keys.json` secure
- Don't commit credential files
- Regularly update dependencies
- Monitor API usage
- Review OAuth permissions

## Next Steps

After installation:
1. Review the README.md for usage instructions
2. Test basic calendar operations
3. Explore advanced features
4. Set up error monitoring
5. Plan regular maintenance

For usage examples and API documentation, refer to the [README.md](./README.md).
