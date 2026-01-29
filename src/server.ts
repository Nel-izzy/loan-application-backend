import dotenv from 'dotenv';
import app from './app';
import { connectDB } from './config/database';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Connect to database and start server
const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Loan Application Backend API                        ║
║                                                           ║
║   Server running on port: ${PORT}                          ║
║   Environment: ${process.env.NODE_ENV || 'development'}                    ║
║   API Base URL: http://localhost:${PORT}/api              ║
║                                                           ║
║   Available endpoints:                                    ║
║   • POST   /api/auth/register                            ║
║   • POST   /api/auth/login                               ║
║   • GET    /api/auth/profile                             ║
║   • PUT    /api/auth/profile                             ║
║   • POST   /api/loans                                    ║
║   • GET    /api/loans                                    ║
║   • GET    /api/loans/:id                                ║
║   • PUT    /api/loans/:id                                ║
║   • DELETE /api/loans/:id                                ║
║   • PATCH  /api/loans/:id/review (Admin)                 ║
║   • GET    /api/loans/stats                              ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err: Error) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer();