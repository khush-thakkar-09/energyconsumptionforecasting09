/**
 * Format watts to a display string with commas.
 * e.g. 34210.56 → "34,211"
 */
export function formatWatts(watts: number): string {
    return Math.round(watts).toLocaleString('en-US');
}

/**
 * Format watts to kilowatts.
 * e.g. 34210.56 → "34.21"
 */
export function formatKilowatts(watts: number): string {
    return (watts / 1000).toFixed(2);
}

/**
 * Format an ISO datetime string to a readable display.
 * e.g. "2017-06-15T14:30:00" → "June 15, 2017 at 14:30"
 */
export function formatDatetime(isoString: string): string {
    const dt = new Date(isoString);
    return dt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }) + ' at ' + dt.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
}
