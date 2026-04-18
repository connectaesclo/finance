import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Modal, 
  TouchableWithoutFeedback 
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { useAuth } from '../lib/auth';
import { auth as firebaseAuth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { User, LogOut, Settings as SettingsIcon, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export const UserMenu = ({ visible, onClose }: { visible: boolean; onClose: () => void }) => {
  const { user, isGuest } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut(firebaseAuth);
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navigateToSettings = () => {
    onClose();
    router.push('/(tabs)/settings');
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.menuContainer}>
              <View style={styles.header}>
                <Text style={styles.menuTitle}>User Menu</Text>
                <TouchableOpacity onPress={onClose}>
                  <X size={20} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.menuItem} onPress={navigateToSettings}>
                <View style={styles.iconBg}>
                  <User size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.menuLabel}>Profile Details</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem} onPress={navigateToSettings}>
                <View style={styles.iconBg}>
                  <SettingsIcon size={18} color={COLORS.primary} />
                </View>
                <Text style={styles.menuLabel}>App Settings</Text>
              </TouchableOpacity>

              <View style={styles.divider} />

              <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={handleSignOut}>
                <View style={[styles.iconBg, { backgroundColor: COLORS.error + '10' }]}>
                  <LogOut size={18} color={COLORS.error} />
                </View>
                <Text style={[styles.menuLabel, { color: COLORS.error }]}>Logout</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 100,
    paddingRight: SPACING.lg,
  },
  menuContainer: {
    width: 220,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuTitle: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  iconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primary + '10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuLabel: {
    ...TYPOGRAPHY.body,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.sm,
  },
  logoutItem: {
    marginTop: 4,
  },
});
