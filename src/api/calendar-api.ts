import { google, calendar_v3 } from 'googleapis';
import { TokenManager } from '@google-mcp/shared-auth';
import logger from '../utils/logger';
import type {
  CalendarApiConfig,
  CreateEventInput,
  UpdateEventInput,
  DeleteEventInput,
  GetEventInput,
  ListEventsInput,
  ListEventsResponse,
  CalendarListResponse,
  FreeBusyRequest,
  FreeBusyResponse,
  CalendarEvent
} from '../types/calendar-api';

export class CalendarApi {
  private calendar: calendar_v3.Calendar;
  private tokenManager: TokenManager;

  constructor(config: CalendarApiConfig) {
    this.tokenManager = new TokenManager({
      service: 'calendar',
      scopes: ['https://www.googleapis.com/auth/calendar'],
      oauthKeysPath: config.oauthKeysPath
    });

    this.calendar = google.calendar('v3');
  }

  async createEvent(input: CreateEventInput): Promise<calendar_v3.Schema$Event> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.events.insert({
        auth,
        calendarId: input.calendarId,
        requestBody: input.event as calendar_v3.Schema$Event,
        sendUpdates: input.sendUpdates,
        conferenceDataVersion: input.conferenceDataVersion
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to create event', { error });
      throw error;
    }
  }

  async updateEvent(input: UpdateEventInput): Promise<calendar_v3.Schema$Event> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.events.update({
        auth,
        calendarId: input.calendarId,
        eventId: input.eventId,
        requestBody: input.event as calendar_v3.Schema$Event,
        sendUpdates: input.sendUpdates
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to update event', { error });
      throw error;
    }
  }

  async deleteEvent(input: DeleteEventInput): Promise<void> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      await this.calendar.events.delete({
        auth,
        calendarId: input.calendarId,
        eventId: input.eventId,
        sendUpdates: input.sendUpdates
      });
    } catch (error) {
      logger.error('Failed to delete event', { error });
      throw error;
    }
  }

  async getEvent(input: GetEventInput): Promise<calendar_v3.Schema$Event> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.events.get({
        auth,
        calendarId: input.calendarId,
        eventId: input.eventId
      });

      return response.data;
    } catch (error) {
      logger.error('Failed to get event', { error });
      throw error;
    }
  }

  async listEvents(input: ListEventsInput): Promise<ListEventsResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.events.list({
        auth,
        calendarId: input.calendarId,
        timeMin: input.timeMin,
        timeMax: input.timeMax,
        maxResults: input.maxResults,
        pageToken: input.pageToken,
        q: input.q,
        singleEvents: input.singleEvents,
        orderBy: input.orderBy
      });

      return {
        items: response.data.items || [],
        nextPageToken: response.data.nextPageToken || undefined
      };
    } catch (error) {
      logger.error('Failed to list events', { error });
      throw error;
    }
  }

  async listCalendars(): Promise<CalendarListResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.calendarList.list({
        auth
      });

      return {
        items: response.data.items || [],
        nextPageToken: response.data.nextPageToken || undefined
      };
    } catch (error) {
      logger.error('Failed to list calendars', { error });
      throw error;
    }
  }

  async checkFreeBusy(request: FreeBusyRequest): Promise<FreeBusyResponse> {
    try {
      const auth = await this.tokenManager.getOAuth2Client();

      const response = await this.calendar.freebusy.query({
        auth,
        requestBody: {
          timeMin: request.timeMin,
          timeMax: request.timeMax,
          timeZone: request.timeZone,
          items: request.calendarIds.map(id => ({ id }))
        }
      });

      const calendars: { [key: string]: { busy: { start: string; end: string }[] } } = {};
      
      // Transform response.data.calendars to match our expected type
      if (response.data.calendars) {
        Object.entries(response.data.calendars).forEach(([calendarId, data]) => {
          if (data.busy) {
            calendars[calendarId] = {
              busy: data.busy.map(period => ({
                start: period.start || '',
                end: period.end || ''
              }))
            };
          }
        });
      }

      return { calendars };
    } catch (error) {
      logger.error('Failed to check free/busy', { error });
      throw error;
    }
  }

}