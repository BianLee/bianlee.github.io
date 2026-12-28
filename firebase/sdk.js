// The parts of Google's Firebase library that fifty-fast/account.js uses. `npm run build` packs them into fifty-fast/firebase.js.
export {initializeApp} from 'firebase/app';
export {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator,
  GoogleAuthProvider, signInWithPopup, signInWithCredential, reauthenticateWithPopup, reauthenticateWithCredential, signOut, deleteUser
} from 'firebase/auth';
export {getFirestore, connectFirestoreEmulator, doc, runTransaction, deleteDoc, serverTimestamp} from 'firebase/firestore/lite';
