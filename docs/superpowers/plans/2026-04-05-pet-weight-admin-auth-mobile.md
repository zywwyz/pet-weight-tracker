# Pet Weight Admin Auth Mobile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add mobile-first read-only visitor mode plus phone-based CloudBase admin login so only the configured admin can create pets, upload avatars, and record weights.

**Architecture:** Introduce a small auth layer around the existing CloudBase SDK, keep the current read data flow public, and gate all write UI and write calls behind an `isAdmin` check derived from the logged-in CloudBase user `uid`. Update the dashboard layout so mobile is the primary experience and desktop enhances rather than dictates the structure.

**Tech Stack:** React, Vite, TypeScript, CloudBase Web SDK, Vitest, Testing Library

---

## File Map

- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/env.ts`
  - Add admin UID env parsing
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/env.test.ts`
  - Cover the new env contract
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/cloudbase.ts`
  - Add phone auth helpers, current user helpers, and logout support
- Create: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/auth/use-admin-auth.ts`
  - Centralize login state, admin detection, and auth actions
- Create: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/auth/components/admin-auth-panel.tsx`
  - Mobile-friendly login/logout panel
- Create: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/auth/components/admin-auth-panel.test.tsx`
  - Verify guest/admin states and login flow rendering
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/dashboard-page.tsx`
  - Render visitor/admin modes and wire auth state into write surfaces
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/records/components/record-form.tsx`
  - Support mobile-first presentation and optional hidden state
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/pets/components/pet-form-dialog.tsx`
  - Keep mobile dialog sizing and copy aligned with admin mode
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/index.css`
  - Rebalance layout for phone-first usage and admin panel styling
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/App.test.tsx`
  - Assert the default read-only experience
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/use-dashboard-data.ts`
  - Refuse write attempts when auth state says non-admin
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/use-dashboard-data.test.ts`
  - Cover denied writes and preserved read flows
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/records/components/record-form.test.tsx`
  - Cover admin-only rendering behavior
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/pets/components/pet-form-dialog.test.tsx`
  - Cover admin-only access assumptions if needed
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/.env.example`
  - Document `VITE_ADMIN_UID`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/README.md`
  - Document CloudBase phone login, admin UID setup, and mobile-first behavior

### Task 1: Extend environment configuration for admin auth

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/env.ts`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/env.test.ts`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/.env.example`

- [ ] **Step 1: Write the failing env test for admin UID**

```ts
it("returns the configured admin uid", () => {
  const env = readEnv({
    VITE_ADMIN_UID: "admin-uid-123",
    VITE_CLOUDBASE_BUCKET: "bucket-name",
    VITE_CLOUDBASE_ENV: "pet-weight-123456",
  });

  expect(env.adminUid).toBe("admin-uid-123");
});
```

- [ ] **Step 2: Run the env test to verify it fails**

Run: `npm run test:run -- src/lib/env.test.ts`
Expected: FAIL because `adminUid` is missing from the parsed env object.

- [ ] **Step 3: Add admin UID parsing**

```ts
export type RawEnv = {
  VITE_ADMIN_UID?: string;
  VITE_CLOUDBASE_BUCKET?: string;
  VITE_CLOUDBASE_ENV?: string;
};

export type AppEnv = {
  adminUid: string;
  avatarBucket: string;
  cloudbaseEnvId: string;
};

export function readEnv(rawEnv: RawEnv): AppEnv {
  return {
    adminUid: readRequiredEnvValue(rawEnv.VITE_ADMIN_UID, "VITE_ADMIN_UID"),
    avatarBucket: readAvatarBucket(rawEnv.VITE_CLOUDBASE_BUCKET),
    cloudbaseEnvId: readRequiredEnvValue(
      rawEnv.VITE_CLOUDBASE_ENV,
      "VITE_CLOUDBASE_ENV",
    ),
  };
}
```

- [ ] **Step 4: Update the env example**

```env
VITE_CLOUDBASE_ENV=your-cloudbase-env-id
VITE_CLOUDBASE_BUCKET=your-existing-cloudbase-bucket-name
VITE_ADMIN_UID=your-cloudbase-admin-uid
```

- [ ] **Step 5: Run the env test to verify it passes**

Run: `npm run test:run -- src/lib/env.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add .env.example src/lib/env.ts src/lib/env.test.ts
git commit -m "feat: add admin auth env configuration"
```

### Task 2: Add CloudBase phone auth helpers

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/cloudbase.ts`
- Test: `/Users/bytedance/Documents/codex_projects/personal_tools/src/lib/env.test.ts`

- [ ] **Step 1: Add a thin auth helper test seam**

```ts
export type CloudbaseUserSnapshot = {
  uid: string | null;
};
```

This task does not need a dedicated unit test yet; it sets up the seam consumed by the auth hook in Task 3.

- [ ] **Step 2: Add current-user, login, and logout helpers**

```ts
export async function getCurrentCloudbaseUserUid() {
  const user = await getCloudbaseApp().auth.getCurrentUser();

  return user?.uid ?? null;
}

