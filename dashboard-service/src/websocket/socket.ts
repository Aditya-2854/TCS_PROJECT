import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { config } from '../config/constants';
import { logger } from '../utils/logger';

let io: Server;

export const initWebSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*', // For dev. In prod, restrict this to frontend URL
      methods: ['GET', 'POST']
    }
  });

  // JWT Middleware for WebSockets
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: Token missing'));
    }

    try {
      const decoded = jwt.verify(token, config.jwtSecret);
      (socket as any).user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    logger.info(`Client connected via WebSocket: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.info(`Client disconnected: ${socket.id}`);
    });
  });
};

export const broadcastTelemetry = (data: any) => {
  if (io) {
    io.emit('telemetry_update', data);
  }
};

export const broadcastAnomaly = (data: any) => {
  if (io) {
    io.emit('anomaly_alert', data);
  }
};
