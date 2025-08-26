import { Injectable } from '@nestjs/common';
import { ProfilesService } from '../profiles/profiles.service';
import { ProvidersService } from '../providers/providers.service';

export interface SyncJob {
  id: string;
  profileId: string;
  provider: string;
  status: 'queued' | 'success' | 'error';
  createdAt: string;
  finishedAt?: string;
  error?: string;
}

@Injectable()
export class SyncService {
  constructor(
    private readonly profiles: ProfilesService,
    private readonly providers: ProvidersService,
  ) {}

  private jobs: SyncJob[] = [];

  async pushProfile(profileId: string, targetProviders: string[]): Promise<{ provider: string; status: string; jobId: string }[]> {
    const profile = this.profiles.getById(profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    // Stub: create a job per provider and immediately mark success
    const results = targetProviders.map((provider) => {
      const job: SyncJob = {
        id: `${Date.now()}-${provider}-${Math.random().toString(36).slice(2, 8)}`,
        profileId,
        provider,
        status: 'queued',
        createdAt: new Date().toISOString(),
      };
      this.jobs.unshift(job);
      // simulate immediate completion in stub
      job.status = 'success';
      job.finishedAt = new Date().toISOString();
      return { provider, status: job.status, jobId: job.id };
    });
    return results;
  }

  listJobs(): SyncJob[] {
    return this.jobs.slice(0, 100);
  }
}


