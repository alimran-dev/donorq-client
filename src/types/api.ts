export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type Urgency = 'normal' | 'emergency';
export type RequestStatus =
  | 'pending'
  | 'donor_found'
  | 'donor_accepted'
  | 'donation_completed'
  | 'request_closed'
  | 'cancelled';
export type NotificationType =
  | 'new_request'
  | 'request_accepted'
  | 'request_completed'
  | 'admin_alert';
export type Role = 'user' | 'admin';
export type Gender = 'Male' | 'Female' | 'Other';

export interface MessageResponse {
  message: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
}

export interface DonorSearchPagination extends Pagination {
  has_next: boolean;
  has_prev: boolean;
}

export interface ValidationErrorItem {
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface ErrorResponseBody {
  detail: string | ValidationErrorItem[];
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
  phone?: string;
  blood_group?: BloodGroup;
  location?: string;
  username?: string;
  age?: number;
  gender?: Gender;
}

export interface RegisterResponse {
  message: string;
  access_token: string;
  token_type: 'bearer';
  user_id: number;
  donor_id: number | null;
  name: string;
  email: string;
  username: string;
  phone: string;
  blood_group: BloodGroup | null;
  location: string;
  role: Role;
  can_donate: boolean;
  can_request: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
  token: string | null;
  expires_in_minutes?: number;
  email?: string;
}

export interface VerifyResetTokenRequest {
  token: string;
}

export interface VerifyResetTokenResponse {
  valid: true;
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  location: string;
  is_active: boolean;
  donor_id: number | null;
  blood_group: BloodGroup | null;
  availability: boolean;
  can_donate: boolean;
  can_request: boolean;
}

export interface DonationHistoryItem {
  id: number;
  donated_date: string;
  blood_group: BloodGroup;
  bags: number;
  hospital_location: string;
  note: string | null;
}

export interface DonorMe {
  id: number;
  name: string;
  blood_group: BloodGroup;
  phone: string;
  location: string;
  age: number | null;
  gender: Gender | null;
  availability: boolean;
  verified: boolean;
  last_donation_date: string | null;
  total_donations: number;
  total_bags_donated: number;
  recent_history: DonationHistoryItem[];
}

export interface UpdateDonorRequest {
  name?: string;
  phone?: string;
  location?: string;
  blood_group?: BloodGroup;
  age?: number;
  gender?: Gender;
  availability?: boolean;
}

export interface BecomeDonorRequest {
  blood_group: BloodGroup;
  location?: string;
  phone?: string;
  age?: number;
  gender?: Gender;
  availability?: boolean;
}

export interface BecomeDonorResponse {
  message: string;
  donor_id: number;
  blood_group: BloodGroup;
  availability: boolean;
}

export interface DonorRegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  blood_group: BloodGroup;
  location?: string;
  age?: number;
  gender?: Gender;
  last_donation_date?: string;
}

export interface DonorRegisterResponse {
  message: string;
  access_token: string;
  token_type: 'bearer';
  user_id: number;
  donor_id: number;
  name: string;
  email: string;
  blood_group: BloodGroup;
  phone: string;
  location: string;
  availability: boolean;
  status_label: string;
}

export interface MatchingRequest {
  id: number;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
}

export interface AcceptRequestResponse {
  message: string;
  request_id: number;
  status: 'donor_accepted';
  donor_info: {
    name: string;
    phone: string;
    blood_group: BloodGroup;
  };
}

export interface DonorPublic {
  id: number;
  name: string;
  email: string;
  blood_group: BloodGroup;
  location: string;
  phone: string;
  availability: boolean;
  status_label: string;
  verified: boolean;
  age: number | null;
  gender: Gender | null;
  last_donation_date: string;
  total_donations: number;
  total_bags_donated: number;
}

