import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { Role } from '../../users/role.enum';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.replace(/^Bearer /, '');
    const secret = process.env.JWT_SECRET;
    if (!token || !secret) throw new UnauthorizedException();
    const [header, payload, signature] = token.split('.');
    if (!header || !payload || !signature) throw new UnauthorizedException();
    const expected = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
    const first = Buffer.from(signature);
    const second = Buffer.from(expected);
    if (first.length !== second.length || !timingSafeEqual(first, second)) throw new UnauthorizedException();
    try {
      const tokenHeader = JSON.parse(Buffer.from(header, 'base64url').toString());
      const user = JSON.parse(Buffer.from(payload, 'base64url').toString());
      if (tokenHeader.alg !== 'HS256' || !user.sub || !Object.values(Role).includes(user.role) || !Number.isInteger(user.exp) || user.exp < Math.floor(Date.now() / 1000)) throw new Error();
      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
