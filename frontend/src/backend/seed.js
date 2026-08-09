import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Employee from './models/Employee.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/visitor_pass_db';

const seedDB = async () => {
  try {
    console.log(`🌱 Connecting to MongoDB at ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000 
    });
    console.log('✅ Connected to MongoDB!');

    // 1. Seed Admin
    let admin = await User.findOne({ email: 'admin@test.com' });
    if (!admin) {
      admin = new User({
        name: 'System Admin',
        email: 'admin@test.com',
        password: 'password123',
        role: 'Admin'
      });
      await admin.save();
      console.log('✅ Created Admin account: admin@test.com / password123');
    } else {
      console.log('ℹ️ Admin account already exists: admin@test.com');
    }

    // 2. Seed Receptionist
    let receptionist = await User.findOne({ email: 'receptionist@test.com' });
    if (!receptionist) {
      receptionist = new User({
        name: 'Front Desk Receptionist',
        email: 'receptionist@test.com',
        password: 'password123',
        role: 'Receptionist'
      });
      await receptionist.save();
      console.log('✅ Created Receptionist account: receptionist@test.com / password123');
    } else {
      console.log('ℹ️ Receptionist account already exists: receptionist@test.com');
    }

    // 3. Seed Employee & User
    let empUser = await User.findOne({ email: 'employee@test.com' });
    if (!empUser) {
      const employeeDoc = new Employee({
        name: 'John Doe',
        email: 'employee@test.com',
        department: 'Engineering',
        designation: 'Senior Developer',
        phone: '+1-555-0199'
      });
      await employeeDoc.save();

      empUser = new User({
        name: 'John Doe',
        email: 'employee@test.com',
        password: 'password123',
        role: 'Employee',
        employeeId: employeeDoc._id
      });
      await empUser.save();

      employeeDoc.user = empUser._id;
      await employeeDoc.save();

      console.log('✅ Created Employee account: employee@test.com / password123');
    } else {
      console.log('ℹ️ Employee account already exists: employee@test.com');
    }

    console.log('🚀 Database seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ MongoDB Seeding Error:', err.message);
    console.log('💡 TIP: Ensure your MongoDB service is running locally on port 27017, or set MONGODB_URI in your .env file to a MongoDB Atlas cluster URI.');
    process.exit(1);
  }
};

seedDB();
