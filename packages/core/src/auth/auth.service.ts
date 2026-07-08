import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  private readonly adminEmail: string;
  private readonly adminPasswordHash: string;

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {
    this.adminEmail = this.config.get<string>('ADMIN_EMAIL', 'admin@lit.ru');
    const plainPassword = this.config.get<string>('ADMIN_PASSWORD', 'admin');
    // In production, store the hash in env, not the plain password
    this.adminPasswordHash = bcrypt.hashSync(plainPassword, 10);
  }

  async validateUser(email: string, password: string): Promise<{ id: string; name: string; email: string } | null> {
    if (email !== this.adminEmail) return null;
    const valid = await bcrypt.compare(password, this.adminPasswordHash);
    if (!valid) return null;
    return { id: 'admin-001', name: 'Администратор', email: this.adminEmail };
  }

  async login(email: string, password: string): Promise<{ accessToken: string; user: { name: string; email: string } }> {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Неверный email или пароль');

    const payload = { sub: user.id, email: user.email };
    return {
      accessToken: this.jwtService.sign(payload),
      user: { name: user.name, email: user.email },
    };
  }
}
