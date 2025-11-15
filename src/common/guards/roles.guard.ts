import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const req = context.switchToHttp().getRequest();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    const user = req.user as { role?: string | string[] } | undefined;
    if (!user) return false;

    const userRoles = Array.isArray(user.role)
      ? user.role
      : [user.role].filter(Boolean);
    // Compare case-insensitively to support enums or strings
    const userRolesNorm = userRoles.map((r) => String(r).toUpperCase());

    return requiredRoles.some((role) =>
      userRolesNorm.includes(String(role).toUpperCase()),
    );
  }
}
