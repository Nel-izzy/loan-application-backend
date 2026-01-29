import { Request, Response, NextFunction } from 'express';
import { ResponseHandler } from '../utils/responseHandler';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e: any) => e.message);
    ResponseHandler.error(res, 'Validation Error', 400, messages.join(', '));
    return;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    ResponseHandler.error(res, `${field} already exists`, 409);
    return;
  }

  // Mongoose cast error
  if (err.name === 'CastError') {
    ResponseHandler.error(res, 'Invalid ID format', 400);
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    ResponseHandler.unauthorized(res, 'Invalid token');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    ResponseHandler.unauthorized(res, 'Token expired');
    return;
  }

  // Default error
  ResponseHandler.serverError(
    res,
    err.message || 'Internal Server Error',
    process.env.NODE_ENV === 'development' ? err.stack : undefined
  );
};

export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  ResponseHandler.notFound(res, `Route ${req.originalUrl} not found`);
};