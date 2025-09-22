export interface BirthdayPerson {
  id: string;
  name: string;
  email: string;
  photoUrl?: string;
  department?: string;
}

export interface StickyNote {
  id: string;
  personEmail: string;
  message: string;
  author: string;
  timestamp: number;
  date: string; // YYYY-MM-DD format
  color: string;
}

export interface ZohoConfig {
  apiKey: string;
  orgId: string;
  baseUrl: string;
}