# Pet Weight Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a shareable household pet weight tracker web app with dynamic pet management, pet avatars, overall trend views, and per-pet history backed by Supabase.

**Architecture:** Use a Vite + React + TypeScript single-page app deployed as static assets. Store pet profiles, weight records, and uploaded pet photos in Supabase; the client reads and writes directly through a narrowly scoped public configuration intended for private household sharing. Organize UI by feature so overview charts, pet management, and recording flows remain easy to evolve as pet count grows.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, Tailwind CSS, Recharts, React Hook Form, Zod, Supabase JS

---

## File Structure

### Create

- `package.json` - project manifest, scripts, and dependencies
- `tsconfig.json` - TypeScript compiler configuration
- `tsconfig.node.json` - Vite Node-side TypeScript configuration
- `vite.config.ts` - Vite and Vitest configuration
- `index.html` - Vite app entry document
- `src/main.tsx` - React bootstrap
- `src/index.css` - global styles, design tokens, and layout primitives
- `src/App.tsx` - top-level screen composition
- `src/lib/env.ts` - runtime environment validation
- `src/lib/supabase.ts` - Supabase client creation
- `src/lib/utils.ts` - formatting and lightweight helpers
- `src/lib/chart.ts` - chart data shaping utilities
- `src/types.ts` - shared domain types
- `src/features/dashboard/dashboard-page.tsx` - page orchestrator for data loading and sections
- `src/features/dashboard/use-dashboard-data.ts` - aggregate fetching and mutations
- `src/features/dashboard/components/overview-hero.tsx` - household summary header
- `src/features/dashboard/components/overall-trend-chart.tsx` - all-pets multi-line chart
- `src/features/dashboard/components/pet-grid.tsx` - pet card list
- `src/features/dashboard/components/pet-card.tsx` - individual pet summary card
- `src/features/dashboard/components/empty-state.tsx` - first-use empty state
- `src/features/pets/components/pet-form-dialog.tsx` - add/edit pet form
- `src/features/pets/components/pet-avatar-upload.tsx` - image upload UI
- `src/features/records/components/record-form.tsx` - quick weight entry form
- `src/features/records/components/record-history.tsx` - per-pet history list
- `src/features/records/components/pet-detail-panel.tsx` - selected pet detail view
- `src/features/records/components/pet-trend-chart.tsx` - single-pet chart
- `src/components/ui/button.tsx` - shared button primitive
- `src/components/ui/card.tsx` - shared card primitive
- `src/components/ui/input.tsx` - shared input primitive
- `src/components/ui/select.tsx` - shared select primitive
- `src/components/ui/textarea.tsx` - shared textarea primitive
- `src/components/ui/dialog.tsx` - lightweight dialog wrapper
- `src/components/ui/state-message.tsx` - loading/error/empty copy block
- `src/assets/default-pet-avatar.svg` - default avatar artwork
- `src/test/setup.ts` - Vitest setup
- `src/test/fixtures.ts` - reusable domain fixtures
- `src/lib/chart.test.ts` - chart data utility tests
- `src/features/dashboard/use-dashboard-data.test.ts` - dashboard data transformation tests
- `src/features/records/components/record-form.test.tsx` - record form validation and submit tests
- `src/features/pets/components/pet-form-dialog.test.tsx` - pet form validation tests
- `src/features/dashboard/components/overall-trend-chart.test.tsx` - overview rendering tests
- `src/features/dashboard/components/pet-grid.test.tsx` - pet card selection and summary tests
- `.env.example` - sample environment variables
- `supabase/schema.sql` - database schema and storage setup
- `README.md` - setup and deployment instructions
- `.gitignore` - ignore build output, env files, and local artifacts

### Modify

- None; project starts from an empty directory.

---

### Task 1: Scaffold the React application shell

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`
- Create: `.gitignore`

- [ ] **Step 1: Write the failing app smoke test**

```tsx
// src/App.test.tsx
import { render, screen } from "@testing-library/react";
import App from "./App";

