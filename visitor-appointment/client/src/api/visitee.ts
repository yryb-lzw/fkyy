import { get, post, put, del } from './http';
import type {
  VisiteeListResponse,
  VisiteeOptionListResponse,
  VisiteeCreateRequest,
  VisiteeUpdateRequest,
  Visitee,
} from '@shared/visitee';

export const visiteeApi = {
  getOptions: () => get<VisiteeOptionListResponse>('/visitees/options'),

  getList: (page: number, pageSize: number, keyword?: string) =>
    get<VisiteeListResponse>('/admin/visitees', {
      params: { page, pageSize, keyword },
    }),

  getById: (id: string) => get<Visitee>(`/admin/visitees/${id}`),

  create: (data: VisiteeCreateRequest) => post<Visitee>('/admin/visitees', data),

  update: (id: string, data: VisiteeUpdateRequest) =>
    put<{ success: boolean }>(`/admin/visitees/${id}`, data),

  delete: (id: string) => del<{ success: boolean }>(`/admin/visitees/${id}`),
};
