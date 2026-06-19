import { onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { auth } from "../lib/firebase";

//Models
import { User } from "../models/User";

export async function login(email: string, password: string): Promise<User> {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return {
        uid: user.uid,
        email: user.email ?? "",
        displayName: user.displayName
    }
}

export async function logout(): Promise<void> {
    await signOut(auth);
}

export async function updateDisplayName(displayName: string): Promise<void> {
    if (!auth.currentUser) throw new Error("No authenticated user");
    await updateProfile(auth.currentUser, { displayName });
}

export function subscribeToAuthState(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
            callback({
                uid: firebaseUser.uid,
                email: firebaseUser.email ?? "",
                displayName: firebaseUser.displayName
            });
        } else {
            callback(null);
        }
    })
}