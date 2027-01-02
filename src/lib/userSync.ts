import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/lib/firebase';

export interface ClerkUserLike {
  id: string;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
  firstName?: string | null;
  lastName?: string | null;
  fullName?: string | null;
  imageUrl?: string | null;
}

/**
 * Creates or updates the user's profile document in Cloud Firestore at `users/{clerkUserId}`.
 * Preserves existing fields (such as future calorie goals) using merge writes.
 */
export async function syncClerkUserToFirestore(user: ClerkUserLike): Promise<'created' | 'updated'> {
  const userRef = doc(db, 'users', user.id);
  const existing = await getDoc(userRef);

  const profileData = {
    clerkId: user.id,
    email: user.primaryEmailAddress?.emailAddress ?? null,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    fullName: user.fullName ?? null,
    imageUrl: user.imageUrl ?? null,
    updatedAt: serverTimestamp(),
  };

  if (!existing.exists()) {
    await setDoc(userRef, {
      ...profileData,
      createdAt: serverTimestamp(),
    });
    return 'created';
  }

  await setDoc(userRef, profileData, { merge: true });
  return 'updated';
}
