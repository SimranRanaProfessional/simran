export type AuthViewMode = 'signin' | 'signup' | 'forgot';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  authMode: string;
}
