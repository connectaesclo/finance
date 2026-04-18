import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  Alert,
  TouchableOpacity
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/Theme';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { signInWithGoogle } from '../lib/google-auth';
import { useAuth } from '../lib/auth';
import { useRouter } from 'expo-router';
import { TrendingUp } from 'lucide-react-native';

export default function LoginScreen() {
  const { setAsGuest } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      Alert.alert('Authentication Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      // Don't show alert if user cancelled the flow
      if (error.code !== 'ASYNC_OP_IN_PROGRESS') {
        Alert.alert('Google Sign-In Error', error.message);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TrendingUp color={COLORS.primary} size={48} />
          <Text style={styles.title}>Finance</Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Welcome back, please login.' : 'Join us and start tracking.'}
          </Text>
        </View>

        <View style={styles.form}>
          <Input
            label="Email Address"
            placeholder="name@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button 
            title={isLogin ? 'Sign In' : 'Create Account'} 
            onPress={handleAuth}
            loading={loading}
            style={styles.mainButton}
          />

          <View style={styles.separatorContainer}>
            <View style={styles.separator} />
            <Text style={styles.separatorText}>OR</Text>
            <View style={styles.separator} />
          </View>

          <Button 
            title="Continue with Google" 
            variant="secondary"
            onPress={handleGoogleSignIn}
            loading={googleLoading}
            style={styles.googleButton}
            textStyle={{ color: COLORS.text }}
          />

          <Button 
            title={isLogin ? 'New here? Create an account' : 'Already have an account? Sign in'} 
            variant="outline"
            onPress={() => setIsLogin(!isLogin)}
            style={styles.toggleButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  title: {
    ...TYPOGRAPHY.h1,
    marginTop: SPACING.md,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
  form: {
    width: '100%',
  },
  mainButton: {
    marginTop: SPACING.md,
  },
  separatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  separator: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  separatorText: {
    ...TYPOGRAPHY.caption,
    marginHorizontal: SPACING.md,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  googleButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  toggleButton: {
    marginTop: SPACING.sm,
  },
});
