/** Approximate country centroids (lat, lon) for the most common GDELT source
 *  countries. Keyed by both ISO alpha-2 and GDELT's English country names so
 *  either the Event tables or DOC API output can be mapped. */

export type LatLon = [number, number];

export const CENTROIDS: Record<string, LatLon> = {
  ID: [-2.5, 118.0],
  US: [39.8, -98.6],
  GB: [54.0, -2.0],
  AU: [-25.3, 133.8],
  SG: [1.35, 103.8],
  MY: [4.2, 101.9],
  CN: [35.9, 104.2],
  JP: [36.2, 138.3],
  IN: [22.6, 79.6],
  TH: [15.1, 101.0],
  VN: [16.2, 107.8],
  PH: [12.9, 121.8],
  KR: [36.4, 127.9],
  DE: [51.2, 10.4],
  FR: [46.6, 2.4],
  NL: [52.1, 5.3],
  AE: [23.4, 53.8],
  SA: [23.9, 45.1],
  QA: [25.3, 51.2],
  RU: [61.5, 105.3],
  BR: [-14.2, -51.9],
  CA: [56.1, -106.3],
  ZA: [-30.6, 22.9],
  NZ: [-41.8, 172.0],
};

// GDELT DOC API uses English country names — map the common ones to codes.
export const NAME_TO_CODE: Record<string, string> = {
  Indonesia: "ID",
  "United States": "US",
  "United Kingdom": "GB",
  Australia: "AU",
  Singapore: "SG",
  Malaysia: "MY",
  China: "CN",
  Japan: "JP",
  India: "IN",
  Thailand: "TH",
  Vietnam: "VN",
  Philippines: "PH",
  "South Korea": "KR",
  Germany: "DE",
  France: "FR",
  Netherlands: "NL",
  "United Arab Emirates": "AE",
  "Saudi Arabia": "SA",
  Qatar: "QA",
  Russia: "RU",
  Brazil: "BR",
  Canada: "CA",
  "South Africa": "ZA",
  "New Zealand": "NZ",
};

export function resolveCentroid(key: string): LatLon | null {
  if (CENTROIDS[key]) return CENTROIDS[key];
  const code = NAME_TO_CODE[key];
  return code ? CENTROIDS[code] ?? null : null;
}
