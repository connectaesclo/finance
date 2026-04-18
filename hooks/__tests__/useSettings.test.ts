import { renderHook, act } from '@testing-library/react-native';
import { useSettings } from '../useSettings';
import AsyncStorage from '@react-native-async-storage/async-storage';

describe('useSettings hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockReset();
  });

  it('loads default values when storage is empty', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    const { result } = renderHook(() => useSettings());

    // Wait for the useEffect to finish
    await act(async () => {});

    expect(result.current.currency).toBe('USD');
    expect(result.current.theme).toBe('System');
    expect(result.current.isNotificationsEnabled).toBe(true);
  });

  it('loads saved values from storage', async () => {
    (AsyncStorage.getItem as jest.Mock).mockImplementation((key) => {
      switch (key) {
        case '@finance_currency': return Promise.resolve('EUR');
        case '@finance_theme': return Promise.resolve('Dark');
        case '@finance_has_seen_onboarding': return Promise.resolve('true');
        default: return Promise.resolve(null);
      }
    });

    const { result } = renderHook(() => useSettings());

    await act(async () => {});

    expect(result.current.currency).toBe('EUR');
    expect(result.current.theme).toBe('Dark');
    expect(result.current.hasSeenOnboarding).toBe(true);
  });

  it('updates settings and saves to storage', async () => {
    const { result } = renderHook(() => useSettings());

    await act(async () => {
      await result.current.updateSetting('currency', 'GBP');
    });

    expect(result.current.currency).toBe('GBP');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@finance_currency', 'GBP');
  });

  it('completes onboarding correctly', async () => {
    const { result } = renderHook(() => useSettings());
    
    // Wait for initial load
    await act(async () => {});

    await act(async () => {
      await result.current.completeOnboarding('5000');
    });

    expect(result.current.hasSeenOnboarding).toBe(true);
    expect(result.current.monthlyIncome).toBe('5000');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@finance_has_seen_onboarding', 'true');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@finance_monthly_income', '5000');
  });
});
