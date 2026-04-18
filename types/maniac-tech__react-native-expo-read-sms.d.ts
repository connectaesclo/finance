declare module '@maniac-tech/react-native-expo-read-sms' {
  export function startReadSMS(callback: (status: string, sms: string, sender: string) => void): void;
  export function stopReadSMS(): void;
  export function checkIfHasSMSPermission(): Promise<any>;
  export function requestReadSMSPermission(): Promise<boolean>;
}
