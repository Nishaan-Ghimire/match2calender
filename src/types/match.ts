export interface Match {
  id: number;
  matchNumber: number;
  home: string;
  away: string;
  date: string; // ISO UTC string (e.g., "2026-06-11T20:00:00Z")
  stadium: string;
  city: string;
  country: string;
  group: string;
  stage: string;
}
