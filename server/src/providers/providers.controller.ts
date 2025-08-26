import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ProviderConnection, ProvidersService } from './providers.service';

@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get('connections')
  list(): ProviderConnection[] {
    return this.providersService.list();
  }

  @Get('connections/:id')
  get(@Param('id') id: string): ProviderConnection | undefined {
    return this.providersService.getById(id);
  }

  @Post('connections')
  upsert(@Body() conn: ProviderConnection): ProviderConnection {
    return this.providersService.upsert(conn);
  }

  @Delete('connections/:id')
  remove(@Param('id') id: string) {
    return { success: this.providersService.delete(id) };
  }
}


