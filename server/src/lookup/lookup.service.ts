import { Injectable } from '@nestjs/common';

export interface PublicListing {
  exists: boolean;
  name?: string;
  address?: string;
  url?: string;
  phone?: string;
}

export interface LookupResult {
  query: { name: string; address?: string };
  google: PublicListing;
  facebook: PublicListing;
  differences: Array<{ field: string; google?: string; facebook?: string }>;
}

@Injectable()
export class LookupService {
  async lookup(name: string, address?: string): Promise<LookupResult> {
    // Stub/mock logic: pretend we searched Google/Facebook
    const normalizedName = name.trim();
    const normalizedAddress = address?.trim();

    const google: PublicListing = {
      exists: normalizedName.length > 0,
      name: normalizedName,
      address: normalizedAddress ?? '—',
      url: 'https://maps.google.com/?q=' + encodeURIComponent(`${normalizedName} ${normalizedAddress ?? ''}`),
      phone: '+33 1 23 45 67 89',
    };

    const facebook: PublicListing = {
      exists: normalizedName.length > 0 && normalizedName.toLowerCase() !== 'unknown',
      name: normalizedName + (normalizedAddress ? '' : ' (FB)'),
      address: normalizedAddress ?? '—',
      url: 'https://facebook.com/search/top?q=' + encodeURIComponent(normalizedName),
      phone: '+33 1 23 45 67 00',
    };

    const differences: Array<{ field: string; google?: string; facebook?: string }> = [];
    const fields: Array<keyof PublicListing> = ['name', 'address', 'phone'];
    for (const field of fields) {
      const gVal = google[field];
      const fVal = facebook[field];
      if ((gVal || fVal) && gVal !== fVal) {
        differences.push({ field, google: String(gVal ?? ''), facebook: String(fVal ?? '') });
      }
    }

    return { query: { name: normalizedName, address: normalizedAddress }, google, facebook, differences };
  }
}


