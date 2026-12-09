import type { GroceryStore } from "./types.js";

export interface GroceryStoreLocator {
  findStoresByZip(zipCode: string): Promise<GroceryStore[]>;
}

export function normalizeZipCode(rawZip: string): string | null {
  const cleaned = rawZip.trim();
  const fiveDigitMatch = cleaned.match(/^(\d{5})(?:-\d{4})?$/);
  return fiveDigitMatch?.[1] ?? null;
}

function haversineMiles(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusMiles = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusMiles * c * 10) / 10;
}

type ZippopotamResponse = {
  places?: Array<{
    latitude: string;
    longitude: string;
    "place name"?: string;
    "state abbreviation"?: string;
  }>;
};

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    name?: string;
    housenumber?: string;
    street?: string;
    city?: string;
    state?: string;
  };
};

export class OsmGroceryStoreLocator implements GroceryStoreLocator {
  async findStoresByZip(rawZip: string): Promise<GroceryStore[]> {
    const zip = normalizeZipCode(rawZip);
    if (!zip) {
      throw new Error(`Invalid US zip code: "${rawZip}". Expected 5 digits.`);
    }

    const zipRes = await fetch(`https://api.zippopotam.us/us/${zip}`, {
      headers: { "User-Agent": "MiseMealPlanner/1.0" },
    });
    if (zipRes.status === 404) {
      throw new Error(`US zip code "${zip}" not found or has no street location.`);
    }
    if (!zipRes.ok) {
      throw new Error(`Zip lookup failed (${zipRes.status})`);
    }

    const zipData = (await zipRes.json()) as ZippopotamResponse;
    const place = zipData.places?.[0];
    if (!place) {
      throw new Error(`No coordinates available for zip code "${zip}".`);
    }

    const centerLat = Number(place.latitude);
    const centerLon = Number(place.longitude);
    const fallbackCity = place["place name"]
      ? `${place["place name"]}, ${place["state abbreviation"] ?? ""}`.trim()
      : zip;

    const queries = ["supermarket", "grocery"];
    const seen = new Set<string>();
    const stores: GroceryStore[] = [];

    for (const q of queries) {
      const photonUrl = `https://photon.komoot.io/api/?q=${q}&lat=${centerLat}&lon=${centerLon}&limit=10`;
      const photonRes = await fetch(photonUrl, {
        headers: { "User-Agent": "MiseMealPlanner/1.0" },
      });
      if (!photonRes.ok) {
        continue;
      }

      const photonData = (await photonRes.json()) as {
        features?: PhotonFeature[];
      };

      for (const feature of photonData.features ?? []) {
        const props = feature.properties;
        const coords = feature.geometry?.coordinates;
        const name = props?.name?.trim();
        if (!name || !coords || coords.length < 2) {
          continue;
        }

        const [lon, lat] = coords;
        const distanceMiles = haversineMiles(centerLat, centerLon, lat, lon);
        if (distanceMiles > 10) {
          continue;
        }

        const streetParts = [props?.housenumber, props?.street].filter(Boolean);
        const address =
          streetParts.length > 0
            ? `${streetParts.join(" ")}${props?.city ? `, ${props.city}` : ""}`
            : `Near ${fallbackCity} (${zip})`;

        const dedupeKey = `${name.toLowerCase()}|${address.toLowerCase()}`;
        if (seen.has(dedupeKey)) {
          continue;
        }
        seen.add(dedupeKey);

        stores.push({
          id: `osm-${props?.osm_id ?? stores.length + 1}`,
          name,
          address,
          distanceMiles,
        });
      }
    }

    return stores
      .sort((a, b) => (a.distanceMiles ?? 99) - (b.distanceMiles ?? 99))
      .slice(0, 6);
  }
}
