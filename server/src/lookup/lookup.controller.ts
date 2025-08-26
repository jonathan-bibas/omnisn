import { Controller, Get, Query } from '@nestjs/common';
import { LookupService } from './lookup.service';

@Controller('lookup')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @Get()
  async get(@Query('name') name: string, @Query('address') address?: string) {
    if (!name || !name.trim()) {
      throw new Error('name is required');
    }
    return this.lookupService.lookup(name, address);
  }
}


