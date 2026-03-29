const admin = require("firebase-admin");

const formatPrivateKey = (value) => value?.replace(/\\n/g, "\n");

const getServiceAccount = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsedAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

    if (parsedAccount.private_key) {
      parsedAccount.private_key = formatPrivateKey(parsedAccount.private_key);
    }

    return parsedAccount;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = formatPrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    return null;
  }

  return {
    projectId,
    clientEmail,
    privateKey
  };
};

const initializeFirebaseAdmin = () => {
  if (admin.apps.length) {
    return admin.app();
  }

  const serviceAccount = getServiceAccount();

  if (!serviceAccount) {
    throw new Error(
      "Firebase Admin credentials are missing. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY."
    );
  }

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
};

const verifyFirebaseIdToken = async (idToken) => {
  const app = initializeFirebaseAdmin();
  return app.auth().verifyIdToken(idToken);
};

module.exports = {
  verifyFirebaseIdToken
};