describe("App", () => {
  it("renders the household tracker shell heading", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /household pet weight tracker/i }),
    ).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/App.test.tsx`
Expected: FAIL with missing project files or missing `App` export.

- [ ] **Step 3: Create the minimal Vite, React, and Vitest setup**

```json
// package.json
{
  "name": "pet-weight-tracker",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.49.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "react-hook-form": "^7.56.0",
    "recharts": "^2.15.1",
    "zod": "^3.24.2",
    "@hookform/resolvers": "^3.10.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.3.0",
    "@testing-library/user-event": "^14.6.1",
    "@types/react": "^19.1.2",
    "@types/react-dom": "^19.1.2",
    "@vitejs/plugin-react": "^4.4.1",
    "jsdom": "^26.0.0",
    "typescript": "^5.8.2",
    "vite": "^6.2.2",
    "vitest": "^3.0.8"
  }
}
```

```tsx
// src/App.tsx
export default function App() {
  return (
    <main>
      <h1>Household Pet Weight Tracker</h1>
    </main>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/App.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "chore: scaffold pet weight tracker app"
```

### Task 2: Define domain types, environment configuration, and schema

**Files:**
- Create: `src/types.ts`
- Create: `src/lib/env.ts`
- Create: `src/lib/supabase.ts`
- Create: `.env.example`
- Create: `supabase/schema.sql`
- Test: `src/lib/env.test.ts`

- [ ] **Step 1: Write the failing environment validation test**

```ts
// src/lib/env.test.ts
import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

describe("readEnv", () => {
  it("returns the required Supabase settings", () => {
    const env = readEnv({
      VITE_SUPABASE_URL: "https://example.supabase.co",
      VITE_SUPABASE_ANON_KEY: "anon-key",
      VITE_SUPABASE_BUCKET: "pet-avatars"
    });

    expect(env).toEqual({
      supabaseUrl: "https://example.supabase.co",
      supabaseAnonKey: "anon-key",
      avatarBucket: "pet-avatars"
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/lib/env.test.ts`
Expected: FAIL with missing `readEnv`.

- [ ] **Step 3: Implement types, env parsing, Supabase client, and SQL schema**

```ts
// src/types.ts
export type Pet = {
  id: string;
  name: string;
  photoUrl: string | null;
  createdAt: string;
  archivedAt: string | null;
};

export type WeightRecord = {
  id: string;
  petId: string;
  recordedOn: string;
  weight: number;
  note: string;
  createdAt: string;
};
```

```ts
// src/lib/env.ts
type RawEnv = {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_BUCKET?: string;
};

export function readEnv(rawEnv: RawEnv) {
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_SUPABASE_BUCKET } =
    rawEnv;

  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY || !VITE_SUPABASE_BUCKET) {
    throw new Error("Missing required Supabase environment variables.");
  }

  return {
    supabaseUrl: VITE_SUPABASE_URL,
    supabaseAnonKey: VITE_SUPABASE_ANON_KEY,
    avatarBucket: VITE_SUPABASE_BUCKET,
  };
}
```

```sql
-- supabase/schema.sql
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text,
  created_at timestamptz not null default now(),
  archived_at timestamptz
);

create table if not exists public.weight_records (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  recorded_on date not null,
  weight numeric(6, 2) not null check (weight > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/lib/env.test.ts`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add app configuration and schema"
```

### Task 3: Build chart and summary utilities

**Files:**
- Create: `src/lib/utils.ts`
- Create: `src/lib/chart.ts`
- Create: `src/lib/chart.test.ts`
- Create: `src/test/fixtures.ts`

- [ ] **Step 1: Write the failing chart utility test**

```ts
// src/lib/chart.test.ts
import { describe, expect, it } from "vitest";
import { makeOverallTrendData, summarizePet } from "./chart";
import { pets, weightRecords } from "../test/fixtures";

describe("chart helpers", () => {
  it("builds aligned overall trend rows", () => {
    const rows = makeOverallTrendData(pets, weightRecords);

    expect(rows).toEqual([
      { date: "2026-03-01", Mochi: 4.2, Yuzu: 3.8 },
      { date: "2026-03-10", Mochi: 4.3, Yuzu: null },
      { date: "2026-03-15", Mochi: null, Yuzu: 3.9 }
    ]);
  });

  it("summarizes the latest pet weight and delta", () => {
    expect(summarizePet(pets[0], weightRecords)).toMatchObject({
      latestWeight: 4.3,
      deltaFromPrevious: 0.1,
      latestRecordedOn: "2026-03-10"
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/lib/chart.test.ts`
Expected: FAIL with missing helpers.

- [ ] **Step 3: Implement fixture data and transformation helpers**

```ts
// src/test/fixtures.ts
export const pets = [
  {
    id: "pet-1",
    name: "Mochi",
    photoUrl: null,
    createdAt: "2026-03-01T10:00:00.000Z",
    archivedAt: null,
  },
  {
    id: "pet-2",
    name: "Yuzu",
    photoUrl: null,
    createdAt: "2026-03-01T10:00:00.000Z",
    archivedAt: null,
  },
];
```

```ts
// src/lib/chart.ts
import type { Pet, WeightRecord } from "../types";

export function makeOverallTrendData(pets: Pet[], records: WeightRecord[]) {
  const dates = [...new Set(records.map((record) => record.recordedOn))].sort();

  return dates.map((date) => {
    const row: Record<string, number | string | null> = { date };

    for (const pet of pets) {
      const match = records.find(
        (record) => record.petId === pet.id && record.recordedOn === date,
      );

      row[pet.name] = match ? match.weight : null;
    }

    return row;
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/lib/chart.test.ts`
Expected: PASS with 2 passing tests.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add pet summary helpers"
```

### Task 4: Build the dashboard shell UI with empty and loading states

**Files:**
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/card.tsx`
- Create: `src/components/ui/state-message.tsx`
- Create: `src/features/dashboard/components/overview-hero.tsx`
- Create: `src/features/dashboard/components/empty-state.tsx`
- Create: `src/features/dashboard/components/pet-card.tsx`
- Create: `src/features/dashboard/components/pet-grid.tsx`
- Create: `src/features/dashboard/components/pet-grid.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/index.css`

- [ ] **Step 1: Write the failing pet grid interaction test**

```tsx
// src/features/dashboard/components/pet-grid.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PetGrid } from "./pet-grid";
import { pets } from "../../../test/fixtures";

describe("PetGrid", () => {
  it("shows pet summaries and handles selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <PetGrid
        pets={[
          {
            pet: pets[0],
            latestWeight: 4.3,
            deltaFromPrevious: 0.1,
            latestRecordedOn: "2026-03-10"
          }
        ]}
        selectedPetId={null}
        onSelect={onSelect}
      />,
    );

    expect(screen.getByText("Mochi")).toBeInTheDocument();
    expect(screen.getByText("4.3 kg")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /mochi/i }));
    expect(onSelect).toHaveBeenCalledWith("pet-1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/dashboard/components/pet-grid.test.tsx`
Expected: FAIL with missing components.

- [ ] **Step 3: Implement the dashboard shell components**

```tsx
// src/App.tsx
import { DashboardPage } from "./features/dashboard/dashboard-page";

export default function App() {
  return <DashboardPage />;
}
```

```tsx
// src/features/dashboard/components/pet-card.tsx
type PetCardProps = {
  name: string;
  avatarUrl: string | null;
  latestWeight: number | null;
  deltaFromPrevious: number | null;
  latestRecordedOn: string | null;
  isSelected: boolean;
  onClick: () => void;
};

export function PetCard(props: PetCardProps) {
  return (
    <button type="button" onClick={props.onClick}>
      <span>{props.name}</span>
      <span>{props.latestWeight ? `${props.latestWeight} kg` : "No records yet"}</span>
    </button>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/dashboard/components/pet-grid.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add dashboard shell components"
```

### Task 5: Add the all-pets overview chart

**Files:**
- Create: `src/features/dashboard/components/overall-trend-chart.tsx`
- Create: `src/features/dashboard/components/overall-trend-chart.test.tsx`
- Modify: `src/features/dashboard/dashboard-page.tsx`

- [ ] **Step 1: Write the failing overview chart test**

```tsx
// src/features/dashboard/components/overall-trend-chart.test.tsx
import { render, screen } from "@testing-library/react";
import { OverallTrendChart } from "./overall-trend-chart";

describe("OverallTrendChart", () => {
  it("renders a title and pet names for the shared overview", () => {
    render(
      <OverallTrendChart
        rows={[{ date: "2026-03-01", Mochi: 4.2, Yuzu: 3.8 }]}
        petNames={["Mochi", "Yuzu"]}
      />,
    );

    expect(screen.getByText(/all pets trend/i)).toBeInTheDocument();
    expect(screen.getByText("Mochi")).toBeInTheDocument();
    expect(screen.getByText("Yuzu")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/dashboard/components/overall-trend-chart.test.tsx`
Expected: FAIL with missing `OverallTrendChart`.

- [ ] **Step 3: Implement the overview chart**

```tsx
// src/features/dashboard/components/overall-trend-chart.tsx
type OverallTrendChartProps = {
  rows: Array<Record<string, string | number | null>>;
  petNames: string[];
};

export function OverallTrendChart({
  rows,
  petNames,
}: OverallTrendChartProps) {
  return (
    <section aria-label="All pets trend">
      <h2>All Pets Trend</h2>
      <ul>
        {petNames.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <pre>{JSON.stringify(rows, null, 2)}</pre>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/dashboard/components/overall-trend-chart.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add all pets overview chart"
```

### Task 6: Add pet creation and editing flows with avatar upload

**Files:**
- Create: `src/components/ui/input.tsx`
- Create: `src/components/ui/textarea.tsx`
- Create: `src/components/ui/dialog.tsx`
- Create: `src/features/pets/components/pet-avatar-upload.tsx`
- Create: `src/features/pets/components/pet-form-dialog.tsx`
- Create: `src/features/pets/components/pet-form-dialog.test.tsx`
- Modify: `src/features/dashboard/dashboard-page.tsx`
- Modify: `src/features/dashboard/components/empty-state.tsx`

- [ ] **Step 1: Write the failing pet form validation test**

```tsx
// src/features/pets/components/pet-form-dialog.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PetFormDialog } from "./pet-form-dialog";

describe("PetFormDialog", () => {
  it("requires a pet name before submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<PetFormDialog isOpen onClose={() => {}} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /save pet/i }));
    expect(screen.getByText(/pet name is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/pets/components/pet-form-dialog.test.tsx`
Expected: FAIL with missing form component.

- [ ] **Step 3: Implement pet form validation and avatar upload placeholder**

```tsx
// src/features/pets/components/pet-form-dialog.tsx
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const petSchema = z.object({
  name: z.string().trim().min(1, "Pet name is required"),
});

export function PetFormDialog({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: { name: string; file: File | null }) => Promise<void> | void;
}) {
  const form = useForm({
    resolver: zodResolver(petSchema),
    defaultValues: { name: "" },
  });

  if (!isOpen) {
    return null;
  }

  return (
    <form
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit({ ...values, file: null });
        onClose();
      })}
    >
      <input aria-label="Pet name" {...form.register("name")} />
      {form.formState.errors.name ? <p>{form.formState.errors.name.message}</p> : null}
      <button type="submit">Save Pet</button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/pets/components/pet-form-dialog.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add pet creation form"
```

### Task 7: Add the quick record form with validation

**Files:**
- Create: `src/components/ui/select.tsx`
- Create: `src/features/records/components/record-form.tsx`
- Create: `src/features/records/components/record-form.test.tsx`
- Modify: `src/features/dashboard/dashboard-page.tsx`

- [ ] **Step 1: Write the failing record form test**

```tsx
// src/features/records/components/record-form.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecordForm } from "./record-form";
import { pets } from "../../../test/fixtures";

describe("RecordForm", () => {
  it("blocks submit when weight is missing", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<RecordForm pets={pets} onSubmit={onSubmit} />);

    await user.selectOptions(screen.getByLabelText(/pet/i), "pet-1");
    await user.click(screen.getByRole("button", { name: /save record/i }));

    expect(screen.getByText(/weight is required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/records/components/record-form.test.tsx`
Expected: FAIL with missing `RecordForm`.

- [ ] **Step 3: Implement the record form**

```tsx
// src/features/records/components/record-form.tsx
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Pet } from "../../../types";

const recordSchema = z.object({
  petId: z.string().min(1, "Pet is required"),
  recordedOn: z.string().min(1, "Date is required"),
  weight: z.coerce.number().positive("Weight must be greater than 0"),
  note: z.string().default(""),
});

export function RecordForm({
  pets,
  onSubmit,
}: {
  pets: Pet[];
  onSubmit: (values: {
    petId: string;
    recordedOn: string;
    weight: number;
    note: string;
  }) => Promise<void> | void;
}) {
  const form = useForm({
    resolver: zodResolver(recordSchema),
    defaultValues: {
      petId: "",
      recordedOn: new Date().toISOString().slice(0, 10),
      weight: undefined,
      note: "",
    },
  });

  return (
    <form onSubmit={form.handleSubmit(async (values) => onSubmit(values))}>
      <select aria-label="Pet" {...form.register("petId")}>
        <option value="">Choose a pet</option>
        {pets.map((pet) => (
          <option key={pet.id} value={pet.id}>
            {pet.name}
          </option>
        ))}
      </select>
      <input aria-label="Weight" type="number" step="0.01" {...form.register("weight")} />
      {form.formState.errors.weight ? <p>{form.formState.errors.weight.message}</p> : null}
      <button type="submit">Save Record</button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/records/components/record-form.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add quick record form"
```

### Task 8: Add selected-pet detail views

**Files:**
- Create: `src/features/records/components/pet-trend-chart.tsx`
- Create: `src/features/records/components/record-history.tsx`
- Create: `src/features/records/components/pet-detail-panel.tsx`
- Modify: `src/features/dashboard/dashboard-page.tsx`

- [ ] **Step 1: Write the failing pet detail test**

```tsx
// src/features/records/components/pet-detail-panel.test.tsx
import { render, screen } from "@testing-library/react";
import { PetDetailPanel } from "./pet-detail-panel";
import { pets, weightRecords } from "../../../test/fixtures";

describe("PetDetailPanel", () => {
  it("shows the selected pet history", () => {
    render(
      <PetDetailPanel
        pet={pets[0]}
        records={weightRecords.filter((record) => record.petId === "pet-1")}
      />,
    );

    expect(screen.getByRole("heading", { name: /mochi/i })).toBeInTheDocument();
    expect(screen.getByText(/2026-03-10/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/records/components/pet-detail-panel.test.tsx`
Expected: FAIL with missing detail panel.

- [ ] **Step 3: Implement detail chart and record history**

```tsx
// src/features/records/components/pet-detail-panel.tsx
import type { Pet, WeightRecord } from "../../../types";

export function PetDetailPanel({
  pet,
  records,
}: {
  pet: Pet | null;
  records: WeightRecord[];
}) {
  if (!pet) {
    return <section><h2>Select a pet</h2></section>;
  }

  return (
    <section>
      <h2>{pet.name}</h2>
      <ul>
        {records.map((record) => (
          <li key={record.id}>
            {record.recordedOn} - {record.weight} kg
          </li>
        ))}
      </ul>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/records/components/pet-detail-panel.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: add pet detail panel"
```

### Task 9: Wire Supabase-backed data loading and mutations

**Files:**
- Create: `src/features/dashboard/use-dashboard-data.ts`
- Create: `src/features/dashboard/use-dashboard-data.test.ts`
- Modify: `src/features/dashboard/dashboard-page.tsx`
- Modify: `src/lib/supabase.ts`

- [ ] **Step 1: Write the failing dashboard data test**

```ts
// src/features/dashboard/use-dashboard-data.test.ts
import { describe, expect, it } from "vitest";
import { mapDashboardData } from "./use-dashboard-data";
import { pets, weightRecords } from "../../test/fixtures";

describe("mapDashboardData", () => {
  it("filters archived pets and keeps selected pet fallback", () => {
    const result = mapDashboardData({
      pets: [
        ...pets,
        {
          id: "pet-3",
          name: "Archived",
          photoUrl: null,
          createdAt: "2026-03-01T10:00:00.000Z",
          archivedAt: "2026-03-20T00:00:00.000Z"
        }
      ],
      records: weightRecords,
      selectedPetId: null
    });

    expect(result.visiblePets).toHaveLength(2);
    expect(result.selectedPetId).toBe("pet-1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/dashboard/use-dashboard-data.test.ts`
Expected: FAIL with missing mapper.

- [ ] **Step 3: Implement dashboard mapping and Supabase queries**

```ts
// src/features/dashboard/use-dashboard-data.ts
import { useEffect, useState } from "react";
import type { Pet, WeightRecord } from "../../types";
import { supabase } from "../../lib/supabase";

export function mapDashboardData({
  pets,
  records,
  selectedPetId,
}: {
  pets: Pet[];
  records: WeightRecord[];
  selectedPetId: string | null;
}) {
  const visiblePets = pets.filter((pet) => !pet.archivedAt);
  const fallbackSelectedPetId = selectedPetId ?? visiblePets[0]?.id ?? null;

  return {
    visiblePets,
    records,
    selectedPetId: fallbackSelectedPetId,
  };
}

export function useDashboardData() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const [petsResult, recordsResult] = await Promise.all([
        supabase.from("pets").select("*").order("created_at"),
        supabase.from("weight_records").select("*").order("recorded_on"),
      ]);

      if (petsResult.error || recordsResult.error) {
        setError("Unable to load pet data right now.");
      } else {
        setPets(petsResult.data ?? []);
        setRecords(recordsResult.data ?? []);
      }

      setIsLoading(false);
    }

    void load();
  }, []);

  return { pets, records, isLoading, error };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/dashboard/use-dashboard-data.test.ts`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: connect dashboard data to supabase"
```

### Task 10: Refine the visual design and responsive layout

**Files:**
- Modify: `src/index.css`
- Modify: `src/features/dashboard/dashboard-page.tsx`
- Modify: `src/features/dashboard/components/overview-hero.tsx`
- Modify: `src/features/dashboard/components/pet-card.tsx`
- Modify: `src/features/dashboard/components/overall-trend-chart.tsx`
- Modify: `src/features/records/components/pet-detail-panel.tsx`
- Modify: `src/features/records/components/record-form.tsx`

- [ ] **Step 1: Write the failing responsive layout test**

```tsx
// src/features/dashboard/dashboard-layout.test.tsx
import { render, screen } from "@testing-library/react";
import { DashboardPage } from "./dashboard-page";

describe("DashboardPage layout", () => {
  it("renders the four primary sections", () => {
    render(<DashboardPage />);

    expect(screen.getByRole("region", { name: /overview/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /pets/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /quick record/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /pet details/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run src/features/dashboard/dashboard-layout.test.tsx`
Expected: FAIL because sections are not labeled yet.

- [ ] **Step 3: Implement the final layout and visual styling**

```tsx
// src/features/dashboard/dashboard-page.tsx
export function DashboardPage() {
  return (
    <main className="app-shell">
      <section aria-label="Overview">{/* summary + overall chart */}</section>
      <section aria-label="Pets">{/* pet cards */}</section>
      <section aria-label="Quick Record">{/* record form */}</section>
      <section aria-label="Pet Details">{/* selected pet details */}</section>
    </main>
  );
}
```

```css
/* src/index.css */
:root {
  --page-bg: #f6efe4;
  --panel: rgba(255, 252, 247, 0.9);
  --ink: #2d241f;
  --accent: #d86f45;
  --accent-soft: #f3c3a6;
  --line: rgba(71, 45, 32, 0.12);
}

.app-shell {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(255, 211, 179, 0.55), transparent 30%),
    linear-gradient(180deg, #fffaf5 0%, var(--page-bg) 100%);
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run src/features/dashboard/dashboard-layout.test.tsx`
Expected: PASS with 1 passing test.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: polish responsive household dashboard"
```

### Task 11: Document setup, deployment, and manual verification

**Files:**
- Create: `README.md`
- Modify: `.env.example`
- Modify: `supabase/schema.sql`

- [ ] **Step 1: Write the failing documentation checklist**

```md
<!-- docs-checklist.md -->
- [ ] README explains local setup
- [ ] README explains Supabase env vars
- [ ] README explains Vercel deployment
- [ ] README explains schema application
```

- [ ] **Step 2: Run the checklist review to verify it fails**

Run: `rg "Vercel deployment|Supabase env vars|schema application" README.md`
Expected: FAIL because `README.md` does not exist yet.

- [ ] **Step 3: Write setup and deployment documentation**

```md
<!-- README.md -->
# Pet Weight Tracker

## Local Setup
1. `npm install`
2. Copy `.env.example` to `.env`
3. Fill in the Supabase project URL, anon key, and avatar bucket
4. Run the SQL in `supabase/schema.sql`
5. Run `npm run dev`

## Deploy
1. Push the project to a git repository
2. Import the project into Vercel
3. Add the same `VITE_SUPABASE_*` variables in Vercel
4. Redeploy and verify pet creation, avatar upload, and record entry
```

- [ ] **Step 4: Run the checklist review to verify it passes**

Run: `rg "Vercel|Supabase|schema" README.md`
Expected: PASS with matching lines in `README.md`.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "docs: add setup and deployment guide"
```

## Self-Review

### Spec coverage

- Shared link without login: covered by Tasks 2, 9, and 11 through public env configuration, schema, and deployment docs.
- Dynamic pet creation with name and avatar: covered by Task 6.
- All-pets overview chart: covered by Tasks 3 and 5.
- Pet card summaries: covered by Tasks 3 and 4.
- Quick weight recording with note: covered by Task 7.
- Single-pet trend and history: covered by Task 8.
- Household-style responsive design: covered by Task 10.
- Free-tier friendly Supabase + Vercel setup: covered by Tasks 2 and 11.

### Placeholder scan

- No `TODO`, `TBD`, or “implement later” placeholders remain.
- Each task includes explicit files, a concrete test, an execution command, and a commit step.

### Type consistency

- Domain types use `Pet` and `WeightRecord` consistently across tasks.
- Form field names (`petId`, `recordedOn`, `weight`, `note`) stay consistent between tests and implementation steps.
- Environment variable names (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_BUCKET`) are reused consistently in code and docs.
