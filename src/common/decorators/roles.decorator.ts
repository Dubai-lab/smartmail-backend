import { SetMetadata } from '@nestjs/common';

// Store roles as strings to align with RolesGuard comparison
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
