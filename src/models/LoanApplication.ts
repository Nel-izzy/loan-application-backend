import mongoose, { Schema, Model } from 'mongoose';
import { ILoanApplication } from '../types';

const loanApplicationSchema = new Schema<ILoanApplication>(
  {
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      ref: 'User',
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Loan amount is required'],
      min: [1000, 'Minimum loan amount is ₦1,000'],
      max: [5000000, 'Maximum loan amount is ₦5,000,000'],
    },
    purpose: {
      type: String,
      required: [true, 'Loan purpose is required'],
      trim: true,
      minlength: [10, 'Purpose must be at least 10 characters'],
      maxlength: [500, 'Purpose cannot exceed 500 characters'],
    },
    duration: {
      type: Number,
      required: [true, 'Loan duration is required'],
      min: [1, 'Minimum duration is 1 month'],
      max: [36, 'Maximum duration is 36 months'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected', 'disbursed'],
        message: '{VALUE} is not a valid status',
      },
      default: 'pending',
      index: true,
    },
    interestRate: {
      type: Number,
      required: true,
      default: 5.5,
      min: 0,
      max: 100,
    },
    monthlyPayment: {
      type: Number,
    },
    applicationDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    reviewDate: {
      type: Date,
    },
    reviewedBy: {
      type: String,
      ref: 'User',
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [1000, 'Remarks cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

// Calculate monthly payment before saving
loanApplicationSchema.pre('save', function (next) {
  if (this.amount && this.duration && this.interestRate) {
    const principal = this.amount;
    const rate = this.interestRate / 100;
    const time = this.duration / 12;
    const totalAmount = principal * (1 + rate * time);
    this.monthlyPayment = Math.round(totalAmount / this.duration);
  }
  next();
});

// Compound indexes for common queries
loanApplicationSchema.index({ userId: 1, status: 1 });
loanApplicationSchema.index({ status: 1, applicationDate: -1 });
loanApplicationSchema.index({ createdAt: -1 });

const LoanApplication: Model<ILoanApplication> = mongoose.model<ILoanApplication>(
  'LoanApplication',
  loanApplicationSchema
);

export default LoanApplication;