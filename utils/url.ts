/**
 * Normalize a URL coming from the Flightradar24 integration.
 *
 * The integration can report photo URLs with the scheme duplicated, e.g.
 * `https:https://www.flightradar24.com/...`. Browsers treat that as a
 * malformed URL and the image fails to load. Collapse any repeated leading
 * scheme and upgrade protocol-relative URLs so the value can be used directly
 * in an `src` attribute.
 */
export function normalizeUrl(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;

    let url = value.trim();
    if (!url) return undefined;

    let previous: string;
    do {
        previous = url;
        url = url.replace(/^https?:\/*(?=https?:\/\/)/i, '');
    } while (url !== previous);

    if (url.startsWith('//')) {
        return `https:${url}`;
    }

    return url;
}
