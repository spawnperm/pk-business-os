import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { ObjectsService } from './objects.service';
import { CreateObjectDto, UpdateObjectDto } from '../common/dto/create-object.dto';
import { Public } from '../auth/public.decorator';

@Controller('objects')
export class ObjectsController {
  constructor(private readonly service: ObjectsService) {}

  @Public()
  @Post('types')
  createType(@Body() dto: { name: string; attributes: unknown[] }) {
    return this.service.createType(dto.name, dto.attributes);
  }

  @Public()
  @Get('types')
  listTypes() { return this.service.listTypes(); }

  @Public()
  @Post()
  create(@Body() dto: CreateObjectDto) {
    return this.service.createObject(dto.typeId, dto.attributes);
  }

  @Public()
  @Get()
  list(@Query('type') type?: string) { return this.service.listObjects(type); }

  @Public()
  @Get(':id')
  get(@Param('id') id: string) { return this.service.getObject(id); }

  @Public()
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateObjectDto) {
    return this.service.updateObject(id, dto.attributes);
  }
}