export async function requestPhoneVerification(phoneNumber: string) {
  return getCloudbaseApp().auth.getVerification({
    phone_number: phoneNumber,
  } as never);
}

export async function signInWithPhoneCode(phoneNumber: string, verificationCode: string) {
  return getCloudbaseApp().auth.signInWithSms({
    phoneNum: phoneNumber,
    verificationCode,
  });
}

export async function signOutCloudbaseUser() {
  await getCloudbaseApp().auth.signOut();
}
```

- [ ] **Step 3: Keep anonymous read access separate from admin login**

```ts
export async function ensureCloudbaseReadSession() {
  if (getCloudbaseApp().auth.currentUser != null) {
    return;
  }

  await getCloudbaseApp()
    .auth({ persistence: "local" })
    .signInAnonymously({});
}
```

- [ ] **Step 4: Run type-checking**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/cloudbase.ts
git commit -m "feat: add cloudbase phone auth helpers"
```

### Task 3: Add admin auth state management

**Files:**
- Create: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/auth/use-admin-auth.ts`
- Create: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/auth/components/admin-auth-panel.test.tsx`

- [ ] **Step 1: Write a failing auth panel test for guest mode**

```tsx
it("shows the admin login entry in guest mode", () => {
  render(
    <AdminAuthPanel
      authState={{
        currentUid: null,
        isAdmin: false,
        isLoading: false,
        status: "guest",
      }}
      onRequestCode={vi.fn()}
      onSignIn={vi.fn()}
      onSignOut={vi.fn()}
    />,
  );

  expect(screen.getByRole("heading", { name: "管理员登录" })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run the auth panel test to verify it fails**

Run: `npm run test:run -- src/features/auth/components/admin-auth-panel.test.tsx`
Expected: FAIL because the component does not exist.

- [ ] **Step 3: Create the admin auth hook**

```ts
export type AdminAuthState = {
  currentUid: string | null;
  isAdmin: boolean;
  isLoading: boolean;
  status: "guest" | "admin" | "non_admin";
};

export function useAdminAuth() {
  const [state, setState] = useState<AdminAuthState>({
    currentUid: null,
    isAdmin: false,
    isLoading: true,
    status: "guest",
  });

  // load current user, compare against VITE_ADMIN_UID, expose requestCode/signIn/signOut
}
```

- [ ] **Step 4: Create a mobile-friendly auth panel**

```tsx
export function AdminAuthPanel({ authState, onRequestCode, onSignIn, onSignOut }: Props) {
  if (authState.isAdmin) {
    return (
      <section aria-label="管理员状态">
        <h2>管理员已登录</h2>
        <Button onClick={onSignOut}>退出登录</Button>
      </section>
    );
  }

  return (
    <section aria-label="管理员登录">
      <h2>管理员登录</h2>
      <p>家人默认只读，管理员登录后才能记录和编辑。</p>
    </section>
  );
}
```

- [ ] **Step 5: Run the auth panel test to verify it passes**

Run: `npm run test:run -- src/features/auth/components/admin-auth-panel.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/features/auth/use-admin-auth.ts src/features/auth/components/admin-auth-panel.tsx src/features/auth/components/admin-auth-panel.test.tsx
git commit -m "feat: add admin auth state and panel"
```

### Task 4: Gate write surfaces in the dashboard

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/dashboard-page.tsx`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/App.test.tsx`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/records/components/record-form.test.tsx`

- [ ] **Step 1: Write a failing app test for the default read-only mode**

```tsx
it("hides write actions for visitors", () => {
  render(<App />);

  expect(screen.queryByRole("button", { name: "添加宠物" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "保存记录" })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run the app test to verify it fails**

Run: `npm run test:run -- src/App.test.tsx`
Expected: FAIL because the current dashboard always renders write actions.

- [ ] **Step 3: Wire auth state into the dashboard**

```tsx
const auth = useAdminAuth();

<AdminAuthPanel
  authState={auth.state}
  onRequestCode={auth.requestCode}
  onSignIn={auth.signIn}
  onSignOut={auth.signOut}
/>

{auth.state.isAdmin ? (
  <section className="dashboard-control-row" aria-label="宠物操作">
    ...
  </section>
) : null}

