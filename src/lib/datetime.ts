/**
 * Format timestamp ISO 8601 ke zona waktu Asia/Jakarta (WIB)
 */
export function formatWIB(
  isoDateString: string,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
): string {
  try {
    const date = new Date(isoDateString);
    if (isNaN(date.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      ...options,
    }).format(date);
  } catch {
    return '-';
  }
}

/**
 * Format jam dan menit (HH:mm WIB)
 */
export function formatTimeWIB(isoDateString: string): string {
  try {
    const date = new Date(isoDateString);
    if (isNaN(date.getTime())) return '-';
    const timeStr = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
    return `${timeStr} WIB`;
  } catch {
    return '-';
  }
}

/**
 * Mendapatkan string tanggal hari ini dalam format YYYY-MM-DD berbasis WIB
 */
export function getTodayWIBString(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  return `${year}-${month}-${day}`;
}

/**
 * Memeriksa apakah ISO string berada di tanggal yang sama dengan hari ini di WIB
 */
export function isTodayWIB(isoDateString: string): boolean {
  try {
    const date = new Date(isoDateString);
    if (isNaN(date.getTime())) return false;

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    return `${year}-${month}-${day}` === getTodayWIBString();
  } catch {
    return false;
  }
}
