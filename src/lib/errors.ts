import axios from 'axios';
import type { ErrorResponseBody, ValidationErrorItem } from '@/types/api';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;
  readonly raw: unknown;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
    raw: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.raw = raw;
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isValidation(): boolean {
    return this.status === 422;
  }
}

function isValidationItem(value: unknown): value is ValidationErrorItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'loc' in value &&
    'msg' in value &&
    Array.isArray((value as ValidationErrorItem).loc) &&
    typeof (value as ValidationErrorItem).msg === 'string'
  );
}

function fieldFromLocation(location: (string | number)[]): string | undefined {
  for (let i = location.length - 1; i >= 0; i -= 1) {
    const segment = location[i];
    if (typeof segment === 'string' && !['body', 'query', 'path', 'header'].includes(segment)) {
      return segment;
    }
  }
  return undefined;
}

function defaultMessage(status: number): string {
  if (status === 0) return "Can't reach the server. It may be waking up.";
  if (status === 401) return 'Authentication failed. Check your credentials and try again.';
  if (status === 403) return "You don't have permission for that.";
  if (status === 404) return 'That resource was not found.';
  if (status === 503) return 'The server is waking up. Try again in a moment.';
  if (status >= 500) return 'The server ran into a problem. Try again.';
  return 'Something went wrong.';
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError<ErrorResponseBody>(error)) {
    const status = error.response?.status ?? 0;
    const body = error.response?.data;
    const fieldErrors: Record<string, string> = {};
    let message = '';

    if (body && typeof body === 'object' && 'detail' in body) {
      if (typeof body.detail === 'string') {
        message = body.detail;
      } else if (Array.isArray(body.detail)) {
        const messages: string[] = [];
        for (const item of body.detail) {
          if (!isValidationItem(item)) continue;
          const field = fieldFromLocation(item.loc);
          if (field && !fieldErrors[field]) fieldErrors[field] = item.msg;
          if (!messages.includes(item.msg)) messages.push(item.msg);
        }
        message = messages.slice(0, 3).join(' • ') || 'Please check the highlighted fields.';
      }
    }

    if (!message) message = defaultMessage(status);

    return new ApiError(status, message, fieldErrors, error);
  }

  if (error instanceof Error) {
    return new ApiError(0, error.message || defaultMessage(0), {}, error);
  }

  return new ApiError(0, defaultMessage(0), {}, error);
}
