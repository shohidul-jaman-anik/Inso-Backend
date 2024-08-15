# Use the official Node.js image as a base
FROM node:latest

# Set the working directory inside the container
WORKDIR /root/inso-backend

# Copy package.json and package-lock.json files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy the rest of the application code to the working directory
COPY . .

# Optionally copy the .env file (not recommended to keep in the image)
COPY .env .env

# Expose the port that the app runs on
EXPOSE 5000

# Command to run your app
CMD ["npm", "start"]

