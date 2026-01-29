import { Response } from 'express';
import LoanApplication from '../models/LoanApplication';
import { ResponseHandler } from '../utils/responseHandler';
import { AuthRequest } from '../types';

export class LoanController {
  // Create new loan application
  static async createLoan(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { amount, purpose, duration, interestRate } = req.body;
      const userId = req.user?.id;

      const loanApplication = await LoanApplication.create({
        userId,
        amount,
        purpose,
        duration,
        interestRate: interestRate || 5.5,
        status: 'pending',
        applicationDate: new Date(),
      });

      ResponseHandler.created(res, 'Loan application created successfully', loanApplication);
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error creating loan application', error.message);
    }
  }

  // Get all loan applications (with filtering)
  static async getAllLoans(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status, page = '1', limit = '10' } = req.query;
      
      // Build query
      const query: any = {};
      
      // Regular users can only see their own loans
      if (req.user?.role !== 'admin') {
        query.userId = req.user?.id;
      }

      // Filter by status if provided
      if (status) {
        query.status = status;
      }

      // Pagination
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const skip = (pageNum - 1) * limitNum;

      const [loans, total] = await Promise.all([
        LoanApplication.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        LoanApplication.countDocuments(query),
      ]);

      ResponseHandler.success(res, 'Loan applications retrieved successfully', {
        loans,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalItems: total,
          itemsPerPage: limitNum,
        },
      });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error retrieving loan applications', error.message);
    }
  }

  // Get single loan application by ID
  static async getLoanById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const loan = await LoanApplication.findById(id);

      if (!loan) {
        ResponseHandler.notFound(res, 'Loan application not found');
        return;
      }

      // Check authorization - users can only view their own loans
      if (req.user?.role !== 'admin' && loan.userId !== req.user?.id) {
        ResponseHandler.forbidden(res, 'You can only view your own loan applications');
        return;
      }

      ResponseHandler.success(res, 'Loan application retrieved successfully', loan);
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error retrieving loan application', error.message);
    }
  }

  // Update loan application
  static async updateLoan(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { amount, purpose, duration, interestRate } = req.body;

      const loan = await LoanApplication.findById(id);

      if (!loan) {
        ResponseHandler.notFound(res, 'Loan application not found');
        return;
      }

      // Check authorization
      if (req.user?.role !== 'admin' && loan.userId !== req.user?.id) {
        ResponseHandler.forbidden(res, 'You can only update your own loan applications');
        return;
      }

      // Users can only update pending loans
      if (loan.status !== 'pending' && req.user?.role !== 'admin') {
        ResponseHandler.error(res, 'Only pending loan applications can be updated', 400);
        return;
      }

      // Update fields
      if (amount !== undefined) loan.amount = amount;
      if (purpose !== undefined) loan.purpose = purpose;
      if (duration !== undefined) loan.duration = duration;
      if (interestRate !== undefined) loan.interestRate = interestRate;

      await loan.save();

      ResponseHandler.success(res, 'Loan application updated successfully', loan);
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error updating loan application', error.message);
    }
  }

  // Delete loan application
  static async deleteLoan(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const loan = await LoanApplication.findById(id);

      if (!loan) {
        ResponseHandler.notFound(res, 'Loan application not found');
        return;
      }

      // Check authorization
      if (req.user?.role !== 'admin' && loan.userId !== req.user?.id) {
        ResponseHandler.forbidden(res, 'You can only delete your own loan applications');
        return;
      }

      // Users can only delete pending loans
      if (loan.status !== 'pending' && req.user?.role !== 'admin') {
        ResponseHandler.error(res, 'Only pending loan applications can be deleted', 400);
        return;
      }

      await LoanApplication.findByIdAndDelete(id);

      ResponseHandler.success(res, 'Loan application deleted successfully', { id });
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error deleting loan application', error.message);
    }
  }

  // Review loan application (Admin only)
  static async reviewLoan(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status, remarks } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        ResponseHandler.error(res, 'Status must be either approved or rejected', 400);
        return;
      }

      const loan = await LoanApplication.findById(id);

      if (!loan) {
        ResponseHandler.notFound(res, 'Loan application not found');
        return;
      }

      if (loan.status !== 'pending') {
        ResponseHandler.error(res, 'Only pending loans can be reviewed', 400);
        return;
      }

      loan.status = status;
      loan.reviewDate = new Date();
      loan.reviewedBy = req.user?.id;
      loan.remarks = remarks;

      await loan.save();

      ResponseHandler.success(res, `Loan application ${status} successfully`, loan);
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error reviewing loan application', error.message);
    }
  }

  // Get user's loan statistics
  static async getUserStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.id;

      const stats = await LoanApplication.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
          },
        },
      ]);

      const formattedStats = {
        pending: 0,
        approved: 0,
        rejected: 0,
        disbursed: 0,
        totalApplications: 0,
        totalAmountRequested: 0,
      };

      stats.forEach((stat) => {
        formattedStats[stat._id as keyof typeof formattedStats] = stat.count;
        formattedStats.totalApplications += stat.count;
        formattedStats.totalAmountRequested += stat.totalAmount;
      });

      ResponseHandler.success(res, 'User statistics retrieved successfully', formattedStats);
    } catch (error: any) {
      ResponseHandler.serverError(res, 'Error retrieving user statistics', error.message);
    }
  }
}