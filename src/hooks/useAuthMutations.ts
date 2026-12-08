import { useMutation } from '@tanstack/react-query';
import { post, postForm } from '@/lib/api';
import type {
  ForgotPasswordResponse,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  VerifyResetTokenRequest,
  VerifyResetTokenResponse,
} from '@/types/api';
import type {
  ForgotPasswordValues,
  LoginValues,
  RegisterValues,
  ResetPasswordValues,
} from '@/lib/schemas';
import type { Gender } from '@/types/api';

export function useLogin() {
  return useMutation({
    mutationFn: (values: LoginValues) => {
      const form = new URLSearchParams({
        username: values.username,
        password: values.password,
      });
      return postForm<LoginResponse>('/auth/login', form);
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (values: RegisterValues) => {
      const body: RegisterRequest = {
        email: values.email,
        password: values.password,
        ...(values.name ? { name: values.name } : {}),
        ...(values.phone ? { phone: values.phone } : {}),
        ...(values.blood_group ? { blood_group: values.blood_group as RegisterRequest['blood_group'] } : {}),
        ...(values.location ? { location: values.location } : {}),
        ...(values.username ? { username: values.username } : {}),
        ...(values.age ? { age: Number(values.age) } : {}),
        ...(values.gender ? { gender: values.gender as Gender } : {}),
      };
      return post<RegisterResponse>('/auth/register', body);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (values: ForgotPasswordValues) =>
      post<ForgotPasswordResponse>('/auth/forgot-password', values),
  });
}

export function useVerifyResetToken() {
  return useMutation({
    mutationFn: (body: VerifyResetTokenRequest) =>
      post<VerifyResetTokenResponse>('/auth/verify-reset-token', body),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (values: ResetPasswordValues) => {
      const body: ResetPasswordRequest = {
        token: values.token,
        new_password: values.new_password,
      };
      return post<{ message: string }>('/auth/reset-password', body);
    },
  });
}
