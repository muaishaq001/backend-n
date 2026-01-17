import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Student, Department } from '../models/Student';
import { Collaborator, CollaborationType } from '../models/Collaborator';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nacos_fudma_hub';

const testDatabaseConnection = async () => {
  console.log('🔄 NACOS FUDMA Hub - Database Connection Test\n');
  console.log('='.repeat(50));

  try {
    // Step 1: Connect to MongoDB
    console.log('\n📡 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected successfully!');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);

    // Step 2: Test Student model
    console.log('\n📚 Testing Student Model...');
    const testStudent = new Student({
      name: 'Test Student',
      registrationNumber: 'FUD/CS/20/0001',
      email: 'test.student@fudma.edu.ng',
      department: Department.COMPUTER_SCIENCE
    });
    
    // Validate without saving
    await testStudent.validate();
    console.log('✅ Student schema validation passed');
    console.log('   Valid departments:', Object.values(Department).join(', '));

    // Step 3: Test Collaborator model
    console.log('\n🤝 Testing Collaborator Model...');
    const testCollaborator = new Collaborator({
      companyName: 'Test Tech Company',
      contactPerson: 'John Doe',
      email: 'contact@testtech.com',
      collaborationType: CollaborationType.TECH
    });
    
    // Validate without saving
    await testCollaborator.validate();
    console.log('✅ Collaborator schema validation passed');
    console.log('   Valid collaboration types:', Object.values(CollaborationType).join(', '));

    // Step 4: Show collection stats
    console.log('\n📊 Collection Statistics:');
    const studentCount = await Student.countDocuments();
    const collaboratorCount = await Collaborator.countDocuments();
    console.log(`   Students: ${studentCount}`);
    console.log(`   Collaborators: ${collaboratorCount}`);

    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests passed! Database is ready for use.');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ Test failed:', error instanceof Error ? error.message : error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  }
};

testDatabaseConnection();
