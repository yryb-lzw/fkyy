export type AppointmentStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled';

export interface Appointment {
  id: string;
  appointmentNo: string;
  visitorName: string;
  idCard: string;
  phone: string;
  visiteeId: string;
  visiteeName: string;
  visiteeDepartment: string;
  purpose: string;
  expectedVisitTime: string;
  companionCount: number;
  status: AppointmentStatus;
  rejectReason?: string;
  actualArrivalTime?: string;
  actualLeaveTime?: string;
  createdAt: string;
}

export interface AppointmentCreateRequest {
  visitorName: string;
  idCard: string;
  phone: string;
  visiteeId: string;
  purpose: string;
  expectedVisitTime: string;
  companionCount: number;
}

export interface AppointmentCreateResponse {
  id: string;
  appointmentNo: string;
  status: AppointmentStatus;
}

export interface AppointmentQueryResult {
  id: string;
  appointmentNo: string;
  status: AppointmentStatus;
  visitorName: string;
  visiteeName: string;
  visiteeDepartment: string;
  purpose: string;
  expectedVisitTime: string;
  companionCount: number;
}

export interface AppointmentListResponse {
  items: Appointment[];
  total: number;
}

export interface AppointmentApproveRequest {
  approved: boolean;
  rejectReason?: string;
}

export interface AppointmentApproveResponse {
  success: boolean;
  status: AppointmentStatus;
}

export interface VisitRecordListResponse {
  items: Appointment[];
  total: number;
}

export interface CheckInResponse {
  success: boolean;
  actualArrivalTime: string;
}

export interface CheckOutResponse {
  success: boolean;
  actualLeaveTime: string;
}
