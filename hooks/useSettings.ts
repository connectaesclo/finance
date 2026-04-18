import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_KEY = '@finance_has_seen_onboarding';
const INCOME_KEY = '@finance_monthly_income';
const CURRENCY_KEY = '@finance_currency';
const THEME_KEY = '@finance_theme';
const NOTIFICATIONS_KEY = '@finance_notifications_enabled';
const BIOMETRICS_KEY = '@finance_biometrics_enabled';
const SMS_SYNC_KEY = '@finance_sms_sync_enabled';

export type ThemePreference = 'On' | 'Off' | 'System';

export const useSettings = () => {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean | null>(null);
  const [monthlyIncome, setMonthlyIncome] = useState<string | null>(null);
  const [currency, setCurrency] = useState<string>('USD');
  const [theme, setTheme] = useState<ThemePreference>('System');
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState<boolean>(true);
  const [isBiometricsEnabled, setIsBiometricsEnabled] = useState<boolean>(false);
  const [isSmsSyncEnabled, setIsSmsSyncEnabled] = useState<boolean>(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const [onboarding, income, curr, th, notif, bio, sms] = await Promise.all([
          AsyncStorage.getItem(ONBOARDING_KEY),
          AsyncStorage.getItem(INCOME_KEY),
          AsyncStorage.getItem(CURRENCY_KEY),
          AsyncStorage.getItem(THEME_KEY),
          AsyncStorage.getItem(NOTIFICATIONS_KEY),
          AsyncStorage.getItem(BIOMETRICS_KEY),
          AsyncStorage.getItem(SMS_SYNC_KEY),
        ]);
        
        setHasSeenOnboarding(onboarding === 'true');
        setMonthlyIncome(income);
        if (curr) setCurrency(curr);
        if (th) setTheme(th as ThemePreference);
        if (notif) setIsNotificationsEnabled(notif === 'true');
        if (bio) setIsBiometricsEnabled(bio === 'true');
        setIsSmsSyncEnabled(sms === 'true');
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };

    loadSettings();
  }, []);

  const updateSetting = async (key: string, value: any) => {
    try {
      let storageKey = '';
      switch (key) {
        case 'monthlyIncome': 
          storageKey = INCOME_KEY; 
          setMonthlyIncome(value);
          break;
        case 'currency': 
          storageKey = CURRENCY_KEY; 
          setCurrency(value);
          break;
        case 'theme': 
          storageKey = THEME_KEY; 
          setTheme(value);
          break;
        case 'notifications': 
          storageKey = NOTIFICATIONS_KEY; 
          setIsNotificationsEnabled(value);
          break;
        case 'biometrics': 
          storageKey = BIOMETRICS_KEY; 
          setIsBiometricsEnabled(value);
          break;
        case 'smsSyncEnabled':
          storageKey = SMS_SYNC_KEY;
          setIsSmsSyncEnabled(value);
          break;
      }
      
      if (storageKey) {
        await AsyncStorage.setItem(storageKey, value.toString());
      }
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  };

  const completeOnboarding = async (income?: string) => {
    try {
      const tasks = [AsyncStorage.setItem(ONBOARDING_KEY, 'true')];
      if (income) {
        tasks.push(AsyncStorage.setItem(INCOME_KEY, income));
        setMonthlyIncome(income);
      }
      await Promise.all(tasks);
      setHasSeenOnboarding(true);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  return { 
    hasSeenOnboarding, 
    monthlyIncome, 
    currency,
    theme,
    isNotificationsEnabled,
    isBiometricsEnabled,
    isSmsSyncEnabled,
    settings: {
      smsSyncEnabled: isSmsSyncEnabled
    },
    completeOnboarding,
    updateSetting
  };
};
