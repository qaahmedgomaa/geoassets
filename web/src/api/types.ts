// Request / response types of the API (technical-spec section 5).
import type { Role } from '../app/session';

export interface UserDto {
  id: number;
  fullName: string;
  username: string;
  role: Role;
}

export interface SessionResponse {
  user: UserDto;
  csrfToken: string;
}

export interface FieldErrorDto {
  field: string;
  code: string;
  params?: Record<string, string | number>;
}
