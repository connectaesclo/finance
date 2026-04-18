import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  TouchableOpacity, 
  Switch,
  Alert,
  Image,
  Dimensions,
  Platform
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants/Theme';
import { useAuth } from '../../lib/auth';
import { useSettings, ThemePreference } from '../../hooks/useSettings';
import { getCurrencySymbol } from '../../lib/formatters';
import { 
  User, 
  Bell, 
  Moon, 
  Shield, 
  DollarSign, 
  LogOut, 
  ChevronRight,
  CreditCard,
  Target,
  Globe
} from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { 
    monthlyIncome, 
    currency, 
    theme, 
    isNotificationsEnabled, 
    isBiometricsEnabled,
    updateSetting 
  } = useSettings();

  const handleToggleBiometrics = async (value: boolean) => {
    if (value) {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Biometrics Unavailable',
          'Your device does not support biometric authentication or you have no biometric records enrolled.'
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to enable security',
      });

      if (result.success) {
        updateSetting('biometrics', true);
      }
    } else {
      updateSetting('biometrics', false);
    }
  };

  const handleChangeCurrency = () => {
    Alert.alert(
      'Select Currency',
      'Choose your preferred currency for the app.',
      [
        { text: 'US Dollar ($)', onPress: () => updateSetting('currency', 'USD') },
        { text: 'Indian Rupee (₹)', onPress: () => updateSetting('currency', 'INR') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleChangeTheme = () => {
    Alert.alert(
      'Appearance',
      'Select your theme preference.',
      [
        { text: 'Light (Off)', onPress: () => updateSetting('theme', 'Off') },
        { text: 'Dark (On)', onPress: () => updateSetting('theme', 'On') },
        { text: 'System Default', onPress: () => updateSetting('theme', 'System') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: signOut }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={32} color={COLORS.primary} />
              </View>
            )}
            <TouchableOpacity style={styles.editAvatarBtn}>
              <Text style={styles.editAvatarText}>Edit</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{user?.displayName || 'Finance User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        </View>

        {/* Settings Groups */}
        <View style={styles.group}>
          <Text style={styles.groupTitle}>Financial</Text>
          <SettingsItem 
            icon={<Target size={20} color={COLORS.primary} />}
            title="Monthly Budget"
            value={`${getCurrencySymbol(currency)}${monthlyIncome || '0'}`}
            onPress={() => {}} // Could open modal to edit
          />
          <SettingsItem 
            icon={<Globe size={20} color={COLORS.primary} />}
            title="Currency"
            value={currency === 'USD' ? 'US Dollar ($)' : 'Indian Rupee (₹)'}
            onPress={handleChangeCurrency}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>General</Text>
          <SettingsItem 
            icon={<Bell size={20} color={COLORS.primary} />}
            title="Notifications"
            hasSwitch
            switchValue={isNotificationsEnabled}
            onSwitchChange={(v) => updateSetting('notifications', v)}
          />
          <SettingsItem 
            icon={<Moon size={20} color={COLORS.primary} />}
            title="Appearance"
            value={theme}
            onPress={handleChangeTheme}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Security</Text>
          <SettingsItem 
            icon={<Shield size={20} color={COLORS.primary} />}
            title="Biometric Lock"
            hasSwitch
            switchValue={isBiometricsEnabled}
            onSwitchChange={handleToggleBiometrics}
          />
        </View>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Account</Text>
          <SettingsItem 
            icon={<LogOut size={20} color={COLORS.error} />}
            title="Logout"
            onPress={handleLogout}
            isDestructive
          />
        </View>

        <Text style={styles.version}>Version 1.0.0 (Minimalist Finance)</Text>
        <View style={styles.spacer} />

      </ScrollView>
    </SafeAreaView>
  );
}

interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  value?: string;
  onPress?: () => void;
  hasSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (v: boolean) => void;
  isDestructive?: boolean;
}

const SettingsItem = ({ 
  icon, 
  title, 
  value, 
  onPress, 
  hasSwitch, 
  switchValue, 
  onSwitchChange,
  isDestructive 
}: SettingsItemProps) => (
  <TouchableOpacity 
    style={styles.item} 
    onPress={onPress} 
    disabled={hasSwitch}
    activeOpacity={0.7}
  >
    <View style={styles.itemIcon}>{icon}</View>
    <View style={styles.itemContent}>
      <Text style={[styles.itemTitle, isDestructive && { color: COLORS.error }]}>{title}</Text>
      {value && <Text style={styles.itemValue}>{value}</Text>}
    </View>
    {hasSwitch ? (
      <Switch 
        value={switchValue} 
        onValueChange={onSwitchChange}
        trackColor={{ false: COLORS.border, true: COLORS.primary }}
        thumbColor={Platform.OS === 'ios' ? '#FFFFFF' : (switchValue ? COLORS.primary : '#f4f3f4')}
      />
    ) : (
      <ChevronRight size={18} color={COLORS.border} />
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
  },
  profileSection: {
    alignItems: 'center',
    marginVertical: SPACING.xl,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  editAvatarText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  userName: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    marginBottom: 4,
  },
  userEmail: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  group: {
    marginBottom: SPACING.xl,
  },
  groupTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: SPACING.md,
    marginBottom: SPACING.md,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 18,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    ...TYPOGRAPHY.body,
    fontWeight: '700',
  },
  itemValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  version: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: SPACING.xxl,
    opacity: 0.5,
  },
  spacer: {
    height: 80,
  },
});
