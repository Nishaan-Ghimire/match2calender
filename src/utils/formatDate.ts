export function formatLocalTime(utcDate: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    }).format(new Date(utcDate));
  } catch (e) {
    return utcDate;
  }
}

export function formatMatchDay(utcDate: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(new Date(utcDate));
  } catch (e) {
    return utcDate;
  }
}

// Extra short helper format
export function formatMatchShortDate(utcDate: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date(utcDate));
  } catch (e) {
    return utcDate;
  }
}

// Extra hours helper format (e.g. "20:00")
export function formatMatchTimeOnly(utcDate: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(utcDate));
  } catch (e) {
    return utcDate;
  }
}
