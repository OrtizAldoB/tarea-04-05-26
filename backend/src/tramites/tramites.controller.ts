import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards, Req } from '@nestjs/common';
import { TramitesService } from './tramites.service';
import { CreateTramiteDto } from './dto/create-tramite.dto';
import { UpdateTramiteDto } from './dto/update-tramite.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Request } from 'express';

@Controller('tramites')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TramitesController {
  constructor(private readonly tramitesService: TramitesService) {}

  @Get()
  @Roles('admin', 'manager', 'operator')
  findAll() {
    return this.tramitesService.findAll();
  }

  @Get(':id')
  @Roles('admin', 'manager', 'operator')
  findOne(@Param('id') id: string) {
    return this.tramitesService.findOne(id);
  }

  @Post()
  @Roles('admin', 'manager', 'operator')
  create(@Body() dto: CreateTramiteDto, @Req() req: Request) {
    const body = { ...dto, createdById: (req.user as any)?.id };
    return this.tramitesService.create(body);
  }

  @Put(':id')
  @Roles('admin', 'manager')
  update(@Param('id') id: string, @Body() dto: UpdateTramiteDto) {
    return this.tramitesService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.tramitesService.remove(id);
  }
}
