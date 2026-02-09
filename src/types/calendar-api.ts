import { calendar_v3 } from 'googleapis';

export interface CalendarEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  start: {
    dateTime: string;
    timeZone?: string;
  };
  end: {
    dateTime: string;
    timeZone?: string;
  };
  attendees?: {
    email: string;
    displayName?: string;
    optional?: boolean;
  }[];
  reminders?: {
    useDefault?: boolean;
    overrides?: {
      method: 'email' | 'popup';
      minutes: number;
    }[];
  };
  conferenceData?: {
    createRequest?: {
      requestId?: string;
      conferenceSolutionKey?: {
        type: 'hangoutsMeet';
      };
    };
  };
}

export interface CreateEventInput {
  calendarId: string;
  event: CalendarEvent;
  sendUpdates?: 'all' | 'externalOnly' | 'none';
  conferenceDataVersion?: number;
}

export interface UpdateEventInput extends CreateEventInput {
  eventId: string;
}

export interface DeleteEventInput {
  calendarId: string;
  eventId: string;
  sendUpdates?: 'all' | 'externalOnly' | 'none';
}

export interface GetEventInput {
  calendarId: string;
  eventId: string;
}

export interface ListEventsInput {
  calendarId: string;
  timeMin?: string;
  timeMax?: string;
  maxResults?: number;
  pageToken?: string;
  q?: string;
  singleEvents?: boolean;
  orderBy?: 'startTime' | 'updated';
}

export interface ListEventsResponse {
  items: calendar_v3.Schema$Event[];
  nextPageToken?: string;
}

export interface CalendarListResponse {
  items: calendar_v3.Schema$CalendarListEntry[];
  nextPageToken?: string;
}

export interface CalendarApiConfig {
  tokenPath: string;
  oauthKeysPath: string;
  warningThreshold?: number;
  criticalThreshold?: number;
}

export interface FreeBusyRequest {
  timeMin: string;
  timeMax: string;
  timeZone?: string;
  calendarIds: string[];
}

export interface FreeBusyResponse {
  calendars: {
    [key: string]: {
      busy: Array<{
        start: string;
        end: string;
      }>;
    };
  };
}