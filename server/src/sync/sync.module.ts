import { Module } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { ProfilesModule } from '../profiles/profiles.module';
import { ProvidersModule } from '../providers/providers.module';

@Module({
  imports: [ProfilesModule, ProvidersModule],
  providers: [SyncService],
  controllers: [SyncController],
})
export class SyncModule {}


