import type { BloodGroup, Gender, RequestStatus, Role, Urgency } from '@/types/api';

export const TOKEN_KEY = 'donorq.token';

export const BLOOD_GROUPS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const satisfies readonly BloodGroup[];

export const BLOOD_GROUP_LABELS: Record<BloodGroup, string> = {
  'A+': 'A positive',
  'A-': 'A negative',
  'B+': 'B positive',
  'B-': 'B negative',
  'AB+': 'AB positive',
  'AB-': 'AB negative',
  'O+': 'O positive',
  'O-': 'O negative',
};

export const GENDERS = ['Male', 'Female', 'Other'] as const satisfies readonly Gender[];

export const URGENCIES = ['normal', 'emergency'] as const satisfies readonly Urgency[];

export const URGENCY_LABELS: Record<Urgency, string> = {
  normal: 'Normal',
  emergency: 'Emergency',
};

export const REQUEST_STATUSES = [
  'pending',
  'donor_found',
  'donor_accepted',
  'donation_completed',
  'request_closed',
  'cancelled',
] as const satisfies readonly RequestStatus[];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending',
  donor_found: 'Donor found',
  donor_accepted: 'Donor accepted',
  donation_completed: 'Completed',
  request_closed: 'Closed',
  cancelled: 'Cancelled',
};

export const ROLES = ['user', 'admin'] as const satisfies readonly Role[];

export const ROLE_LABELS: Record<Role, string> = {
  user: 'User',
  admin: 'Admin',
};

export const DONOR_SORTS = [
  'availability',
  'name',
  'location',
  'blood_group',
  'recent_donation',
  'newest',
  'id',
] as const;

export const DONOR_SORT_LABELS: Record<(typeof DONOR_SORTS)[number], string> = {
  availability: 'Availability',
  name: 'Name',
  location: 'Location',
  blood_group: 'Blood group',
  recent_donation: 'Recent donation',
  newest: 'Newest',
  id: 'ID',
};

export const MY_REQUEST_SORTS = ['newest', 'patient_name', 'required_bags', 'id'] as const;

export const MY_REQUEST_SORT_LABELS: Record<(typeof MY_REQUEST_SORTS)[number], string> = {
  newest: 'Newest',
  patient_name: 'Patient name',
  required_bags: 'Bags needed',
  id: 'ID',
};

export const OPEN_REQUEST_SORTS = [
  'urgency',
  'newest',
  'id',
  'blood_group',
  'patient_name',
] as const;

export const OPEN_REQUEST_SORT_LABELS: Record<(typeof OPEN_REQUEST_SORTS)[number], string> = {
  urgency: 'Urgency',
  newest: 'Newest',
  id: 'ID',
  blood_group: 'Blood group',
  patient_name: 'Patient name',
};

export const ADMIN_USER_SORTS = ['id', 'name', 'role', 'created_at'] as const;

export const ADMIN_USER_SORT_LABELS: Record<(typeof ADMIN_USER_SORTS)[number], string> = {
  id: 'ID',
  name: 'Name',
  role: 'Role',
  created_at: 'Created',
};

export const DONOR_PAGE_SIZES = [10, 25, 50, 100] as const;
export const REQUEST_PAGE_SIZES = [10, 25, 50] as const;
export const ADMIN_USER_PAGE_SIZES = [20, 50, 100] as const;
export const ADMIN_REQUEST_PAGE_SIZE = 20;

export const SORT_ORDERS = ['asc', 'desc'] as const;
export const SORT_ORDER_LABELS: Record<(typeof SORT_ORDERS)[number], string> = {
  asc: 'Ascending',
  desc: 'Descending',
};