export interface DonorSearchParams {
  blood_group?: BloodGroup;
  location?: string;
  name?: string;
  donor_id?: number;
  available_only?: boolean;
  verified_only?: boolean;
  start_date?: string;
  end_date?: string;
  sort_by?:
    | 'availability'
    | 'name'
    | 'location'
    | 'blood_group'
    | 'recent_donation'
    | 'newest'
    | 'id';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface DonorSearchResponse {
  search_query: DonorSearchParams;
  pagination: DonorSearchPagination;
  total_found: number;
  donors: DonorPublic[];
}

export interface DonorDetail extends Partial<DonorPublic> {
  id: number;
  name: string;
  blood_group: BloodGroup;
  last_donation_date: string;
  total_donations: number;
  total_bags_donated: number;
  donation_history: DonationHistoryItem[];
}

export interface AcceptedDonor {
  id: number;
  name: string;
  phone: string;
  blood_group: BloodGroup;
  location?: string;
}

export interface BloodRequest {
  id: number;
  title: string;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
  accepted_donor: AcceptedDonor | null;
}

export interface OpenBloodRequest {
  id: number;
  title: string;
  patient_name: string;
  blood_group: BloodGroup;
  required_bags: number;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  urgency: Urgency;
  additional_info: string | null;
  status: RequestStatus;
  created_at: string;
  requester_id: number;
  accepted_donor_id: number | null;
}

export type AdminRequest = OpenBloodRequest;

export interface CreateBloodRequestRequest {
  patient_name: string;
  blood_group: BloodGroup;
  hospital_name: string;
  hospital_location: string;
  required_date: string;
  contact_number: string;
  title?: string;
  required_bags?: number;
  urgency?: Urgency;
  additional_info?: string;
}

export interface CreateBloodRequestResponse {
  message: string;
  request_id: number;
  title: string;
  status: 'pending';
  urgency: Urgency;
  notified_donors_count: number;
}

export interface UpdateBloodRequestRequest {
  title?: string;
  patient_name?: string;
  required_bags?: number;
  hospital_name?: string;
  hospital_location?: string;
  required_date?: string;
  contact_number?: string;
  urgency?: Urgency;
  additional_info?: string;
}

export interface MyRequestsParams {
  search?: string;
  req_status?: RequestStatus;
  start_date?: string;
  end_date?: string;
  sort_by?: 'newest' | 'patient_name' | 'required_bags' | 'id';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface OpenRequestsParams {
  search?: string;
  blood_group?: BloodGroup;
  location?: string;
  urgency?: Urgency;
  start_date?: string;
  end_date?: string;
  sort_by?: 'urgency' | 'newest' | 'id' | 'blood_group' | 'patient_name';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface RequestsPage<T = BloodRequest> {
  pagination: Pagination;
  requests: T[];
}

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
  request_id: number | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationsResponse {
  unread_count: number;
  notifications: Notification[];
}

export interface AdminUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: Role;
  location: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUsersParams {
  role?: Role;
  name?: string;
  is_active?: boolean;
  sort_by?: 'id' | 'name' | 'role' | 'created_at';
  sort_order?: 'asc' | 'desc';
  page?: number;
  page_size?: number;
}

export interface AdminUsersResponse {
  pagination: Pagination;
  users: AdminUser[];
}

export interface AdminOverview {
  total_users: number;
  total_donors: number;
  active_donors: number;
  blood_requests: number;
  emergency_requests: number;
  completed_requests: number;
  pending_requests: number;
}

export interface AdminDashboardResponse {
  overview: AdminOverview;
  charts: {
    blood_group_distribution: {
      donors: Partial<Record<BloodGroup, number>>;
      requests: Partial<Record<BloodGroup, number>>;
    };
    emergency_vs_normal: {
      emergency: number;
      normal: number;
    };
    requests_by_location: Record<string, number>;
  };
}

export interface VerifyDonorResponse {
  message: string;
  verified: boolean;
}

export interface AdminRequestFilters {
  status?: RequestStatus;
  urgency?: Urgency;
}

export interface AdminSetStatusRequest {
  status: RequestStatus;
}
