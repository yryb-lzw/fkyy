import { get, put } from './http';
import type {
  AppointmentListResponse,
  AppointmentApproveRequest,
  AppointmentApproveResponse,
  CheckInResponse,
  CheckOutResponse,
  Appointment,
} from '@shared/appointment';

export const adminAppointmentApi = {
  getList: (params: {
    page: number;
    pageSize: number;
    status?: string;
    visitorName?: string;
    visiteeName?: string;
    startDate?: string;
    endDate?: string;
  }) => get<AppointmentListResponse>('/admin/appointments', { params }),

  getDetail: (id: string) => get<Appointment>(`/admin/appointments/${id}`),

  approve: (id: string, data: AppointmentApproveRequest) =>
    put<AppointmentApproveResponse>(`/admin/appointments/${id}/approve`, data),

  checkIn: (id: string) => put<CheckInResponse>(`/admin/appointments/${id}/check-in`),

  checkOut: (id: string) => put<CheckOutResponse>(`/admin/appointments/${id}/check-out`),
};
