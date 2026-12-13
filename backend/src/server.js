import http from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import { initSocket } from './config/socket.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

async function startServer() {
  try {
    await connectDatabase();

    const server = http.createServer(app);
    initSocket(server, CLIENT_ORIGIN);

    server.listen(PORT, () => {
      console.log(`RESQ-SYNC backend running on http://localhost:${PORT}`);
      console.log(`Health check available at http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start RESQ-SYNC backend:', error.message);
    process.exit(1);
  }
}

startServer();