{auth.state.isAdmin ? (
  <div className="dashboard-workspace__secondary">
    <RecordForm ... />
  </div>
) : null}
```

- [ ] **Step 4: Add a visitor hint near the read-only content**

```tsx
{!auth.state.isAdmin ? (
  <StateMessage
    title="当前为只读模式"
    description="家人可以查看全部记录，只有管理员登录后才能新增或修改数据。"
    tone="default"
  />
) : null}
```

- [ ] **Step 5: Run the focused tests**

Run: `npm run test:run -- src/App.test.tsx src/features/records/components/record-form.test.tsx src/features/auth/components/admin-auth-panel.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/App.test.tsx src/features/dashboard/dashboard-page.tsx src/features/records/components/record-form.test.tsx src/features/auth/components/admin-auth-panel.tsx
git commit -m "feat: gate dashboard write actions behind admin auth"
```

### Task 5: Enforce admin-only writes in the data layer

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/use-dashboard-data.ts`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/dashboard/use-dashboard-data.test.ts`

- [ ] **Step 1: Write the failing data-layer test**

```ts
it("rejects write attempts when the caller is not an admin", async () => {
  const { result } = renderHook(() =>
    useDashboardData({
      client,
      isAdmin: false,
      pets: fixtures.pets,
      records: fixtures.records,
    }),
  );

  await expect(
    result.current.createRecord({
      petId: fixtures.pets[0].id,
      recordedOn: "2026-04-05",
      weight: 4.2,
    }),
  ).rejects.toThrow("当前账号没有编辑权限。");
});
```

- [ ] **Step 2: Run the data-layer test to verify it fails**

Run: `npm run test:run -- src/features/dashboard/use-dashboard-data.test.ts`
Expected: FAIL because `useDashboardData` does not know about admin state.

- [ ] **Step 3: Add `isAdmin` to the hook options and guard writes**

```ts
type UseDashboardDataOptions = {
  client?: DashboardDataClient;
  isAdmin?: boolean;
  isLoading?: boolean;
  pets?: Pet[];
  records?: WeightRecord[];
};

function assertCanWrite(isAdmin: boolean) {
  if (!isAdmin) {
    throw new Error("当前账号没有编辑权限。");
  }
}
```

- [ ] **Step 4: Apply the guard before every write path**

```ts
const canWrite = options.isAdmin ?? !remoteDisabled;

assertCanWrite(canWrite);
```

- [ ] **Step 5: Run the data-layer test to verify it passes**

Run: `npm run test:run -- src/features/dashboard/use-dashboard-data.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/features/dashboard/use-dashboard-data.ts src/features/dashboard/use-dashboard-data.test.ts
git commit -m "feat: enforce admin-only dashboard writes"
```

### Task 6: Rework the layout for mobile-first usage

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/index.css`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/records/components/record-form.tsx`
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/src/features/pets/components/pet-form-dialog.tsx`

- [ ] **Step 1: Add a failing visual/layout-oriented test where practical**

```tsx
it("does not render the record form for guests on the dashboard", () => {
  render(<DashboardPage pets={pets} records={records} isLoading={false} />);

  expect(screen.queryByRole("form", { name: "快速记录表单" })).not.toBeInTheDocument();
});
```

If an existing test already covers this behavior, reuse it instead of adding a duplicate.

- [ ] **Step 2: Refactor the mobile layout CSS**

```css
.dashboard-workspace {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}

.dashboard-control-row__actions {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: 1fr;
}

@media (min-width: 900px) {
  .dashboard-workspace {
    align-items: start;
    grid-template-columns: minmax(0, 1.7fr) minmax(18rem, 1fr);
  }
}
```

- [ ] **Step 3: Tighten copy and spacing for phone usage**

```tsx
<p className="record-form__description">
  登录为管理员后，记录会立刻同步到家庭看板。
</p>
```

- [ ] **Step 4: Run the focused component tests**

Run: `npm run test:run -- src/App.test.tsx src/features/records/components/record-form.test.tsx src/features/pets/components/pet-form-dialog.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/index.css src/features/records/components/record-form.tsx src/features/pets/components/pet-form-dialog.tsx
git commit -m "feat: optimize dashboard layout for mobile-first admin flow"
```

### Task 7: Update documentation and final verification

**Files:**
- Modify: `/Users/bytedance/Documents/codex_projects/personal_tools/README.md`

- [ ] **Step 1: Document the admin setup flow**

```md
## Admin setup

1. Enable phone login in CloudBase
2. Log in once as the admin
3. Copy the resulting CloudBase user uid
4. Set `VITE_ADMIN_UID`
5. Update database and storage rules so only that uid can write
```

- [ ] **Step 2: Document the visitor/admin behavior**

```md
- Visitors can read the dashboard without logging in
- Only the configured admin uid can create pets, edit pets, upload avatars, and record weights
- The UI is optimized for mobile-first household viewing
```

- [ ] **Step 3: Run the full verification suite**

Run: `npm run test:run`
Expected: PASS with the existing non-failing Recharts width warnings still tolerated

Run: `npm run lint`
Expected: PASS

Run: `npm run build`
Expected: PASS, possibly with the existing chunk-size warning

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: explain admin auth and mobile-first usage"
```

## Self-Review

- Spec coverage: the plan covers admin phone login, visitor/admin mode split, mobile-first UI changes, CloudBase env changes, data-layer protection, and docs updates.
- Placeholder scan: no `TODO`, `TBD`, or “handle appropriately” placeholders remain; each task names files, commands, and expected outcomes.
- Type consistency: the same `VITE_ADMIN_UID`, `isAdmin`, `uid`, and CloudBase auth concepts are used across env, auth hook, dashboard, and data layer tasks.
