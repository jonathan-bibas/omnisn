import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProfilesModule } from './profiles/profiles.module';
import { ProvidersModule } from './providers/providers.module';
import { SyncModule } from './sync/sync.module';
import { LookupModule } from './lookup/lookup.module';

@Module({
  imports: [ProfilesModule, ProvidersModule, SyncModule, LookupModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
