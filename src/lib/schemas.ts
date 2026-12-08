import { z } from 'zod';
import { BLOOD_GROUPS, GENDERS, URGENCIES } from '@/config/constants';
import type { BloodGroup, Gender, Urgency } from '@/types/api';

const requiredString = (label: string) => z.string().trim().min(1, `${label} is required`);

const optionalString = z.string().trim().optional();

const bloodGroupValue = z
  .string()
  .refine((value) => BLOOD_GROUPS.includes(value as BloodGroup), 'Choose a blood group');

const optionalBloodGroupValue = z
  .string()
  .refine(
    (value) => value === '' || BLOOD_GROUPS.includes(value as BloodGroup),
    'Choose a valid blood group',
  )
  .optional();

const genderValue = z
  .string()
  .refine((value) => value === '' || GENDERS.includes(value as Gender), 'Choose a valid gender')
  .optional();

const urgencyValue = z
  .string()
  .refine((value) => URGENCIES.includes(value as Urgency), 'Choose an urgency');

const ageValue = z
  .string()
  .regex(/^\d*$/, 'Enter a valid age')
  .refine((value) => !value || (Number(value) >= 1 && Number(value) <= 120), 'Age must be 1–120')
  .optional();

export const loginSchema = z.object({
  username: requiredString('Email or username'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(4, 'Minimum 4 characters'),
  name: optionalString,
  phone: optionalString,
  blood_group: optionalBloodGroupValue,
  location: optionalString,
  username: optionalString,
  age: ageValue,
  gender: genderValue,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
});

export const resetPasswordSchema = z
  .object({
    token: requiredString('Reset token'),
    new_password: z.string().min(4, 'Minimum 4 characters'),
    confirm_password: z.string().min(4, 'Minimum 4 characters'),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export const verifyTokenSchema = z.object({
  token: requiredString('Reset token'),
});

export const requestSchema = z.object({
  title: optionalString,
  patient_name: requiredString('Patient name'),
  blood_group: bloodGroupValue,
  required_bags: z
    .string()
    .min(1, 'Bags is required')
    .regex(/^\d+$/, 'Enter a whole number')
    .refine((value) => Number(value) >= 1 && Number(value) <= 50, 'Between 1 and 50'),
  hospital_name: requiredString('Hospital name'),
  hospital_location: requiredString('Hospital location'),
  required_date: requiredString('Required date'),
  contact_number: z.string().trim().min(6, 'Enter a contact number'),
  urgency: urgencyValue,
  additional_info: optionalString,
});

export const donorProfileSchema = z.object({
  name: optionalString,
  phone: optionalString,
  location: optionalString,
  blood_group: optionalBloodGroupValue,
  age: ageValue,
  gender: genderValue,
  availability: z.boolean(),
});

export const becomeDonorSchema = z.object({
  blood_group: bloodGroupValue,
  location: optionalString,
  phone: optionalString,
  age: ageValue,
  gender: genderValue,
  availability: z.boolean(),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type VerifyTokenValues = z.infer<typeof verifyTokenSchema>;
export type RequestValues = z.infer<typeof requestSchema>;
export type DonorProfileValues = z.infer<typeof donorProfileSchema>;
export type BecomeDonorValues = z.infer<typeof becomeDonorSchema>;
