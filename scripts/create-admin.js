// Script to create an admin user in Supabase Auth using the Service Role key.
// Usage:
// 1. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment or in .env.local
// 2. Run: node scripts/create-admin.js --email=you@example.com --password=YourPass123

const args = require('minimist')(process.argv.slice(2));
const fetch = global.fetch || require('node-fetch');

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment.');
    process.exit(1);
  }

  const email = args.email || args.e;
  const password = args.password || args.p;

  if (!email || !password) {
    console.error('Usage: node scripts/create-admin.js --email=you@example.com --password=YourPass123');
    process.exit(1);
  }

  const url = `${supabaseUrl.replace(/\/$/, '')}/auth/v1/admin/users`;

  const body = {
    email,
    password,
    email_confirm: true
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${serviceRoleKey}`,
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error('Error creating user:', data);
      process.exit(1);
    }

    console.log('User created:', data);
  } catch (err) {
    console.error('Request failed:', err);
    process.exit(1);
  }
}

main();
