import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { createHmac } from 'crypto';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
    constructor(private users: UsersService) {}

    async register(dto: RegisterDto) {
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.users.create({
            name: dto.name,
            email: dto.email,
            passwordHash,
            role: dto.role,
        });
        return { id: user.id, name: user.name, email: user.email, role: user.role};
    }

    async login(email: string, password: string) {
        const user = await this.users.findByEmail(email);
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            throw new UnauthorizedException('Email ou mot de passe incorrect');
        }
        const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
        const payload = Buffer.from(JSON.stringify({ sub: user.id, role: user.role, exp: Math.floor(Date.now() / 1000) + 86400 })).toString('base64url');
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('JWT_SECRET doit être configuré');
        const content = `${header}.${payload}`;
        const signature = createHmac('sha256', secret).update(content).digest('base64url');
        return { accessToken: `${content}.${signature}`, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
    }
}
