const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

const College = require('./models/College');
const User = require('./models/User');

const seed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusbridge');
        console.log('Connected to MongoDB');

        // Clear existing data
        await College.deleteMany({});
        await User.deleteMany({});

        // Seed colleges
        const colleges = await College.insertMany([
            { name: 'Indian Institute of Technology, Delhi', code: 'IITD2024', domain: 'iitd.ac.in', logo: '' },
            { name: 'National Institute of Technology, Warangal', code: 'NITW2024', domain: 'nitw.ac.in', logo: '' },
            { name: 'Birla Institute of Technology, Pilani', code: 'BITS2024', domain: 'bits-pilani.ac.in', logo: '' },
        ]);

        console.log('Colleges seeded:', colleges.length);

        // Create an admin user for the first college
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const admin = await User.create({
            name: 'Platform Admin',
            email: 'admin@campusbridge.com',
            password: hashedPassword,
            role: 'Admin',
            collegeId: colleges[0]._id,
            branch: 'Administration',
            isVerified: true,
            idCardImage: 'admin'
        });

        // Seed demo users
        const demoPassword = await bcrypt.hash('demo123', salt);

        await User.insertMany([
            {
                name: 'Rahul Sharma',
                email: 'rahul@iitd.ac.in',
                password: demoPassword,
                role: 'Student',
                collegeId: colleges[0]._id,
                branch: 'Computer Science',
                year: 3,
                isVerified: true,
                bio: 'CS student passionate about AI/ML',
                skills: ['Python', 'Machine Learning', 'React'],
                idCardImage: 'demo'
            },
            {
                name: 'Priya Patel',
                email: 'priya@iitd.ac.in',
                password: demoPassword,
                role: 'Alumni',
                collegeId: colleges[0]._id,
                branch: 'Computer Science',
                graduationYear: 2022,
                isVerified: true,
                bio: 'Software Engineer at Google',
                skills: ['JavaScript', 'Node.js', 'System Design'],
                experience: [{ title: 'Software Engineer', company: 'Google', current: true, startDate: new Date('2022-07-01') }],
                idCardImage: 'demo'
            },
            {
                name: 'Arun Kumar',
                email: 'arun@nitw.ac.in',
                password: demoPassword,
                role: 'Student',
                collegeId: colleges[1]._id,
                branch: 'Electronics',
                year: 2,
                isVerified: true,
                bio: 'ECE student interested in IoT',
                skills: ['C++', 'Arduino', 'MATLAB'],
                idCardImage: 'demo'
            }
        ]);

        console.log('Admin created:', admin.email);
        console.log('Demo users seeded');
        console.log('\n--- Login Credentials ---');
        console.log('Admin: admin@campusbridge.com / admin123');
        console.log('Student (IIT Delhi): rahul@iitd.ac.in / demo123');
        console.log('Alumni (IIT Delhi): priya@iitd.ac.in / demo123');
        console.log('Student (NIT Warangal): arun@nitw.ac.in / demo123');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seed();
