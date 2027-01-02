/** The function derives the profile and document ID from the verified session. */
export async function syncClerkUserToFirestore(token: string | null): Promise<void> {
  const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId || !token) {
    throw new Error('Profile sync requires a Firebase project and an active session.');
  }

  const response = await fetch(`https://us-central1-${projectId}.cloudfunctions.net/syncProfile`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status !== 204) {
    throw new Error('Could not sync your profile. Please try again.');
  }
}
