import { Request, Response } from 'express';
import User from '../models/User';
import { generateToken } from '../utils/jwt';
import { ResponseHandler } from '../utils/responseHandler';
import { AuthRequest } from '../types';

export class AuthController {
  // Register new user
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, firstName, lastName } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        ResponseHandler.error(res, 'User with this email already exists', 409);
        return;
      }

      // Create new user
      const user = await User.create({
        email,
        password,
        firstName,
        lastName,
      });

      // Generate token
      const token = generateToken({
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      ResponseHandler.created(res, 'User registered successfully', {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        token,
      });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error registering user', error.message);
    }
  }

  // Login user
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find user and include password
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        ResponseHandler.unauthorized(res, 'Invalid email or password');
        return;
      }

      // Check if user is active
      if (!user.isActive) {
        ResponseHandler.forbidden(res, 'Your account has been deactivated. Please contact support');
        return;
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        ResponseHandler.unauthorized(res, 'Invalid email or password');
        return;
      }

      // Generate token
      const token = generateToken({
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      ResponseHandler.success(res, 'Login successful', {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        token,
      });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error logging in', error.message);
    }
  }

  // Get current user profile
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await User.findById(req.user?.id);
      
      if (!user) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }

      ResponseHandler.success(res, 'Profile retrieved successfully', {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error retrieving profile', error.message);
    }
  }

  // Update user profile
  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { firstName, lastName } = req.body;
      
      const user = await User.findByIdAndUpdate(
        req.user?.id,
        { firstName, lastName },
        { new: true, runValidators: true }
      );

      if (!user) {
        ResponseHandler.notFound(res, 'User not found');
        return;
      }

      ResponseHandler.success(res, 'Profile updated successfully', {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error updating profile', error.message);
    }
  }
}