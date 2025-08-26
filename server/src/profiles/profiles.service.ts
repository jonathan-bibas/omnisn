import { Injectable } from '@nestjs/common';

export interface CompanyProfile {
  id: string;
  name: string;
  description?: string;
  websiteUrl?: string;
  phones?: string[];
  emails?: string[];
  categories?: string[];
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    waze?: string;
  };
  locations?: Array<{
    addressLine1?: string;
    addressLine2?: string;
    postalCode?: string;
    city?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
    hours?: Array<{
      day: string; // Mon..Sun
      open: string; // HH:mm
      close: string; // HH:mm
    }>;
  }>;
}

@Injectable()
export class ProfilesService {
  private profiles: Map<string, CompanyProfile> = new Map();

  upsert(profile: CompanyProfile): CompanyProfile {
    if (!profile.id) {
      throw new Error('Profile id is required');
    }
    const existing = this.profiles.get(profile.id) ?? { id: profile.id, name: '' } as CompanyProfile;
    const merged: CompanyProfile = { ...existing, ...profile };
    this.profiles.set(merged.id, merged);
    return merged;
  }

  getById(id: string): CompanyProfile | undefined {
    return this.profiles.get(id);
  }

  list(): CompanyProfile[] {
    return Array.from(this.profiles.values());
  }
}


