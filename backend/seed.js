import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Employee from './models/Employee.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/visitor_pass_db';

const seedDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('🌱 Connected to MongoDB for ES Module seeding...');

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
      console.log('✅ Created Admin user: admin@test.com / password123');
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
      console.log('✅ Created Receptionist user: receptionist@test.com / password123');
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

      console.log('✅ Created Employee user: employee@test.com / password123');
    }

    console.log('🚀 Database ES Module seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
