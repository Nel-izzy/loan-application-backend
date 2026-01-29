import { Request } from 'express';

export interface IUser {
  _id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface ILoanApplication {
  _id: string;
  userId: string;
  amount: number;
  purpose: string;
  duration: number; // in months
  status: 'pending' | 'approved' | 'rejected' | 'disbursed';
  interestRate: number;
  monthlyPayment?: number;
  applicationDate: Date;
  reviewDate?: Date;
  reviewedBy?: string;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export interface JWTPayload {
  id: string;
  email: string;
  role: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}