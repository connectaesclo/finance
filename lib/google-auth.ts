import { Platform, Alert } from 'react-native';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth } from './firebase';

/**
 * We wrap the GoogleSignin import to prevent the app from crashing in Expo Go.
 * Native social providers like Google Sign-In require a Development Build.
 */
let GoogleSignin: any = null;
try {
  // @ts-ignore
  GoogleSignin = require('@react-native-google-signin/google-signin').GoogleSignin;
} catch (e) {
  console.warn('Google Sign-In native module not found. It will not work in Expo Go.');
}

const WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID';

export const configureGoogleSignIn = () => {
  if (!GoogleSignin) return;
  
  GoogleSignin.configure({
    webClientId: WEB_CLIENT_ID,
    offlineAccess: true,
  });
};

export const signInWithGoogle = async () => {
  if (!GoogleSignin) {
    const message = 'Google Sign-In is only available in Development Builds. Please run the app with "npx expo run:ios" or "android".';
    Alert.alert('Not Supported', message);
    throw new Error(message);
  }

  try {
    configureGoogleSignIn();
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();
    
    const idToken = response.data?.idToken;

    if (!idToken) {
      throw new Error('No ID token returned from Google Sign-In');
    }

    const credential = GoogleAuthProvider.credential(idToken);
    const result = await signInWithCredential(auth, credential);
    return result.user;
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
};
