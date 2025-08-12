
// MongoDB initialization script
db = db.getSiblingDB('user_management');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "name": 1 });
db.users.createIndex({ "country": 1 });
db.users.createIndex({ "role": 1 });
db.users.createIndex({ "createdAt": -1 });

// Optional: Create a default admin user
db.users.insertOne({
  name: "System Admin",
  email: "admin@system.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3QdFm/Y2F6", // hashed "AdminPass123"
  role: "Admin",
  phone: "+1234567890",
  city: "System",
  country: "Global",
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully');