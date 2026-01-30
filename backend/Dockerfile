# Use the official Node.js runtime as the base image
FROM node:18-alpine

# Set the working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy the application code
COPY . .

# Expose the port the app runs on
EXPOSE 3000

# Start the application using JavaScript version
CMD ["node", "src/index.js"]