import { Module } from '@nestjs/common';
import { MembersController } from './members.controller';
import { ObjectsModule } from '../objects/objects.module';
import { EventsModule } from '../events/events.module';

@Module({
  imports: [ObjectsModule, EventsModule],
  controllers: [MembersController],
})
export class MembersModule {}
