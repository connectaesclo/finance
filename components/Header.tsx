import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  TouchableOpacity, 
  SafeAreaView,
  Platform
} from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../constants/Theme';
import { UserCircle } from 'lucide-react-native';
import { UserMenu } from './UserMenu';

export const Header = () => {
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.left}>
          <Image 
            source={require('../assets/logo.png')} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>finance</Text>
        </View>

        <TouchableOpacity 
          style={styles.right} 
          onPress={() => setMenuVisible(true)}
          activeOpacity={0.7}
        >
          <View style={styles.avatar}>
            <UserCircle color={COLORS.primary} size={28} />
          </View>
        </TouchableOpacity>

        <UserMenu 
          visible={menuVisible} 
          onClose={() => setMenuVisible(false)} 
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginTop: Platform.OS === 'android' ? 30 : 0,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 32,
    height: 32,
  },
  appName: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    letterSpacing: -0.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  right: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
