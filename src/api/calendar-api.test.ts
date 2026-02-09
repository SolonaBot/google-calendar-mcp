/// <reference types="@jest/globals" />

const { writeFile } = require('fs/promises');
const setup = require('../test/setup');
const { CalendarApi } = require('./calendar-api');

// Mock the googleapis
jest.mock('googleapis', () => {
  const mockCalendar = {
    events: {
      insert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      get: jest.fn(),
      list: jest.fn()
    },
    calendarList: {
      list: jest.fn()
    },
    freebusy: {
      query: jest.fn()
    }
  };

  return {
    google: {
      calendar: jest.fn(() => mockCalendar)
    }
  };
});

describe('CalendarApi', () => {
  let api: any;
  const mockEvent = {
    id: 'test-event-id',
    summary: 'Test Event',
    start: { dateTime: '2025-01-01T10:00:00Z' },
    end: { dateTime: '2025-01-01T11:00:00Z' }
  };

  beforeEach(async () => {
    await setup.setupTestEnvironment();

    // Create test OAuth keys
    await writeFile(setup.TEST_CONFIG.oauthKeysPath, JSON.stringify({
      web: {
        client_id: 'test-client-id',
        project_id: 'test-project',
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_secret: 'test-client-secret',
        redirect_uris: ['http://localhost:3000/oauth2callback']
      }
    }));

    const initialTokens = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
      expiry_date: Date.now() + 7200000,
      token_type: 'Bearer',
      scope: ['https://www.googleapis.com/auth/calendar']
    };

    await writeFile(setup.TEST_CONFIG.tokenPath, JSON.stringify(initialTokens));
    
    api = new CalendarApi(setup.TEST_CONFIG);
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await setup.cleanupTestEnvironment();
  });

  it('should create event successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    calendar.events.insert.mockResolvedValueOnce({
      data: mockEvent
    });

    const result = await api.createEvent({
      calendarId: 'primary',
      event: {
        summary: 'Test Event',
        start: { dateTime: '2025-01-01T10:00:00Z' },
        end: { dateTime: '2025-01-01T11:00:00Z' }
      }
    });

    expect(result).toEqual(mockEvent);
    expect(calendar.events.insert).toHaveBeenCalled();
  });

  it('should update event successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    calendar.events.update.mockResolvedValueOnce({
      data: mockEvent
    });

    const result = await api.updateEvent({
      calendarId: 'primary',
      eventId: 'test-event-id',
      event: {
        summary: 'Updated Event',
        start: { dateTime: '2025-01-01T10:00:00Z' },
        end: { dateTime: '2025-01-01T11:00:00Z' }
      }
    });

    expect(result).toEqual(mockEvent);
    expect(calendar.events.update).toHaveBeenCalled();
  });

  it('should delete event successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    calendar.events.delete.mockResolvedValueOnce({});

    await api.deleteEvent({
      calendarId: 'primary',
      eventId: 'test-event-id'
    });

    expect(calendar.events.delete).toHaveBeenCalled();
  });

  it('should get event successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    calendar.events.get.mockResolvedValueOnce({
      data: mockEvent
    });

    const result = await api.getEvent({
      calendarId: 'primary',
      eventId: 'test-event-id'
    });

    expect(result).toEqual(mockEvent);
    expect(calendar.events.get).toHaveBeenCalled();
  });

  it('should list events successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    const mockEvents = {
      items: [mockEvent],
      nextPageToken: 'next-token'
    };

    calendar.events.list.mockResolvedValueOnce({
      data: mockEvents
    });

    const result = await api.listEvents({
      calendarId: 'primary',
      timeMin: '2025-01-01T00:00:00Z',
      timeMax: '2025-01-02T00:00:00Z'
    });

    expect(result.items).toEqual(mockEvents.items);
    expect(result.nextPageToken).toBe(mockEvents.nextPageToken);
    expect(calendar.events.list).toHaveBeenCalled();
  });

  it('should list calendars successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    const mockCalendars = {
      items: [{ id: 'calendar1', summary: 'Calendar 1' }],
      nextPageToken: 'next-token'
    };

    calendar.calendarList.list.mockResolvedValueOnce({
      data: mockCalendars
    });

    const result = await api.listCalendars();

    expect(result.items).toEqual(mockCalendars.items);
    expect(result.nextPageToken).toBe(mockCalendars.nextPageToken);
    expect(calendar.calendarList.list).toHaveBeenCalled();
  });

  it('should check free/busy successfully', async () => {
    const { google } = require('googleapis');
    const calendar = google.calendar();
    const mockResponse = {
      calendars: {
        'primary': {
          busy: [{
            start: '2025-01-01T10:00:00Z',
            end: '2025-01-01T11:00:00Z'
          }]
        }
      }
    };

    calendar.freebusy.query.mockResolvedValueOnce({
      data: mockResponse
    });

    const result = await api.checkFreeBusy({
      timeMin: '2025-01-01T00:00:00Z',
      timeMax: '2025-01-02T00:00:00Z',
      calendarIds: ['primary']
    });

    expect(result.calendars).toEqual(mockResponse.calendars);
    expect(calendar.freebusy.query).toHaveBeenCalled();
  });

  it('should get health status successfully', async () => {
    const status = await api.getHealthStatus();
    
    expect(status).toEqual(expect.objectContaining({
      isValid: true,
      refreshTokenValid: true,
      errorCount: 0
    }));
  });
});