import { Body, Controller, Get, Post } from '@nestjs/common';
import { SyncService } from './sync.service';

interface SyncRequestBody {
  profileId: string;
  providers: string[]; // ['google', 'facebook']
}

@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post()
  async sync(@Body() body: SyncRequestBody) {
    return this.syncService.pushProfile(body.profileId, body.providers);
  }

  @Get('jobs')
  listJobs() {
    return this.syncService.listJobs();
  }
}


