import { Router } from 'express';
import { body, query } from 'express-validator';
import { LoanController } from '../controllers/loanController';
import { authenticate, authorize } from '../middlewares/auth';
import { validate } from '../middlewares/validation';

const router = Router();

// Validation rules
const createLoanValidation = [
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => value >= 1000 && value <= 5000000)
    .withMessage('Loan amount must be between ₦1,000 and ₦5,000,000'),
  body('purpose')
    .trim()
    .notEmpty()
    .withMessage('Loan purpose is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Purpose must be between 10 and 500 characters'),
  body('duration')
    .isInt({ min: 1, max: 36 })
    .withMessage('Duration must be between 1 and 36 months'),
  body('interestRate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Interest rate must be between 0 and 100'),
];

const updateLoanValidation = [
  body('amount')
    .optional()
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => value >= 1000 && value <= 5000000)
    .withMessage('Loan amount must be between ₦1,000 and ₦5,000,000'),
  body('purpose')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Purpose must be between 10 and 500 characters'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 36 })
    .withMessage('Duration must be between 1 and 36 months'),
  body('interestRate')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Interest rate must be between 0 and 100'),
];

const reviewLoanValidation = [
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be either approved or rejected'),
  body('remarks')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Remarks cannot exceed 1000 characters'),
];

const queryValidation = [
  query('status')
    .optional()
    .isIn(['pending', 'approved', 'rejected', 'disbursed'])
    .withMessage('Invalid status value'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
];

// All routes require authentication
router.use(authenticate);

// Routes
router.post('/', validate(createLoanValidation), LoanController.createLoan);
router.get('/', validate(queryValidation), LoanController.getAllLoans);
router.get('/stats', LoanController.getUserStats);
router.get('/:id', LoanController.getLoanById);
router.put('/:id', validate(updateLoanValidation), LoanController.updateLoan);
router.delete('/:id', LoanController.deleteLoan);

// Admin only routes
router.patch('/:id/review', authorize('admin'), validate(reviewLoanValidation), LoanController.reviewLoan);

export default router;