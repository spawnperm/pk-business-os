import { Test, TestingModule } from '@nestjs/testing';
import { MembersController } from './members.controller';
import { ObjectsService } from '../objects/objects.service';
import { EventsService } from '../events/events.service';
import { CreateMemberDto, UpgradeTierDto } from '../common/dto/create-member.dto';

jest.mock('@prisma/client', () => ({
  PrismaClient: class MockPrismaClient {
    $connect = jest.fn();
    $disconnect = jest.fn();
  },
}));
jest.mock('@prisma/adapter-pg', () => ({ PrismaPg: jest.fn() }));
jest.mock('class-validator', () => ({
  IsString: () => jest.fn(),
  IsOptional: () => jest.fn(),
  IsObject: () => jest.fn(),
  IsEmail: () => jest.fn(),
}), { virtual: true });
jest.mock('class-transformer', () => ({}), { virtual: true });

describe('MembersController', () => {
  let controller: MembersController;
  let objects: jest.Mocked<ObjectsService>;
  let events: jest.Mocked<EventsService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MembersController],
      providers: [
        {
          provide: ObjectsService,
          useValue: {
            createObject: jest.fn(),
            listObjects: jest.fn(),
            getObject: jest.fn(),
            updateObject: jest.fn(),
          },
        },
        {
          provide: EventsService,
          useValue: { record: jest.fn() },
        },
      ],
    }).compile();

    controller = module.get<MembersController>(MembersController);
    objects = module.get(ObjectsService) as jest.Mocked<ObjectsService>;
    events = module.get(EventsService) as jest.Mocked<EventsService>;
  });

  describe('join', () => {
    it('should create a member and record a join event', async () => {
      const dto: CreateMemberDto = { name: 'Alice', email: 'alice@test.com' };
      const member = { id: 'm-1', attributes: { name: 'Alice', email: 'alice@test.com', phone: '', tier: 'friend', status: 'active' } };
      objects.createObject.mockResolvedValue(member as any);

      const result = await controller.join(dto);

      expect(objects.createObject).toHaveBeenCalledWith('member', {
        name: 'Alice',
        email: 'alice@test.com',
        phone: '',
        tier: 'friend',
        status: 'active',
      });
      expect(events.record).toHaveBeenCalledWith('m-1', 'member.joined', 'api:members', 'New member: Alice');
      expect(result).toEqual(member);
    });

    it('should use empty defaults for missing optional fields', async () => {
      const dto: CreateMemberDto = { name: 'Bob' };
      const member = { id: 'm-2', attributes: { name: 'Bob', email: '', phone: '', tier: 'friend', status: 'active' } };
      objects.createObject.mockResolvedValue(member as any);

      const result = await controller.join(dto);

      expect(objects.createObject).toHaveBeenCalledWith('member', {
        name: 'Bob',
        email: '',
        phone: '',
        tier: 'friend',
        status: 'active',
      });
      expect(result).toEqual(member);
    });
  });

  describe('list', () => {
    it('should return all members', async () => {
      const members = [{ id: 'm-1' }, { id: 'm-2' }];
      objects.listObjects.mockResolvedValue(members as any);

      const result = await controller.list();

      expect(objects.listObjects).toHaveBeenCalledWith('member');
      expect(result).toEqual(members);
    });
  });

  describe('upgradeTier', () => {
    it('should upgrade the tier and record the event', async () => {
      const member = { id: 'm-1', attributes: { name: 'Alice', tier: 'friend' } };
      objects.getObject.mockResolvedValue(member as any);
      objects.updateObject.mockResolvedValue({ ...member, attributes: { ...member.attributes, tier: 'premium' } } as any);

      const result = await controller.upgradeTier('m-1', { tier: 'premium' });

      expect(objects.getObject).toHaveBeenCalledWith('m-1');
      expect(objects.updateObject).toHaveBeenCalledWith(
        'm-1',
        { name: 'Alice', tier: 'premium' },
      );
      expect(events.record).toHaveBeenCalledWith(
        'm-1',
        'member.tier_upgraded',
        'api:members',
        'friend → premium',
      );
      expect(result).toEqual(member);
    });
  });
});
