import { useEffect, useState } from "react";

import {
  getCurrentLeancloudUserSnapshot,
  signInWithAdminPassword,
  signOutLeancloudUser,
} from "../../lib/leancloud";
import { readEnv, type RawEnv } from "../../lib/env";

export type AdminAuthState = {
  currentUid: string | null;
  isAdmin: boolean;
  isInitializing: boolean;
  isLoading: boolean;
  status: "guest" | "admin" | "non_admin";
};

function getAdminUsername() {
  return readEnv(import.meta.env as RawEnv).adminUsername;
}

function getAuthStateForUser(user: { id: string | null; username: string | null }): AdminAuthState {
  const adminUsername = getAdminUsername();
  const isAdmin = user.username === adminUsername;

  return {
    currentUid: user.username ?? user.id,
    isAdmin,
    isInitializing: false,
    isLoading: false,
    status: user.id == null ? "guest" : isAdmin ? "admin" : "non_admin",
  };
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    currentUid: null,
    isAdmin: false,
    isInitializing: true,
    isLoading: true,
    status: "guest",
  });

  useEffect(() => {
    let isMounted = true;

    void getCurrentLeancloudUserSnapshot()
      .then((snapshot) => {
        if (!isMounted) {
          return;
        }

        setState(getAuthStateForUser(snapshot));
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setState({
          currentUid: null,
          isAdmin: false,
          isInitializing: false,
          isLoading: false,
          status: "guest",
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function signIn(password: string) {
    setState((currentState) => ({
      ...currentState,
      isLoading: true,
    }));

    try {
      await signInWithAdminPassword(password);
      const snapshot = await getCurrentLeancloudUserSnapshot();

      setState(getAuthStateForUser(snapshot));
    } catch (error) {
      setState((currentState) => ({
        ...currentState,
        isInitializing: false,
        isLoading: false,
      }));
      throw error;
    }
  }

  async function signOut() {
    const previousState = state;

    setState((currentState) => ({
      ...currentState,
      isLoading: true,
    }));

    try {
      await signOutLeancloudUser();
      setState({
        currentUid: null,
        isAdmin: false,
        isInitializing: false,
        isLoading: false,
        status: "guest",
      });
    } catch (error) {
      const snapshot = await getCurrentLeancloudUserSnapshot().catch(() => null);

      setState(
        snapshot == null
          ? {
            ...previousState,
            isInitializing: false,
            isLoading: false,
          }
          : getAuthStateForUser(snapshot),
      );
      throw error;
    }
  }

  return {
    authState: state,
    signIn,
    signOut,
  };
}
