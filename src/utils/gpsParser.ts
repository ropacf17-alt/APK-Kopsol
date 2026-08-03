/**
 * Helper to parse Google Maps GPS links or coordinate strings to extract latitude and longitude.
 * Supports standard URLs, short links, @lat,lng, q=lat,lng, and raw "lat, lng" strings.
 */
export function parseGpsUrl(input: string): { latitude: number; longitude: number } | null {
  if (!input) return null;
  const str = input.trim();

  // Pattern 1: @lat,lng e.g. https://www.google.com/maps/place/.../@-10.177202,123.607012,17z
  const atMatch = str.match(/@(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { latitude: lat, longitude: lng };
  }

  // Pattern 2: q=lat,lng or ll=lat,lng or destination=lat,lng e.g. https://maps.google.com/?q=-10.177202,123.607012
  const qMatch = str.match(/(?:q|ll|destination)=(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (qMatch) {
    const lat = parseFloat(qMatch[1]);
    const lng = parseFloat(qMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { latitude: lat, longitude: lng };
  }

  // Pattern 3: direct coordinate format e.g. "-10.177202, 123.607012" or "-10.177202,123.607012"
  const coordMatch = str.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (coordMatch) {
    const lat = parseFloat(coordMatch[1]);
    const lng = parseFloat(coordMatch[2]);
    if (!isNaN(lat) && !isNaN(lng)) return { latitude: lat, longitude: lng };
  }

  return null;
}

export function generateGoogleMapsUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
}
