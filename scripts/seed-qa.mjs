const BASE_URL = (
  process.env.DONORQ_API_BASE_URL ?? 'https://blood-donation-api-o5sp.onrender.com'
).replace(/\/+$/, '');

const ADMIN = {
  username: process.env.DONORQ_ADMIN_USER ?? 'admin',
  password: process.env.DONORQ_ADMIN_PASSWORD ?? 'admin123',
};

const QA_DONOR = {
  email: 'qa.donor@donorq.dev',
  password: 'Passw0rd123',
  name: 'DonorQ QA Donor',
  phone: '01700000001',
  blood_group: 'O+',
  location: 'Dhanmondi, Dhaka',
  age: 30,
  gender: 'Male',
};

const REQUESTS = [
  {
    title: 'QA emergency O+ request',
    patient_name: 'QA Patient',
    blood_group: 'O+',
    required_bags: 2,
    hospital_name: 'Square Hospital',
    hospital_location: 'Panthapath, Dhaka',
    required_date: 'Immediately',
    contact_number: '01811111111',
    urgency: 'emergency',
    additional_info: 'QA seed data - safe to delete',
  },
  {
    title: 'QA normal O+ request',
    patient_name: 'QA Patient Two',
    blood_group: 'O+',
    required_bags: 1,
    hospital_name: 'Dhaka Medical College',
    hospital_location: 'Bakshi Bazar, Dhaka',
    required_date: '2026-12-20',
    contact_number: '01811111112',
    urgency: 'normal',
    additional_info: 'QA seed data - safe to delete',
  },
  {
    title: 'QA donor own request',
    patient_name: 'QA Relative',
    blood_group: 'O+',
    required_bags: 1,
    hospital_name: 'Ibn Sina Hospital',
    hospital_location: 'Dhanmondi, Dhaka',
    required_date: 'Immediately',
    contact_number: '01700000001',
    urgency: 'normal',
    additional_info: 'QA seed data - safe to delete',
  },
];

async function readJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function login(username, password) {
  const response = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username, password }),
  });
  if (!response.ok) return null;
  return readJson(response);
}

async function main() {
  console.log(`Seeding QA data on ${BASE_URL}`);

  const admin = await login(ADMIN.username, ADMIN.password);
  if (!admin?.access_token) {
    throw new Error('Admin login failed. Check the admin credentials.');
  }

  let donor = await login(QA_DONOR.email, QA_DONOR.password);
  if (!donor?.access_token) {
    const response = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(QA_DONOR),
    });
    const body = await readJson(response);
    if (!response.ok) {
      throw new Error(
        `Could not create the QA donor (${response.status}): ${JSON.stringify(body)}. ` +
          'The email may exist with a different password.',
      );
    }
    donor = await login(QA_DONOR.email, QA_DONOR.password);
    console.log('Created QA donor');
  } else {
    console.log('QA donor already exists');
  }

  if (!donor?.access_token) throw new Error('QA donor login failed after registration.');

  const existingResponse = await fetch(`${BASE_URL}/admin/requests/all`, {
    headers: { Authorization: `Bearer ${admin.access_token}` },
  });
  const existing = await readJson(existingResponse);
  const existingTitles = new Set(Array.isArray(existing) ? existing.map((row) => row.title) : []);

  for (const request of REQUESTS) {
    if (existingTitles.has(request.title)) {
      console.log(`Skipped existing: ${request.title}`);
      continue;
    }
    const response = await fetch(`${BASE_URL}/blood-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${admin.access_token}`,
      },
      body: JSON.stringify(request),
    });
    const body = await readJson(response);
    if (!response.ok) {
      console.error(`Failed to create "${request.title}" (${response.status})`, body);
    } else {
      console.log(`Created request #${body.request_id}: ${request.title}`);
    }
  }

  console.log('\nQA credentials');
  console.log(`  donor: ${QA_DONOR.email} / ${QA_DONOR.password}`);
  console.log(`  admin: ${ADMIN.username} / ${ADMIN.password}`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
