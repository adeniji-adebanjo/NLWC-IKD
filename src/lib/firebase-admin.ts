import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

let adminDb: Firestore;
let adminAuth: Auth;
let initError: Error | null = null;

if (!getApps().length) {
  try {
    const projectId =
      process.env.FIREBASE_ADMIN_PROJECT_ID ||
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
      /\\n/g,
      "\n",
    );

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(`Missing Firebase Admin credentials:
        - projectId: ${projectId ? "✓" : "✗"}
        - clientEmail: ${clientEmail ? "✓" : "✗"}
        - privateKey: ${privateKey ? "✓" : "✗"}
      `);
    }

    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });

    adminDb = getFirestore();
    adminAuth = getAuth();
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error("✗ Firebase admin initialization failed:", errorMsg);
    initError = error instanceof Error ? error : new Error(String(error));
  }
} else {
  // App already initialized
  adminDb = getFirestore();
  adminAuth = getAuth();
}

// Export a wrapper that checks if Firebase is properly initialized
export const getAdminDb = () => {
  if (initError) {
    throw new Error(`Firebase Admin not initialized: ${initError.message}`);
  }
  if (!adminDb) {
    throw new Error("Firebase Admin database not available");
  }
  return adminDb;
};

export const getAdminAuth = () => {
  if (initError) {
    throw new Error(`Firebase Admin not initialized: ${initError.message}`);
  }
  if (!adminAuth) {
    throw new Error("Firebase Admin auth not available");
  }
  return adminAuth;
};

// Legacy exports for backward compatibility
export { adminDb as default };
