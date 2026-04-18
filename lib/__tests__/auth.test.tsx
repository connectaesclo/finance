import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { AuthProvider, useAuth } from '../auth';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// Mock onAuthStateChanged to capture the callback
let authCallback: any;
(onAuthStateChanged as jest.Mock).mockImplementation((auth, callback) => {
  authCallback = callback;
  return jest.fn(); // unsubscribe
});

describe('AuthProvider & useAuth', () => {
  it('starts in a loading state', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBe(null);
  });

  it('updates state when a user signs in', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    const mockUser = { uid: '123', email: 'test@example.com' };
    
    await act(async () => {
      authCallback(mockUser);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isGuest).toBe(false);
  });

  it('handles guest mode', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      result.current.setAsGuest();
    });

    expect(result.current.isGuest).toBe(true);
    expect(result.current.loading).toBe(false);
  });

  it('signs out from firebase when not a guest', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    // Login
    await act(async () => {
      authCallback({ uid: '123' });
    });

    await act(async () => {
      await result.current.signOut();
    });

    expect(signOut).toHaveBeenCalled();
  });
});
