import { get, put } from './http';
import type { VisitRule, VisitRuleUpdateRequest } from '@shared/visit-rule';

export const visitRuleApi = {
  get: () => get<VisitRule>('/visit-rules'),

  getAdmin: () => get<VisitRule>('/admin/visit-rules'),

  update: (data: VisitRuleUpdateRequest) =>
    put<{ success: boolean }>('/admin/visit-rules', data),
};
