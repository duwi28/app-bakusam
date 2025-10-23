# Backend Dockerfile with PM2
FROM node:18-alpine

# Install PM2 globally
RUN npm install -g pm2

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Create necessary directories
RUN mkdir -p uploads/avatars uploads/drivers logs

# Expose port
EXPOSE 4000

# Start the application with PM2
CMD ["pm2-runtime", "ecosystem.config.js", "--env", "production"]
