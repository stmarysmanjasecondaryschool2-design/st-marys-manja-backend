// backend/seed.js
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('password123', 10);
  
  const users = [
    { email: 'admin@stmarys-manja.ac.ke', role: 'ADMIN', firstName: 'System', lastName: 'Administrator' },
    { email: 'teacher@stmarys-manja.ac.ke', role: 'TEACHER', firstName: 'John', lastName: 'Mwangi' },
    { email: 'student@stmarys-manja.ac.ke', role: 'STUDENT', firstName: 'Grace', lastName: 'Adhiambo' },
    { email: 'bursar@stmarys-manja.ac.ke', role: 'BURSAR', firstName: 'Mary', lastName: 'Njeri' },
    { email: 'dos@stmarys-manja.ac.ke', role: 'DOS', firstName: 'Peter', lastName: 'Kamau' },
    { email: 'headteacher@stmarys-manja.ac.ke', role: 'HEADTEACHER', firstName: 'Dr. Elizabeth', lastName: 'Wanjiku' },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        passwordHash: password,
        role: u.role,
        firstName: u.firstName,
        lastName: u.lastName,
      },
    });
  }
  
  console.log('✅ Test users created! Password for all: password123');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());