#!/usr/bin/env node
/**
 * CertFlow Seed Script
 * Usage: node scripts/seed.js
 * Creates: admin user + default platform settings
 */

require('dotenv').config({ path: '.env.local' });
process.env.MONGODB_URI = process.env.MONGODB_URI || require('./.env').MONGODB_URI;

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('🌱 Connecting to MongoDB…');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected');

  // ── User model (inline to avoid TS issues) ──────────────────
  const UserSchema = new mongoose.Schema({
    email: { type: String, unique: true, lowercase: true },
    passwordHash: String,
    firstName: String,
    lastName: String,
    plan: { type: String, default: 'free' },
    isActive: { type: Boolean, default: true },
    certsLimit: { type: Number, default: 50 },
    certsSentThisMonth: { type: Number, default: 0 },
  }, { timestamps: true });
  const User = mongoose.models.User || mongoose.model('User', UserSchema);

  const SettingSchema = new mongoose.Schema({ key: { type: String, unique: true }, value: mongoose.Schema.Types.Mixed }, { timestamps: true });
  const Setting = mongoose.models.PlatformSetting || mongoose.model('PlatformSetting', SettingSchema);

  // ── Create Admin ─────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@certflow.com';
  const adminPass  = process.env.ADMIN_PASSWORD || 'Admin123!';
  const adminName  = process.env.ADMIN_NAME || 'Super Admin';

  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    await User.updateOne({ email: adminEmail }, { plan: 'admin', certsLimit: 999999 });
    console.log(`✅ Admin user already exists — upgraded to admin: ${adminEmail}`);
  } else {
    const hash = await bcrypt.hash(adminPass, 12);
    await User.create({
      email: adminEmail,
      passwordHash: hash,
      firstName: adminName.split(' ')[0],
      lastName: adminName.split(' ').slice(1).join(' '),
      plan: 'admin',
      certsLimit: 999999,
    });
    console.log(`✅ Admin user created: ${adminEmail} / ${adminPass}`);
  }

  // ── Default Settings ──────────────────────────────────────────
  const defaults = [
    { key: 'platform_name',         value: 'CertFlow' },
    { key: 'support_email',         value: 'support@certflow.app' },
    { key: 'pro_price_monthly',     value: '1999' },
    { key: 'pro_price_yearly',      value: '19999' },
    { key: 'free_cert_limit',       value: '50' },
    { key: 'free_template_limit',   value: '1' },
    { key: 'razorpay_key_id',       value: process.env.RAZORPAY_KEY_ID || '' },
    { key: 'razorpay_secret',       value: process.env.RAZORPAY_SECRET || '' },
    { key: 'razorpay_mode',         value: 'test' },
    { key: 'global_smtp_host',      value: process.env.SMTP_HOST || 'smtp.sendgrid.net' },
    { key: 'global_smtp_port',      value: process.env.SMTP_PORT || '587' },
    { key: 'global_smtp_user',      value: process.env.SMTP_USER || '' },
    { key: 'global_smtp_from_name', value: process.env.SMTP_FROM_NAME || 'CertFlow' },
    { key: 'global_smtp_from_email',value: process.env.SMTP_FROM_EMAIL || 'noreply@certflow.app' },
    { key: 'google_client_id',      value: process.env.GOOGLE_CLIENT_ID || '' },
  ];

  let created = 0;
  for (const s of defaults) {
    const result = await Setting.updateOne({ key: s.key }, { $setOnInsert: s }, { upsert: true });
    if (result.upsertedCount) created++;
  }
  console.log(`✅ ${created} default settings inserted (${defaults.length - created} already existed)`);

  await mongoose.disconnect();
  console.log('\n🎉 Seed complete!\n');
  console.log('─────────────────────────────────────');
  console.log(`Admin login: ${adminEmail}`);
  console.log(`Password:    ${adminPass}`);
  console.log('─────────────────────────────────────');
  console.log('Next: Run  npm run dev  and visit http://localhost:3000');
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
