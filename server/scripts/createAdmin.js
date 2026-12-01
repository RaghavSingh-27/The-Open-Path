import bcrypt from 'bcryptjs';
import { env } from '../src/config/environment.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { DEFAULT_ACCESSIBILITY_PROFILE } from '../src/config/constants.js';
import { User } from '../src/models/User.js';

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return null;
}

async function createAdmin() {
  const name = getArg('--name') || process.env.ADMIN_NAME || 'Campus Admin';
  const email = (getArg('--email') || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = getArg('--password') || process.env.ADMIN_PASSWORD || '';

  if (!email || !password || password.length < 8) {
    throw new Error(
      'Provide valid admin credentials via ADMIN_EMAIL & ADMIN_PASSWORD env vars or --email and --password (min 8 chars).'
    );
  }

  await connectDatabase(env.MONGO_URI);
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        name,
        email,
        passwordHash,
        role: 'admin',
        profile: { ...DEFAULT_ACCESSIBILITY_PROFILE },
      },
    },
    { upsert: true, new: true }
  );

  console.log(`Administrator account provisioned: ${user.email} (${user._id})`);
  await disconnectDatabase();
}

createAdmin().catch(async (err) => {
  console.error('Admin bootstrap failed:', err.message);
  await disconnectDatabase();
  process.exit(1);
});
