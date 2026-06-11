import { createEvents, EventAttributes } from 'ics';
import { Match } from '../types/match';

/**
 * Format a Date object to YYYYMMDDTHHmmSSZ format for Google Calendar URLs
 */
export function formatToGoogleDate(dateStr: string, offsetHours = 0): string {
  const d = new Date(dateStr);
  if (offsetHours !== 0) {
    d.setHours(d.getHours() + offsetHours);
  }
  return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

/**
 * Generate a Google Calendar link for a single match
 */
export function generateGoogleCalendarLink(match: Match): string {
  const title = `🏆 [World Cup 2026] ${match.home} vs ${match.away}`;
  const details = `${match.stage === 'Group Stage' ? `FIFA World Cup 2026 Group ${match.group} Match` : `FIFA World Cup 2026 - ${match.stage}`}\nStadium: ${match.stadium}, ${match.city}\nMatch #${match.matchNumber}\nCreated via Match2Calendar`;
  const location = `${match.stadium}, ${match.city}, ${match.country}`;
  
  const start = formatToGoogleDate(match.date);
  const end = formatToGoogleDate(match.date, 2); // default 2 hours duration
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${start}/${end}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;
}

/**
 * Hand-crafted ICS backup generator in case of package runtime discrepancies.
 * Generates an RFC-5545 compliant VCALENDAR.
 */
function generateFallbackICS(matches: Match[]): string {
  let icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Match2Calendar//FIFA World Cup 2026//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  matches.forEach(match => {
    const dStart = new Date(match.date);
    const dEnd = new Date(dStart.getTime() + 120 * 60 * 1000); // 2 hours
    const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const startStr = dStart.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const endStr = dEnd.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    const summary = `🏆 [World Cup 2026] ${match.home} vs ${match.away}`;
    const description = `FIFA World Cup 2026 Stage: ${match.stage}${match.group ? ` (Group ${match.group})` : ''}\\nStadium: ${match.stadium}, ${match.city}\\nMatch Number: #${match.matchNumber}\\nExported via Match2Calendar`;
    const location = `${match.stadium}, ${match.city}, ${match.country}`;
    
    icsLines.push('BEGIN:VEVENT');
    icsLines.push(`UID:match-2026-${match.id}@match2calendar.worldcup`);
    icsLines.push(`DTSTAMP:${stamp}`);
    icsLines.push(`DTSTART:${startStr}`);
    icsLines.push(`DTEND:${endStr}`);
    icsLines.push(`SUMMARY:${summary}`);
    icsLines.push(`DESCRIPTION:${description}`);
    icsLines.push(`LOCATION:${location}`);
    
    // Add Alarm (30 minutes before)
    icsLines.push('BEGIN:VALARM');
    icsLines.push('TRIGGER:-PT30M');
    icsLines.push('ACTION:DISPLAY');
    icsLines.push('DESCRIPTION:Reminder: Match starts in 30 minutes!');
    icsLines.push('END:VALARM');
    
    icsLines.push('END:VEVENT');
  });

  icsLines.push('END:VCALENDAR');
  return icsLines.join('\r\n');
}

/**
 * Generates external download for .ics files of all selected matches
 */
export function downloadCalendarICS(matches: Match[]): boolean {
  if (matches.length === 0) return false;

  const events: EventAttributes[] = matches.map(match => {
    const d = new Date(match.date);
    
    // Extract dates for UTC
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1; // ics uses 1-12
    const day = d.getUTCDate();
    const hour = d.getUTCHours();
    const minute = d.getUTCMinutes();

    const title = `🏆 [World Cup 2026] ${match.home} vs ${match.away}`;
    const desc = `${match.stage === 'Group Stage' ? `FIFA World Cup 2026 Group ${match.group} Match` : `FIFA World Cup 2026 - ${match.stage}`}\nStadium: ${match.stadium}, ${match.city}\nMatch #${match.matchNumber}\nExported from Match2Calendar`;
    const loc = `${match.stadium}, ${match.city}, ${match.country}`;

    return {
      start: [year, month, day, hour, minute],
      startInputType: 'utc',
      duration: { hours: 2, minutes: 0 },
      title: title,
      description: desc,
      location: loc,
      status: 'CONFIRMED',
      busyStatus: 'BUSY',
      alarms: [
        {
          action: 'display',
          description: `Reminder: ${match.home} vs ${match.away} is starting in 30 minutes!`,
          trigger: { minutes: 30, before: true }
        }
      ]
    };
  });

  let icsContent = '';
  
  // Try using the 'ics' package
  const { error, value } = createEvents(events);
  if (value && !error) {
    icsContent = value;
  } else {
    console.warn("Falling back to fallback ICS generator due to error:", error);
    icsContent = generateFallbackICS(matches);
  }

  // Create downloadable Blob
  try {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const count = matches.length;
    const filename = count === 1 
      ? `world_cup_match_${matches[0].matchNumber}.ics`
      : `world_cup_selected_${count}_matches.ics`;
      
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    console.error("Failed to trigger file download:", err);
    return false;
  }
}
