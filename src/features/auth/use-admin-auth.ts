export type AdminAuthState = {
  currentUid: string | null;
  isAdmin: boolean;
  isInitializing: boolean;
  isLoading: boolean;
  status: "guest" | "admin" | "non_admin";
};

const alwaysWritableState: AdminAuthState = {
  currentUid: null,
  isAdmin: true,
  isInitializing: false,
  isLoading: false,
  status: "admin",
};

export function useAdminAuth() {
  return {
    authState: alwaysWritableState,
    signIn: async () => undefined,
    signOut: async () => undefined,
  };
}
