import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";

export default function LoginPage() {
  async function handleGoogleLogin() {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Send to backend to create/fetch user
      await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          name: user.displayName,
          email: user.email,
          photo: user.photoURL,
        }),
      });

      window.location.href = "/home";
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="flex flex-col justify-center items-center h-screen">
      <h1 className="text-2xl font-bold">Welcome to Your App</h1>
      <button
        onClick={handleGoogleLogin}
        className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg">
        Sign in with Google
      </button>
    </div>
  );
}
