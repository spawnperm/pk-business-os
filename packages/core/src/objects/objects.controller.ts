import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { ObjectsService } from './objects.service';

@Controller('objects')
export class ObjectsController {
  constructor(private readonly service: ObjectsService) {}

  @Post('types')
  createType(@Body() dto: { name: string; attributes: any[] }) {
    return this.service.createType(dto.name, dto.attributes);
  }

  @Get('types')
  listTypes() { return this.service.listTypes(); }

  @Post()
  create(@Body() dto: { type: string; attributes: any }) {
    return this.service.createObject(dto.type, dto.attributes);
  }

  @Get()
  list(@Query('type') type?: string) { return this.service.listObjects(type); }

  @Get(':id')
  get(@Param('id') id: string) { return this.service.getObject(id); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: { attributes: any }) {
    return this.service.updateObject(id, dto.attributes);
  }
}
