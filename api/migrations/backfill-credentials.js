const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const EmployeeModel = require('../models/employee');
const CredentialModel = require('../models/credential');

const EXPIRING_SOON_DAYS = 30;

function statusFor(expiresOn, today) {
  if (!expiresOn) return 'active';
  if (expiresOn < today) return 'expired';

  const cutoff = new Date(today);
  cutoff.setDate(cutoff.getDate() + EXPIRING_SOON_DAYS);

  return expiresOn <= cutoff ? 'expiring' : 'active';
}

async function backfillCredentials() {
  console.log('Starting certification backfill...\n');

  try {
    await connectDatabase();
    console.log('Connected to database');

    console.log('\nCreating Credential collection indexes...');
    await CredentialModel.collection.createIndex({ userId: 1, expiresOn: 1 });
    await CredentialModel.collection.createIndex({ userId: 1, employeeId: 1, type: 1 });
    console.log('Created Credential collection indexes');

    const employees = await EmployeeModel.find({
      certifications: { $exists: true, $ne: [] }
    }).select('name userId certifications');

    console.log(`\nFound ${employees.length} employees with certifications`);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let copied = 0;
    let alreadyThere = 0;
    let unnamed = 0;

    for (const emp of employees) {
      for (const cert of emp.certifications) {
        const type = (cert.name || '').trim();
        if (!type) {
          unnamed++;
          continue;
        }

        const number = (cert.certificateNumber || '').trim();

        const existing = await CredentialModel.findOne({
          userId: emp.userId,
          employeeId: emp._id,
          type,
          number
        });

        if (existing) {
          alreadyThere++;
          continue;
        }

        const expiresOn = cert.expiryDate ? new Date(cert.expiryDate) : null;

        await CredentialModel.create({
          userId: emp.userId,
          employeeId: emp._id,
          employeeName: emp.name || '',
          type,
          number,
          issuer: (cert.issuer || '').trim(),
          issuedOn: cert.dateIssued ? new Date(cert.dateIssued) : null,
          expiresOn,
          status: statusFor(expiresOn, today),
          source: 'manual'
        });

        copied++;
      }
    }

    console.log(`\nCopied ${copied} credentials`);
    console.log(`Skipped ${alreadyThere} that were already in the collection`);
    console.log(`Skipped ${unnamed} with no name to use as a type`);

    console.log('\nVerifying backfill...');
    const total = await CredentialModel.countDocuments();
    const expiring = await CredentialModel.countDocuments({ status: 'expiring' });
    const expired = await CredentialModel.countDocuments({ status: 'expired' });
    const noExpiry = await CredentialModel.countDocuments({ expiresOn: null });

    console.log(`Credentials in the collection: ${total}`);
    console.log(`Expiring within ${EXPIRING_SOON_DAYS} days: ${expiring}`);
    console.log(`Already expired: ${expired}`);
    console.log(`No expiry date on file: ${noExpiry}`);

    console.log('\nBackfill completed successfully.');

  } catch (error) {
    console.error('Backfill failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed');
    process.exit(0);
  }
}

if (require.main === module) {
  backfillCredentials();
}

module.exports = backfillCredentials;
