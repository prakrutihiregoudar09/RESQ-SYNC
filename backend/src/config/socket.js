import { Server } from 'socket.io';

let ioInstance = null;

/**
 * Initializes Socket.IO on the HTTP server for real-time notifications and updates.
 */
export function initSocket(httpServer, allowedOrigin) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigin,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    },
  });

  ioInstance.on('connection', (socket) => {
    // Clients can join a room matching their userId or role for targeted future updates.
    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });

    socket.on('join:role', (role) => {
      if (role) {
        socket.join(`role:${role}`);
      }
    });
  });

  return ioInstance;
}

/**
 * Returns the active Socket.IO instance (or null if running without HTTP server in unit tests).
 */
export function getIO() {
  return ioInstance;
}
