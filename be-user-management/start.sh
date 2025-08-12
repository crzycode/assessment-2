#!/bin/bash

# User Management API Startup Script
# This script helps you get started quickly with the application

echo "🚀 Starting User Management API Setup..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB is not found. Please make sure MongoDB is installed and running."
    echo "   Installation guide: https://docs.mongodb.com/manual/installation/"
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "📝 Creating .env file from template..."
    cp .env .env.local
    echo "✅ Please update the .env file with your configuration before proceeding."
else
    echo "✅ .env file found."
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies."
    exit 1
fi

# Build the project
echo "🔨 Building the project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build the project."
    exit 1
fi

echo "✅ Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "   1. Make sure MongoDB is running on your system"
echo "   2. Update the .env file with your configuration"
echo "   3. Run 'npm run dev' to start in development mode"
echo "   4. Or run 'npm start' to start in production mode"
echo ""
echo "🌐 The API will be available at: http://localhost:3000"
echo "🔍 Health check endpoint: http://localhost:3000/health"
echo ""
echo "📚 API Documentation is available in the README.md file"

# Make the script executable
chmod +x start.sh