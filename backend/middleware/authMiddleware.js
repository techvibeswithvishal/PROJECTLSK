// backend/middleware/authMiddleware.js
import admin from "firebase-admin";

// Initialize once
if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_ADMIN_SDK || "{}");

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

// Middleware
export const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: No token" });
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = {
      uid: decodedToken.uid,
      displayName: decodedToken.name || "Anonymous",
      email: decodedToken.email,
      photoURL: decodedToken.picture || "/default-avatar.png",
    };
    next();
  } catch (err) {
    console.error("Firebase token error:", err);
    res.status(401).json({ message: "Unauthorized: Invalid token" });
  }
};
