import { Injectable } from '@nestjs/common';

export type Provider = 'google' | 'facebook' | 'instagram' | 'linkedin' | 'waze';

export interface ProviderConnection {
  id: string;
  provider: Provider;
  accountId?: string; // pageId, organizationId, etc.
  accessToken?: string;
  refreshToken?: string;
  scopes?: string[];
  expiresAt?: string; // ISO date
}

@Injectable()
export class ProvidersService {
  private connections: Map<string, ProviderConnection> = new Map();

  list(): ProviderConnection[] {
    return Array.from(this.connections.values());
  }

  getById(id: string): ProviderConnection | undefined {
    return this.connections.get(id);
  }

  upsert(conn: ProviderConnection): ProviderConnection {
    if (!conn.id) {
      throw new Error('Connection id is required');
    }
    const merged: ProviderConnection = { ...(this.connections.get(conn.id) ?? { id: conn.id, provider: conn.provider }), ...conn } as ProviderConnection;
    this.connections.set(merged.id, merged);
    return merged;
  }

  delete(id: string): boolean {
    return this.connections.delete(id);
  }
}


