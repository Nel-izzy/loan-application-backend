import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User';
import LoanApplication from '../src/models/LoanApplication';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/loan_application_backend';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await LoanApplication.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create test users
    const users = await User.create([
      {
        email: 'admin@example.com',
        password: 'admin123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      },
      {
        email: 'john.doe@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      },
      {
        email: 'jane.smith@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user',
      },
      {
        email: 'mike.wilson@example.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Wilson',
        role: 'user',
      },
    ]);

    console.log(`👥 Created ${users.length} test users`);

    // Create test loan applications
    const loanApplications = [
      {
        userId: users[1]._id.toString(),
        amount: 150000,
        purpose: 'Starting a small fashion accessories business in my local market',
        duration: 12,
        status: 'pending',
        interestRate: 5.5,
      },
      {
        userId: users[1]._id.toString(),
        amount: 75000,
        purpose: 'Purchasing inventory for my online store selling phone accessories',
        duration: 6,
        status: 'approved',
        interestRate: 5.0,
        reviewedBy: users[0]._id.toString(),
        reviewDate: new Date('2024-01-10'),
        remarks: 'Good credit history. Approved.',
      },
      {
        userId: users[2]._id.toString(),
        amount: 100000,
        purpose: 'Buying equipment for my catering business to handle more clients',
        duration: 12,
        status: 'pending',
        interestRate: 5.5,
      },
    ];

    const createdLoans = await LoanApplication.create(loanApplications);
    console.log(`💰 Created ${createdLoans.length} test loan applications`);

    console.log('\n✨ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
  }
};

seedData();