const admin = require('firebase-admin');

let firestore;

function getFirestore() {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!serviceAccountJson) return null;
  if (firestore) return firestore;

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(serviceAccountJson);
  } catch (error) {
    throw new Error(`FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON: ${error.message}`);
  }

  if (
    typeof serviceAccount.project_id !== 'string'
    || typeof serviceAccount.client_email !== 'string'
    || typeof serviceAccount.private_key !== 'string'
  ) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must be a Firebase service-account JSON object.');
  }

  const app = admin.apps.find((candidate) => candidate.name === 'sukoon-listings')
    || admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: serviceAccount.project_id,
    }, 'sukoon-listings');
  firestore = admin.firestore(app);
  return firestore;
}

async function syncPublicListing(listing) {
  const database = getFirestore();
  if (!database) return 'not-configured';

  await database.collection('publicListings').doc(String(listing.id)).set({
    id: Number(listing.id),
    title: listing.title,
    type: listing.type,
    location: listing.location,
    address: listing.address,
    price: Number(listing.price),
    beds: Number(listing.beds),
    description: listing.description,
    image: listing.image,
    bathroomImage: listing.bathroomImage || '',
    mapUrl: listing.mapUrl || '',
    isActive: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return 'synced';
}

module.exports = { syncPublicListing };
