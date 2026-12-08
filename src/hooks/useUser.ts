import { get } from '@/lib/api';
import type { User } from '@/types/api';

export async function fetchUser(): Promise<User> {
  return get<User>('/user');
}
