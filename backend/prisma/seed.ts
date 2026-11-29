import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const adminEmails = process.env.ADMIN_EMAILS?.split(',') || [];
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || adminEmails.length === 0) {
    console.error("❌ ADMIN_EMAILS or ADMIN_PASSWORD not set in .env");
    return;
  }

  for (const email of adminEmails) {
    const cleanEmail = email.trim();
    
    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });

    if (existingUser) {
      if (existingUser.role !== Role.SUPERADMIN) {
        await prisma.user.update({
          where: { email: cleanEmail },
          data: { role: Role.SUPERADMIN, emailVerified: true }
        });
        console.log(`✅ Promoted existing user ${cleanEmail} to SUPERADMIN.`);
      } else {
        console.log(`⚠️ ${cleanEmail} is already an SUPERADMIN.`);
      }
    } else {
      // Create new admin
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          email: cleanEmail,
          firstName: 'SUPER',
          lastName: 'ADMIN',
          password: hashedPassword,
          role: Role.SUPERADMIN,
          emailVerified: true,
        },
      });
      console.log(`✅ Created fresh Admin account for ${cleanEmail}.`);
    }
  }
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());