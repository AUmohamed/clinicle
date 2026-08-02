import { parseArgs } from 'node:util';

import mongoose from 'mongoose';

import dbConnect from '../lib/mongodb.js';
import ClinicRequest from '../models/ClinicRequest.js';

const { values } = parseArgs({
  options: {
    all: { type: 'boolean', default: false },
    mark: { type: 'string' },
    status: { type: 'string', default: 'contacted' },
  },
  allowPositionals: false,
});

await dbConnect();

if (values.mark) {
  const updated = await ClinicRequest.findByIdAndUpdate(
    values.mark,
    { status: values.status },
    { returnDocument: 'after' }
  );
  console.log(
    updated
      ? `\n  ✓ ${updated.clinicName} → ${updated.status}\n`
      : `\n  ✗ No request with id ${values.mark}\n`
  );
  await mongoose.connection.close();
  process.exit(0);
}

const requests = await ClinicRequest.find(
  values.all ? {} : { status: 'new' }
)
  .sort({ createdAt: -1 })
  .lean();

if (requests.length === 0) {
  console.log(`\n  No ${values.all ? '' : 'new '}clinic requests.\n`);
} else {
  console.log(`\n  ${requests.length} request(s):\n`);
  for (const r of requests) {
    console.log(`  ${r.clinicName}${r.city ? ` — ${r.city}` : ''}  [${r.status}]`);
    console.log(`    ${r.contactName} · ${r.phone}${r.email ? ` · ${r.email}` : ''}`);
    console.log(`    ${r.createdAt.toISOString().slice(0, 16).replace('T', ' ')}  id=${r._id}`);
    console.log('');
  }
  console.log('  Onboard one:  npm run new-clinic -- --name "..." --slug ... --email ...');
  console.log('  Then mark it: npm run requests -- --mark <id> --status onboarded\n');
}

await mongoose.connection.close();
