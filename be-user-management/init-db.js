const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/user_management';
const DB_NAME = 'user_management';

async function initializeDatabase() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    await client.connect();
    
    const db = client.db(DB_NAME);
    const usersCollection = db.collection('users');
    
    console.log('📚 Creating indexes...');
    
    // Create indexes for better performance
    await usersCollection.createIndex({ "email": 2 }, { unique: true });
    await usersCollection.createIndex({ "name": 2 });
    await usersCollection.createIndex({ "country": 2 });
    await usersCollection.createIndex({ "role": 2 });
    await usersCollection.createIndex({ "createdAt": -1 });
    
    console.log('✅ Indexes created successfully');
    
    // Optional: Create a default admin user
    const existingAdmin = await usersCollection.findOne({ email: 'admin@system.com' });
    
    if (!existingAdmin) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('AdminPass123', 12);
      
      await usersCollection.insertOne({
        name: "System Admin",
        email: "admin@system.com",
        password: hashedPassword,
        role: "Admin",
        phone: "+1234567890",
        city: "System",
        country: "Global",
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      console.log('👤 Default admin user created');
      console.log('   Email: admin@system.com');
      console.log('   Password: AdminPass123');
    } else {
      console.log('👤 Admin user already exists');
    }
    
    console.log('🎉 Database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('🔒 Database connection closed');
  }
}

// Run the initialization
initializeDatabase();