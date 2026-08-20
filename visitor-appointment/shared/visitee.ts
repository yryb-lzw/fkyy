export interface Visitee {
  id: string;
  name: string;
  department: string;
  phone: string;
  status: 'active' | 'inactive';
}

export interface VisiteeOption {
  id: string;
  name: string;
  department: string;
}

export interface VisiteeListResponse {
  items: Visitee[];
  total: number;
}

export interface VisiteeCreateRequest {
  name: string;
  department: string;
  phone: string;
}

export interface VisiteeUpdateRequest {
  name?: string;
  department?: string;
  phone?: string;
  status?: 'active' | 'inactive';
}

export interface VisiteeOptionListResponse {
  items: VisiteeOption[];
}
