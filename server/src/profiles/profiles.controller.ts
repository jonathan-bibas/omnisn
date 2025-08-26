import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ProfilesService, CompanyProfile } from './profiles.service';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get()
  list(): CompanyProfile[] {
    return this.profilesService.list();
  }

  @Get(':id')
  get(@Param('id') id: string): CompanyProfile | undefined {
    return this.profilesService.getById(id);
  }

  @Post()
  upsert(@Body() profile: CompanyProfile): CompanyProfile {
    return this.profilesService.upsert(profile);
  }
}


