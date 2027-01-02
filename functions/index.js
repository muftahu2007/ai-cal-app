const { createClerkClient, verifyToken } = require('@clerk/backend');
const { initializeApp } = require('firebase-admin/app');
const { FieldValue, getFirestore } = require('firebase-admin/firestore');
const { defineSecret } = require('firebase-functions/params');
const { onRequest } = require('firebase-functions/v2/https');

initializeApp();
const clerkSecret = defineSecret('CLERK_SECRET_KEY');

exports.syncProfile = onRequest({ cors: true, secrets: [clerkSecret] }, async (req, res) => {
  if (req.method !== 'POST') return res.sendStatus(405);
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.sendStatus(401);

  const secretKey = clerkSecret.value();
  const claims = await verifyToken(token, { secretKey }).catch(() => null);
  if (!claims?.sid || !claims.sub) return res.sendStatus(401);

  try {
    const clerk = createClerkClient({ secretKey });
    const session = await clerk.sessions.getSession(claims.sid);
    if (session.status !== 'active' || session.userId !== claims.sub) return res.sendStatus(401);

    const user = await clerk.users.getUser(session.userId);
    const db = getFirestore();
    const ref = db.collection('users').doc(session.userId);
    await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(ref);
      transaction.set(ref, {
        clerkId: session.userId,
        email: user.primaryEmailAddress?.emailAddress ?? null,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        imageUrl: user.imageUrl,
        updatedAt: FieldValue.serverTimestamp(),
        ...(!existing.exists && { createdAt: FieldValue.serverTimestamp() }),
      }, { merge: true });
    });
    return res.status(204).end();
  } catch {
    return res.sendStatus(500);
  }
});
