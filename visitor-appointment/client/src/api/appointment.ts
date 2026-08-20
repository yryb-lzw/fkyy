import { get, post } from './http';
import type {
  AppointmentCreateRequest,
  AppointmentCreateResponse,
  AppointmentQueryResult,
} from '@shared/appointment';

export const appointmentApi = {
  create: (data: AppointmentCreateRequest) =>
    post<AppointmentCreateResponse>('/appointments', data),

  query: (appointmentNo: string, phone: string) =>
    get<AppointmentQueryResult>('/appointments/query', {
      params: { appointmentNo, phone },
    }),

  getCredential: (id: string) =>
    get<AppointmentQueryResult & {
      actualArrivalTime?: string;
      actualLeaveTime?: string;
      rejectReason?: string;
    }>(`/appointments/${id}/credential`),
};
