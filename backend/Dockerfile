FROM node:18-slim

WORKDIR /app

# Install OpenSSL (required for Prisma)
RUN apt-get update -y && apt-get install -y openssl

# Copy package files
COPY package*.json ./

# Install ALL dependencies (needed for build)
RUN npm ci

# Copy the application code
COPY . .

# Build the application (Generates dist/main.js)
RUN npm run generate # Generate Prisma Client
RUN npm run build

# Expose the port the app runs on
EXPOSE 3001

# Start the application
CMD ["node", "dist/src/main"]

ENV DEV_MODE=true
