# Google Calendar MCP Server

A Model Context Protocol (MCP) server that provides seamless integration with Google Calendar, allowing AI assistants to manage calendar events through a standardized interface.

## Features

- **Calendar Management**
  - List all available calendars
  - View events from any calendar
  - Create new calendar events
  - Update existing events
  - Delete events
  - Process events from screenshots and images

- **Smart Scheduling**
  - Check attendee availability
  - Find suitable meeting times
  - Coordinate between multiple calendars
  - Handle time zone conversions automatically

- **AI-Powered Capabilities**
  - Natural language event creation
  - Intelligent scheduling suggestions
  - Automatic event categorization
  - Context-aware responses

## Usage Examples

### 1. Basic Calendar Operations

```plaintext
# List today's events
"Show me my calendar events for today"

# Create a new event
"Schedule a team meeting for tomorrow at 2 PM for 1 hour"

# Update an event
"Move my 3 PM meeting to 4 PM"

# Delete an event
"Cancel my meeting with John scheduled for tomorrow"
```

### 2. Advanced Features

```plaintext
# Availability Check
"What's my availability next week for a 1-hour meeting?"

# Multi-attendee Coordination
"Find a time when everyone is free for a 30-minute meeting next week"

# Process Screenshots
"Add this event to my calendar" (with an attached screenshot)

# Attendance Management
"Show me all events where attendees haven't responded yet"
```

### 3. Smart Scheduling

```plaintext
# Time Zone Handling
"Schedule a meeting with the Tokyo team at their 10 AM"

# Preference-based Scheduling
"Find a good time for a team meeting during working hours next week"

# Conflict Resolution
"Check if I have any scheduling conflicts this week"
```

## Response Formats

The server provides responses in consistent formats:

### Calendar Events
```json
{
  "id": "event123",
  "summary": "Team Meeting",
  "start": "2024-03-02T14:00:00-05:00",
  "end": "2024-03-02T15:00:00-05:00",
  "attendees": [
    {
      "email": "user@example.com",
      "responseStatus": "accepted"
    }
  ],
  "location": "Conference Room A",
  "description": "Weekly team sync"
}
```

### Availability Slots
```json
{
  "available_slots": [
    {
      "start": "2024-03-03T09:00:00-05:00",
      "end": "2024-03-03T10:00:00-05:00"
    }
  ],
  "timezone": "America/New_York"
}
```

## Best Practices

1. **Event Creation**
   - Always include essential details: title, time, duration
   - Specify time zone when scheduling across regions
   - Add descriptions for better context

2. **Attendee Management**
   - Check attendee availability before scheduling
   - Include all necessary participants
   - Set appropriate response requirements

3. **Schedule Management**
   - Regular sync of calendar data
   - Handle conflicts proactively
   - Maintain buffer time between meetings

4. **Error Handling**
   - Verify input data before creating events
   - Handle time zone differences carefully
   - Provide clear error messages

## Security and Privacy

- Local execution for enhanced security
- OAuth 2.0 authentication
- Secure token storage
- Permission-based access control
- Regular token refresh
- No permanent credential storage

## Troubleshooting

### Common Issues and Solutions

1. **Authentication Errors**
   - Verify OAuth credentials
   - Check token expiration
   - Ensure proper scopes are set

2. **Event Creation Issues**
   - Validate date/time formats
   - Check calendar permissions
   - Verify attendee email addresses

3. **Sync Problems**
   - Check internet connectivity
   - Verify API quotas
   - Ensure token validity

## Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

## License

MIT License - See LICENSE file for details

## Support

- GitHub Issues: Report bugs and feature requests
- Documentation: [Link to detailed documentation]
- Updates: Check releases for latest versions

For detailed installation instructions, see [INSTALL_SETUP.md](./INSTALL_SETUP.md)
