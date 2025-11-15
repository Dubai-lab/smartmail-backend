import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'defaultSecret',
    });
  }

  async validate(payload: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token: missing user ID');
    }

    const user = await this.prisma.user.findUnique({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      where: { id: payload.sub },
      include: { plan: true },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // For temporary tokens (used during registration with paid plan),
    // return user data with temp flag to allow payment processing
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (payload.temp) {
      return { ...user, temp: true };
    }

    return user;
  }
}
