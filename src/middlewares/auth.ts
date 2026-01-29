import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { verifyToken } from '../utils/jwt';
import { ResponseHandler } from '../utils/responseHandler';

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      ResponseHandler.unauthorized(res, 'No token provided. Please login to access this resource');
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      ResponseHandler.unauthorized(res, 'Invalid token format');
      return;
    }

    // Verify token
    const decoded = verifyToken(token);
    
    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error: any) {
    ResponseHandler.unauthorized(res, 'Invalid or expired token. Please login again');
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ResponseHandler.unauthorized(res, 'User not authenticated');
      return;
    }

    if (!roles.includes(req.user.role)) {
      ResponseHandler.forbidden(res, 'You do not have permission to perform this action');
      return;
    }

    next();
  };
};