import { useEffect, useState } from 'react';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import * as SmsRead from '@maniac-tech/react-native-expo-read-sms';
import { parseSMSValue } from '../lib/sms-parser';
import { useTransactions } from './useTransactions';
import { useSettings } from './useSettings';

/**
 * Hook to observe incoming SMS and automatically save transactions.
 * REQUIRES: Development Build (will not work in Expo Go)
 */
export function useSMSObserver() {
  const { addTransaction } = useTransactions();
  const { settings, updateSetting } = useSettings();
  const [isListening, setIsListening] = useState(false);

  const requestSMSPermission = async () => {
    if (Platform.OS !== 'android') return false;

    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_SMS,
        PermissionsAndroid.PERMISSIONS.RECEIVE_SMS,
      ]);

      const isGranted = 
        granted['android.permission.READ_SMS'] === PermissionsAndroid.RESULTS.GRANTED &&
        granted['android.permission.RECEIVE_SMS'] === PermissionsAndroid.RESULTS.GRANTED;

      if (!isGranted) {
        Alert.alert(
          'Permission Required',
          'SMS permissions are needed to automatically track your expenses from bank alerts.'
        );
      }
      return isGranted;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const startSMSListener = async () => {
    const hasPermission = await requestSMSPermission();
    if (!hasPermission) {
      updateSetting('smsSyncEnabled', false);
      return;
    }

    try {
      console.log('Starting SMS Listener...');
      SmsRead.startReadSMS((status: string, sms: string, sender: string) => {
        if (status === 'success') {
          console.log(`SMS Received from ${sender}: ${sms}`);
          const parsed = parseSMSValue(sms, sender);
          
          if (parsed) {
            console.log('Valid transaction parsed from SMS:', parsed);
            addTransaction({
              amount: parsed.amount,
              category: parsed.category,
              type: parsed.type,
              description: parsed.description,
              date: new Date(),
            });

            // Optional: You could show a local notification here if native-notifications were installed
          }
        }
      });
      setIsListening(true);
    } catch (error) {
      console.error('Failed to start SMS listener:', error);
      setIsListening(false);
    }
  };

  const stopSMSListener = () => {
    try {
      SmsRead.stopReadSMS();
      setIsListening(false);
      console.log('Stopped SMS Listener');
    } catch (error) {
      console.error('Failed to stop SMS listener:', error);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'android' && settings.smsSyncEnabled) {
      startSMSListener();
    } else {
      stopSMSListener();
    }

    return () => {
      stopSMSListener();
    };
  }, [settings.smsSyncEnabled]);

  return { isListening, requestSMSPermission };
}
