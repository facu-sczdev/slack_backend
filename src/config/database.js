import mongoose from 'mongoose';

export async function connectDatabase() {
  const { MONGO_DB_URI, MONGO_DB_NAME } = process.env;
  if (!MONGO_DB_URI) {
    throw new Error('MONGO_DB_URI is required');
  }

  await mongoose.connect(MONGO_DB_URI, MONGO_DB_NAME ? { dbName: MONGO_DB_NAME } : {});
  console.log('Connected to MongoDB');
}
