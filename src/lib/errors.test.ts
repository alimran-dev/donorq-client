import { describe, expect, it } from 'vitest';
import { ApiError, toApiError } from '@/lib/errors';

function axiosError(status: number | undefined, data?: unknown) {
  return {
    isAxiosError: true,
    message: 'Request failed',
    config: { url: '/blood-request' },
    response: status ? { status, data } : undefined,
  };
}

describe('toApiError', () => {
  it('maps a string detail to the message', () => {
    const error = toApiError(axiosError(404, { detail: 'Blood request not found' }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
    expect(error.message).toBe('Blood request not found');
  });

  it('flattens 422 validation arrays into field errors', () => {
    const error = toApiError(
      axiosError(422, {
        detail: [
          { loc: ['body', 'email'], msg: 'Field required', type: 'missing' },
          { loc: ['body', 'password'], msg: 'Too short', type: 'value_error' },
        ],
      }),
    );
    expect(error.status).toBe(422);
    expect(error.isValidation).toBe(true);
    expect(error.fieldErrors).toEqual({
      email: 'Field required',
      password: 'Too short',
    });
  });

  it('normalizes network failures to status 0', () => {
    const error = toApiError(axiosError(undefined));
    expect(error.status).toBe(0);
    expect(error.isNetworkError).toBe(true);
    expect(error.message).toContain('waking up');
  });

  it('falls back to a status message when detail is missing', () => {
    const error = toApiError(axiosError(403, {}));
    expect(error.status).toBe(403);
    expect(error.isForbidden).toBe(true);
    expect(error.message).toContain('permission');
  });
});
