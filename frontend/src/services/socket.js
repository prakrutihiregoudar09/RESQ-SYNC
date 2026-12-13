import { io } from 'socket.io-client';
import { BACKEND_ORIGIN } from './api';

let socketInstance = null;

/**
 * Connects the Socket.IO client to the backend server for live notifications.
 */
export function connectSocket(user) {
  if (!user?._id) return null;

  if (!socketInstance) {
    socketInstance = io(BACKEND_ORIGIN, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
  } else if (!socketInstance.connected) {
    socketInstance.connect();
  }

  socketInstance.emit('join:user', user._id);
  if (user.role) {
    socketInstance.emit('join:role', user.role);
  }

  return socketInstance;
}

export function getSocket() {
  return socketInstance;
}

export function disconnectSocket() {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}
