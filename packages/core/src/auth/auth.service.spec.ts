import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('test-token'),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: string) => {
      if (key === 'ADMIN_EMAIL') return 'admin@lit.ru';
      if (key === 'ADMIN_PASSWORD') return 'admin';
      return defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should login with valid credentials', async () => {
    const result = await service.login('admin@lit.ru', 'admin');
    expect(result.accessToken).toBe('test-token');
    expect(result.user.name).toBe('Администратор');
    expect(result.user.email).toBe('admin@lit.ru');
  });

  it('should reject invalid email', async () => {
    await expect(service.login('wrong@email.com', 'admin')).rejects.toThrow('Неверный email или пароль');
  });

  it('should reject invalid password', async () => {
    await expect(service.login('admin@lit.ru', 'wrong-password')).rejects.toThrow('Неверный email или пароль');
  });
});
