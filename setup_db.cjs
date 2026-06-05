const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// 1. Parse .env file
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) {
    console.error('Error: .env file not found in', __dirname);
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, 'utf8');
  const env = {};
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const index = trimmed.indexOf('=');
    if (index !== -1) {
      const key = trimmed.slice(0, index).trim();
      let value = trimmed.slice(index + 1).trim();
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.substring(1, value.length - 1);
      }
      env[key] = value;
    }
  });
  return env;
}

const env = loadEnv();
const connectionString = env.DIRECT_CONNECTION_STRING;
if (!connectionString) {
  console.error('Error: DIRECT_CONNECTION_STRING not found in .env');
  process.exit(1);
}

// 2. Proactively install pg if not already installed
try {
  require.resolve('pg');
} catch (e) {
  console.log('Installing pg driver for PostgreSQL connection...');
  execSync('npm install pg', { stdio: 'inherit' });
}

const { Client } = require('pg');

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('Connecting to Supabase PostgreSQL database...');
    await client.connect();
    console.log('Connected successfully!');

    const schemaPath = path.join(__dirname, 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      console.error('Error: schema.sql not found at', schemaPath);
      process.exit(1);
    }

    console.log('Reading schema.sql...');
    const sql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema and seeding data...');
    await client.query(sql);

    console.log('Database tables created and seeded successfully!');
  } catch (err) {
    console.error('Error executing database setup:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

run();
