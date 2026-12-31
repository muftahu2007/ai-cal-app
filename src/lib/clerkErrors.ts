interface ClerkErrorLike {
  errors?: {
    longMessage?: string;
    message?: string;
  }[];
  message?: string;
}

/**
 * Extracts a user-friendly error message from Clerk SDK errors or generic exceptions.
 */
export function getClerkErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!error || typeof error !== 'object') {
    return fallback;
  }

  const clerkError = error as ClerkErrorLike;
  const first = clerkError.errors?.[0];
  if (first?.longMessage) {
    return first.longMessage;
  }
  if (first?.message) {
    return first.message;
  }
  if (typeof clerkError.message === 'string' && clerkError.message.trim().length > 0) {
    return clerkError.message;
  }

  return fallback;
}
