import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 4000);
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');

try {
  await connectDatabase();
  app.listen(port, () => console.log(`API listening on port ${port}`));
} catch (error) {
  console.error('Unable to start API:', error);
  process.exitCode = 1;
}
