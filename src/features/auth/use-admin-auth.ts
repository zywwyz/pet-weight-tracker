import { useEffect, useState } from "react";

import {
  getCurrentCloudbaseUserSnapshot,
  requestPhoneVerification,
  signInWithPhoneCode,
  signOutCloudbaseUser,
} from "../../lib/cloudbase";
import { readEnv, type RawEnv } from "../../lib/env";

export type AdminAuthState = {
  currentUid: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  status: "guest" | "admin" | "non_admin";
};

const { adminUid } = readEnv(import.meta.env as RawEnv);

function getAuthStateForUid(uid: string | null): AdminAuthState {
  const isAdmin = uid === adminUid;

  return {
    currentUid: uid,
    isAdmin,
    isLoading: false,
    status: uid == null ? "guest" : isAdmin ? "admin" : "non_admin",
  };
}

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    currentUid: null,
    isAdmin: false,
    isLoading: true,
    status: "guest",
  });

  useEffect(() => {
    let isMounted = true;

    void getCurrentCloudbaseUserSnapshot()
      .then((snapshot) => {
        if (!isMounted) {
          return;
        }

        setState(getAuthStateForUid(snapshot.uid));
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setState({
          currentUid: null,
          isAdmin: false,
          isLoading: false,
          status: "guest",
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function requestCode(phoneNumber: string) {
    setState((currentState) => ({
      ...currentState,
      isLoading: true,
    }));

    try {
      await requestPhoneVerification(phoneNumber);
    } finally {
      setState((currentState) => ({
        ...currentState,
        isLoading: false,
      }));
    }
  }

  async function signIn(phoneNumber: string, verificationCode: string) {
    setState((currentState) => ({
      ...currentState,
      isLoading: true,
    }));

    try {
      await signInWithPhoneCode(phoneNumber, verificationCode);
      const snapshot = await getCurrentCloudbaseUserSnapshot();

      setState(getAuthStateForUid(snapshot.uid));
    } catch (error) {
      setState((currentState) => ({
        ...currentState,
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
      await signOutCloudbaseUser();
      setState({
        currentUid: null,
        isAdmin: false,
        isLoading: false,
        status: "guest",
      });
    } catch (error) {
      const snapshot = await getCurrentCloudbaseUserSnapshot().catch(() => null);

      setState(
        snapshot == null
          ? {
              ...previousState,
              isLoading: false,
            }
          : getAuthStateForUid(snapshot.uid),
      );
      throw error;
    }
  }

  return {
    authState: state,
    requestCode,
    signIn,
    signOut,
  };
}
