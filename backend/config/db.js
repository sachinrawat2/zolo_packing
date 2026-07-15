import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    // Disable query buffering so that database operations fail fast if connection is down,
    // allowing the application to instantly fall back to local mock data.
    mongoose.set('bufferCommands', false);
    
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Warning: ${error.message}`);
    console.warn(`Continuing execution without a database connection. Live database APIs will return errors but fallbacks will keep the frontend working.`);
  }
};
