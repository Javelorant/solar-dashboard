require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
const dns = require('dns');

// Force IPv4 and set DNS servers to avoid resolution issues
dns.setServers(['8.8.8.8', '8.8.4.4']);
process.env.NODE_OPTIONS = '--dns-result-order=ipv4first';

const connectDB = require('./config/db');
const { startSimulation } = require('./services/simulationService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const alertRoutes = require('./routes/alertRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000', methods: ['GET','POST'] },
});

app.set('io', io);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/alerts', alertRoutes);
app.get('/api/health', (_, res) => res.json({ status: 'ok', uptime: process.uptime() }));

app.use(notFound);
app.use(errorHandler);

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on('connection', socket => {
  socket.on('join_site', siteId => socket.join(siteId));
  socket.on('leave_site', siteId => socket.leave(siteId));
  socket.on('disconnect', () => {});
});

// ─── Start with better error handling ─────────────────────────────────────────
const PORT = process.env.PORT || 5000;

// Wrap connection in async with retry logic
const startServer = async (retryCount = 0) => {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      startSimulation(io);
    });
  } catch (error) {
    console.error(`MongoDB connection failed (attempt ${retryCount + 1}):`, error.message);
    
    if (retryCount < 5) {
      console.log(`Retrying in 5 seconds...`);
      setTimeout(() => startServer(retryCount + 1), 5000);
    } else {
      console.error('Failed to connect to MongoDB after 5 attempts. Exiting...');
      process.exit(1);
    }
  }
};

startServer();