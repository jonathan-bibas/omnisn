export interface CompanyProfile {
  id: string;
  name: string;
  description?: string;
  websiteUrl?: string;
  phones?: string[];
  emails?: string[];
}

export interface ProviderConnection {
  id: string;
  provider: 'google' | 'facebook' | 'instagram' | 'linkedin' | 'waze';
  accountId?: string;
}

export type SyncResponse = { provider: string; status: string }[];
export interface SyncJob {
  id: string;
  profileId: string;
  provider: string;
  status: 'queued' | 'success' | 'error';
  createdAt: string;
  finishedAt?: string;
  error?: string;
}

const BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000';

export async function fetchProfiles(): Promise<CompanyProfile[]> {
  const res = await fetch(`${BASE_URL}/profiles`);
  return res.json();
}

export async function upsertProfile(profile: CompanyProfile): Promise<CompanyProfile> {
  const res = await fetch(`${BASE_URL}/profiles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
  return res.json();
}

export async function fetchConnections(): Promise<ProviderConnection[]> {
  const res = await fetch(`${BASE_URL}/providers/connections`);
  return res.json();
}

export async function upsertConnection(conn: ProviderConnection): Promise<ProviderConnection> {
  const res = await fetch(`${BASE_URL}/providers/connections`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(conn),
  });
  return res.json();
}

export async function deleteConnection(id: string): Promise<{ success: boolean }> {
  const res = await fetch(`${BASE_URL}/providers/connections/${id}`, {
    method: 'DELETE',
  });
  return res.json();
}

export async function triggerSync(profileId: string, providers: string[]): Promise<SyncResponse> {
  const res = await fetch(`${BASE_URL}/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId, providers }),
  });
  return res.json();
}

export async function fetchSyncJobs(): Promise<SyncJob[]> {
  const res = await fetch(`${BASE_URL}/sync/jobs`);
  return res.json();
}


export interface LookupResult {
  query: { name: string; address?: string };
  google: { exists: boolean; name?: string; address?: string; url?: string; phone?: string };
  facebook: { exists: boolean; name?: string; address?: string; url?: string; phone?: string };
  differences: Array<{ field: string; google?: string; facebook?: string }>;
}

export async function lookupPublic(name: string, address?: string): Promise<LookupResult> {
  const url = new URL(`${BASE_URL}/lookup`);
  url.searchParams.set('name', name);
  if (address) url.searchParams.set('address', address);
  const res = await fetch(url.toString());
  return res.json();
}


