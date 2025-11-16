# Deployment Guide - Running on Different PCs

## Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account OR local MongoDB
- Git

## Setup Steps

### 1. Clone/Copy Project
```bash
git clone <repository-url>
# OR copy the entire project folder
```

### 2. Install Dependencies
```bash
cd FitnessSupportBackend
npm install
```

### 3. Environment Configuration
Create `.env` file:
```env
# MongoDB Connection (use your own)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fitness_support

# Server Configuration
PORT=8000

# AI API Key
AI_API_KEY=your_ai_api_key_here

# Client URL (update for production)
CLIENT_URL=http://localhost:3000
```

### 4. Network Configuration

#### For Local Network Access:
Update `app.js` CORS settings:
```javascript
app.use(cors({
  origin: ["http://localhost:3000", "http://192.168.1.100:3000"], // Add your PC's IP
  credentials: true
}));
```

#### Find Your PC's IP:
```bash
# Windows
ipconfig

# Look for IPv4 Address (e.g., 192.168.1.100)
```

### 5. Start Server
```bash
# Development
npm run dev

# Production
npm start
```

## Access from Other PCs

### Backend API:
```
http://YOUR_PC_IP:8000/api
```

### Socket Connection:
```javascript
const socket = io('http://YOUR_PC_IP:8000', {
  auth: { token }
});
```

## Firewall Configuration

### Windows:
1. Open Windows Defender Firewall
2. Click "Allow an app through firewall"
3. Add Node.js or allow port 8000

### Alternative - Disable temporarily:
```bash
# Run as Administrator
netsh advfirewall set allprofiles state off
```

## Production Deployment

### Using PM2:
```bash
npm install -g pm2
pm2 start server.js --name "fitness-backend"
pm2 startup
pm2 save
```

### Using Docker:
Create `Dockerfile`:
```dockerfile
FROM node:16
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 8000
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t fitness-backend .
docker run -p 8000:8000 fitness-backend
```

## Environment Variables for Different Environments

### Development (.env.development):
```env
MONGODB_URI=mongodb://localhost:27017/fitness_support_dev
PORT=8000
CLIENT_URL=http://localhost:3000
```

### Production (.env.production):
```env
MONGODB_URI=mongodb+srv://prod-user:password@cluster.mongodb.net/fitness_support
PORT=8000
CLIENT_URL=https://your-frontend-domain.com
```

## Troubleshooting

### Common Issues:

1. **Port already in use:**
```bash
# Kill process on port 8000
npx kill-port 8000
```

2. **MongoDB connection failed:**
- Check MONGODB_URI in .env
- Ensure MongoDB Atlas IP whitelist includes your IP

3. **CORS errors:**
- Add your frontend URL to CORS origins
- Check CLIENT_URL in .env

4. **Socket connection failed:**
- Verify firewall settings
- Check if port 8000 is accessible

### Test Connection:
```bash
# Test if server is running
curl http://YOUR_PC_IP:8000/api/experts
```

## Quick Setup Script

Create `setup.sh`:
```bash
#!/bin/bash
npm install
echo "MONGODB_URI=your_mongodb_uri_here" > .env
echo "PORT=8000" >> .env
echo "AI_API_KEY=your_api_key_here" >> .env
echo "CLIENT_URL=http://localhost:3000" >> .env
npm run dev
```

Run: `bash setup.sh`