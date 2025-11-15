import { SetMetadata } from '@nestjs/common';
import { PlanLimitType } from '../guards/plan.guard';

export const PlanLimit = (limitType: PlanLimitType) =>
  SetMetadata('planLimit', limitType);
