import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  ensureCloudbaseAnonymousSession,
  getCloudbaseApp,
  removePetAvatar,
  uploadPetAvatar,
  type UploadedPetAvatar,
} from "../../lib/cloudbase";
import type { Pet, WeightRecord } from "../../types";

export type DashboardPetRow = {
  id: string;
  name: string;
  photo_url: string | null;
  created_at: string;
  archived_at: string | null;
};

export type DashboardWeightRecordRow = {
  id: string;
  pet_id: string;
  recorded_on: string;
  weight: number | string;
  note: string | null;
  created_at: string;
};

export type DashboardDataClient = {
  createPet: (input: { name: string; photoUrl: string | null }) => Promise<DashboardPetRow>;
  createWeightRecord: (input: {
    note: string;
    petId: string;
    recordedOn: string;
    weight: number;
  }) => Promise<DashboardWeightRecordRow>;
  listPets: () => Promise<DashboardPetRow[]>;
  listWeightRecords: () => Promise<DashboardWeightRecordRow[]>;
  updatePet: (input: {
    id: string;
    name: string;
    photoUrl: string | null;
  }) => Promise<DashboardPetRow>;
  uploadPetAvatar: (file: File) => Promise<UploadedPetAvatar>;
  removePetAvatar: (path: string) => Promise<void>;
};

type UseDashboardDataOptions = {
  pets?: Pet[];
  records?: WeightRecord[];
  isLoading?: boolean;
  isAdmin?: boolean;
  client?: DashboardDataClient;
};

type UseDashboardDataResult = {
  createPet: (input: { avatarFile: File | null; name: string }) => Promise<Pet>;
  createRecord: (input: {
    note?: string;
    petId: string;
    recordedOn: string;
    weight: number;
  }) => Promise<WeightRecord>;
  errorMessage: string | null;
  isLoading: boolean;
  pets: Pet[];
  records: WeightRecord[];
  updatePet: (input: {
    avatarFile: File | null;
    currentPhotoUrl: string | null;
    id: string;
    name: string;
  }) => Promise<Pet>;
};

const defaultDashboardDataClient: DashboardDataClient = {
  async createPet({ name, photoUrl }) {
    await ensureCloudbaseAnonymousSession();

    const createdAt = new Date().toISOString();
    const database = getCloudbaseApp().database();
    const createResult = await database.collection("pets").add({
      archived_at: null,
      created_at: createdAt,
      name,
      photo_url: photoUrl,
    });
    const createdPetResult = await database.collection("pets").doc(createResult.id).get();
    const createdPet = createdPetResult.data[0];

    if (createdPet == null) {
      throw new Error("新宠物创建成功后未返回数据。");
    }

    return {
      archived_at: createdPet.archived_at ?? null,
      created_at: createdPet.created_at ?? createdAt,
      id: createdPet._id,
      name: createdPet.name,
      photo_url: createdPet.photo_url ?? null,
    } satisfies DashboardPetRow;
  },
  async createWeightRecord({ note, petId, recordedOn, weight }) {
    await ensureCloudbaseAnonymousSession();

    const createdAt = new Date().toISOString();
    const database = getCloudbaseApp().database();
    const createResult = await database.collection("weight_records").add({
      created_at: createdAt,
      note,
      pet_id: petId,
      recorded_on: recordedOn,
      weight,
    });
    const createdRecordResult = await database
      .collection("weight_records")
      .doc(createResult.id)
      .get();
    const createdRecord = createdRecordResult.data[0];

    if (createdRecord == null) {
      throw new Error("新记录创建成功后未返回数据。");
    }

    return {
      created_at: createdRecord.created_at ?? createdAt,
      id: createdRecord._id,
      note: createdRecord.note ?? null,
      pet_id: createdRecord.pet_id,
      recorded_on: createdRecord.recorded_on,
      weight: createdRecord.weight,
    } satisfies DashboardWeightRecordRow;
  },
  async listPets() {
    await ensureCloudbaseAnonymousSession();

    const { data } = await getCloudbaseApp()
      .database()
      .collection("pets")
      .where({
        archived_at: null,
      })
      .orderBy("created_at", "asc")
      .orderBy("_id", "asc")
      .get();

    return data.map(
      (pet): DashboardPetRow => ({
        archived_at: pet.archived_at ?? null,
        created_at: pet.created_at,
        id: pet._id,
        name: pet.name,
        photo_url: pet.photo_url ?? null,
      }),
    );
  },
  async listWeightRecords() {
    await ensureCloudbaseAnonymousSession();

    const { data } = await getCloudbaseApp()
      .database()
      .collection("weight_records")
      .orderBy("recorded_on", "asc")
      .orderBy("created_at", "asc")
      .orderBy("_id", "asc")
      .get();

    return data.map(
      (record): DashboardWeightRecordRow => ({
        created_at: record.created_at,
        id: record._id,
        note: record.note ?? null,
        pet_id: record.pet_id,
        recorded_on: record.recorded_on,
        weight: record.weight,
      }),
    );
  },
  async updatePet({ id, name, photoUrl }) {
    await ensureCloudbaseAnonymousSession();

    const database = getCloudbaseApp().database();
    await database.collection("pets").doc(id).update({
      name,
      photo_url: photoUrl,
    });
    const updatedPetResult = await database.collection("pets").doc(id).get();
    const updatedPet = updatedPetResult.data[0];

    if (updatedPet == null) {
      throw new Error("宠物更新后未返回数据。");
    }

    return {
      archived_at: updatedPet.archived_at ?? null,
      created_at: updatedPet.created_at,
      id: updatedPet._id,
      name: updatedPet.name,
      photo_url: updatedPet.photo_url ?? null,
    } satisfies DashboardPetRow;
  },
  removePetAvatar,
  uploadPetAvatar,
};

export function mapPetRow(row: DashboardPetRow): Pet {
  return {
    archivedAt: row.archived_at,
    createdAt: row.created_at,
    id: row.id,
    name: row.name,
    photoUrl: row.photo_url,
  };
}

export function mapWeightRecordRow(row: DashboardWeightRecordRow): WeightRecord {
  return {
    createdAt: row.created_at,
    id: row.id,
    note: row.note ?? "",
    petId: row.pet_id,
    recordedOn: row.recorded_on,
    weight: typeof row.weight === "number" ? row.weight : Number(row.weight),
  };
}

function buildLocalEntityId(prefix: string, label: string) {
  const normalizedLabel = label.trim().toLowerCase().replace(/\s+/g, "-") || "item";
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return `local-${prefix}-${normalizedLabel}-${uniqueSuffix}`;
}

function buildLocalRecordCreatedAt(sequence: number) {
  const sequenceSuffix = Math.min(sequence, 999).toString().padStart(3, "0");

  return `9999-12-31T23:59:59.${sequenceSuffix}Z`;
}

function normalizeRecordNote(note: string) {
  return note.trim();
}

function getRecordReconciliationKey({
  note,
  petId,
  recordedOn,
  weight,
}: Pick<WeightRecord, "note" | "petId" | "recordedOn" | "weight">) {
  const normalizedNote = normalizeRecordNote(note);

  return `${petId}::${recordedOn}::${weight}::${normalizedNote}`;
}

function compareFallbackReconciliationCandidates(
  left: WeightRecord,
  right: WeightRecord,
  incomingRecord: WeightRecord,
) {
  const leftWeightMatches = Number(left.weight === incomingRecord.weight);
  const rightWeightMatches = Number(right.weight === incomingRecord.weight);

  if (leftWeightMatches !== rightWeightMatches) {
    return rightWeightMatches - leftWeightMatches;
  }

  const normalizedIncomingNote = normalizeRecordNote(incomingRecord.note);
  const leftNoteMatches = Number(normalizeRecordNote(left.note) === normalizedIncomingNote);
  const rightNoteMatches = Number(normalizeRecordNote(right.note) === normalizedIncomingNote);

  if (leftNoteMatches !== rightNoteMatches) {
    return rightNoteMatches - leftNoteMatches;
  }

  const leftWeightDistance = Math.abs(left.weight - incomingRecord.weight);
  const rightWeightDistance = Math.abs(right.weight - incomingRecord.weight);

  if (leftWeightDistance !== rightWeightDistance) {
    return leftWeightDistance - rightWeightDistance;
  }

  if (left.createdAt !== right.createdAt) {
    return right.createdAt.localeCompare(left.createdAt);
  }

  return right.id.localeCompare(left.id);
}

function countIncomingRecords(records: WeightRecord[]) {
  return records.reduce<Map<string, number>>((counts, record) => {
    const reconciliationKey = getRecordReconciliationKey(record);

    counts.set(reconciliationKey, (counts.get(reconciliationKey) ?? 0) + 1);

    return counts;
  }, new Map<string, number>());
}

export function reconcileOptimisticRecords(
  currentLocalRecords: WeightRecord[],
  incomingRecords: WeightRecord[],
  previousIncomingCounts: Map<string, number>,
) {
  const incomingCounts = countIncomingRecords(incomingRecords);
  const remainingIncomingCounts = new Map(incomingCounts);
  const unreconciledLocalRecords = currentLocalRecords.filter((record) => {
    const reconciliationKey = getRecordReconciliationKey(record);
    const matchingIncomingCount = remainingIncomingCounts.get(reconciliationKey) ?? 0;

    if (matchingIncomingCount === 0) {
      return true;
    }

    remainingIncomingCounts.set(reconciliationKey, matchingIncomingCount - 1);

    return false;
  });
  const remainingPreviousIncomingCounts = new Map(previousIncomingCounts);
  const newlyAddedIncomingRecords = incomingRecords.filter((record) => {
    const reconciliationKey = getRecordReconciliationKey(record);
    const previousIncomingCount = remainingPreviousIncomingCounts.get(reconciliationKey) ?? 0;

    if (previousIncomingCount === 0) {
      return true;
    }

    remainingPreviousIncomingCounts.set(reconciliationKey, previousIncomingCount - 1);

    return false;
  });
  const localRecordIndexesToRemove = new Set<number>();

  for (const incomingRecord of newlyAddedIncomingRecords) {
    let bestMatchingLocalRecordIndex = -1;

    for (const [index, localRecord] of unreconciledLocalRecords.entries()) {
      if (localRecordIndexesToRemove.has(index)) {
        continue;
      }

      if (
        localRecord.petId !== incomingRecord.petId ||
        localRecord.recordedOn !== incomingRecord.recordedOn
      ) {
        continue;
      }

      if (bestMatchingLocalRecordIndex === -1) {
        bestMatchingLocalRecordIndex = index;
        continue;
      }

      const currentBestRecord = unreconciledLocalRecords[bestMatchingLocalRecordIndex];
      const candidateComparison = compareFallbackReconciliationCandidates(
        localRecord,
        currentBestRecord,
        incomingRecord,
      );

      if (candidateComparison < 0) {
        bestMatchingLocalRecordIndex = index;
      }
    }

    if (bestMatchingLocalRecordIndex !== -1) {
      localRecordIndexesToRemove.add(bestMatchingLocalRecordIndex);
    }
  }

  return {
    incomingCounts,
    localRecords: unreconciledLocalRecords.filter(
      (_record, index) => !localRecordIndexesToRemove.has(index),
    ),
  };
}

export function resolveSelectedPetId(
  currentSelectedPetId: string | null,
  pets: Pet[],
) {
  if (currentSelectedPetId != null) {
    const selectedPetStillExists = pets.some((pet) => pet.id === currentSelectedPetId);

    if (selectedPetStillExists) {
      return currentSelectedPetId;
    }
  }

  return pets[0]?.id ?? null;
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "暂时无法加载看板数据。";
}

function toMutationErrorMessage(action: string, error: unknown) {
  if (error instanceof Error && error.message.trim() !== "") {
    return `${action}失败。${error.message}`;
  }

  return `${action}失败，请稍后再试。`;
}

async function cleanupUploadedAvatarAfterFailure(
  client: DashboardDataClient,
  uploadedAvatar: UploadedPetAvatar | null,
) {
  if (uploadedAvatar == null) {
    return;
  }

  try {
    await client.removePetAvatar(uploadedAvatar.path);
  } catch {
    // Best-effort cleanup should not hide the write failure the user needs to address.
  }
}

export function useDashboardData(
  options: UseDashboardDataOptions = {},
): UseDashboardDataResult {
  const remoteDisabled =
    options.pets != null || options.records != null || options.isLoading != null;
  const client = options.client ?? defaultDashboardDataClient;
  const isAdmin = options.isAdmin ?? false;
  const [loadedPets, setLoadedPets] = useState<Pet[]>([]);
  const [loadedRecords, setLoadedRecords] = useState<WeightRecord[]>([]);
  const [localPetEdits, setLocalPetEdits] = useState<Record<string, Pet>>({});
  const [localCreatedPets, setLocalCreatedPets] = useState<Pet[]>([]);
  const [localCreatedRecords, setLocalCreatedRecords] = useState<WeightRecord[]>([]);
  const [isRemoteLoading, setIsRemoteLoading] = useState(!remoteDisabled);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const previousIncomingRecordReconciliationCountsRef = useRef<Map<string, number>>(
    new Map(),
  );
  const persistedPets = remoteDisabled ? options.pets ?? [] : loadedPets;
  const persistedRecords = remoteDisabled ? options.records ?? [] : loadedRecords;

  useEffect(() => {
    if (remoteDisabled) {
      setIsRemoteLoading(false);
      setErrorMessage(null);

      return;
    }

    let isCancelled = false;

    async function loadDashboardData() {
      setIsRemoteLoading(true);
      setErrorMessage(null);

      try {
        const [petRows, weightRecordRows] = await Promise.all([
          client.listPets(),
          client.listWeightRecords(),
        ]);

        if (isCancelled) {
          return;
        }

        setLoadedPets(petRows.map(mapPetRow));
        setLoadedRecords(weightRecordRows.map(mapWeightRecordRow));
      } catch (error) {
        if (isCancelled) {
          return;
        }

        setErrorMessage(toErrorMessage(error));
      } finally {
        if (!isCancelled) {
          setIsRemoteLoading(false);
        }
      }
    }

    void loadDashboardData();

    return () => {
      isCancelled = true;
    };
  }, [client, remoteDisabled]);

  useEffect(() => {
    setLocalCreatedRecords((currentRecords) => {
      const result = reconcileOptimisticRecords(
        currentRecords,
        persistedRecords,
        previousIncomingRecordReconciliationCountsRef.current,
      );
      const removedAnyRecords = result.localRecords.length !== currentRecords.length;

      previousIncomingRecordReconciliationCountsRef.current = result.incomingCounts;

      return removedAnyRecords ? result.localRecords : currentRecords;
    });
  }, [persistedRecords]);

  const pets = useMemo(() => {
    const editedPets = persistedPets.map((pet) => localPetEdits[pet.id] ?? pet);
    const createdPetIds = new Set(editedPets.map((pet) => pet.id));

    return [
      ...editedPets,
      ...localCreatedPets.filter((pet) => !createdPetIds.has(pet.id)),
    ];
  }, [localCreatedPets, localPetEdits, persistedPets]);
  const records = useMemo(
    () => [...persistedRecords, ...localCreatedRecords],
    [localCreatedRecords, persistedRecords],
  );

  const createPet = useCallback<UseDashboardDataResult["createPet"]>(
    async ({ avatarFile, name }) => {
      if (!isAdmin) {
        const message = "当前账号没有编辑权限";
        setErrorMessage(message);
        throw new Error(message);
      }

      const trimmedName = name.trim();
      setErrorMessage(null);

      if (remoteDisabled) {
        const createdPet: Pet = {
          archivedAt: null,
          createdAt: new Date().toISOString(),
          id: buildLocalEntityId("pet", trimmedName),
          name: trimmedName,
          photoUrl: avatarFile ? avatarFile.name : null,
        };

        setLocalCreatedPets((currentPets) => [...currentPets, createdPet]);

        return createdPet;
      }

      let uploadedAvatar: UploadedPetAvatar | null = null;

      try {
        uploadedAvatar = avatarFile ? await client.uploadPetAvatar(avatarFile) : null;
        const createdPet = mapPetRow(
          await client.createPet({
            name: trimmedName,
            photoUrl: uploadedAvatar?.publicUrl ?? null,
          }),
        );

        setLoadedPets((currentPets) => [...currentPets, createdPet]);

        return createdPet;
      } catch (error) {
        await cleanupUploadedAvatarAfterFailure(client, uploadedAvatar);

        const message = toMutationErrorMessage("保存宠物", error);

        setErrorMessage(message);

        throw new Error(message);
      }
    },
    [client, isAdmin, remoteDisabled],
  );

  const updatePet = useCallback<UseDashboardDataResult["updatePet"]>(
    async ({ avatarFile, currentPhotoUrl, id, name }) => {
      if (!isAdmin) {
        const message = "当前账号没有编辑权限";
        setErrorMessage(message);
        throw new Error(message);
      }

      const trimmedName = name.trim();
      const currentPet = pets.find((pet) => pet.id === id);

      if (currentPet == null) {
        throw new Error("找不到你正在编辑的宠物。");
      }

      const optimisticPet: Pet = {
        ...currentPet,
        name: trimmedName,
        photoUrl: avatarFile ? avatarFile.name : currentPhotoUrl,
      };

      setLocalPetEdits((currentEdits) => ({
        ...currentEdits,
        [id]: optimisticPet,
      }));
      setErrorMessage(null);

      if (remoteDisabled) {
        return optimisticPet;
      }

      let uploadedAvatar: UploadedPetAvatar | null = null;

      try {
        uploadedAvatar = avatarFile ? await client.uploadPetAvatar(avatarFile) : null;
        const updatedPet = mapPetRow(
          await client.updatePet({
            id,
            name: trimmedName,
            photoUrl: uploadedAvatar?.publicUrl ?? currentPhotoUrl,
          }),
        );

        setLoadedPets((currentPets) =>
          currentPets.map((pet) => (pet.id === id ? updatedPet : pet)),
        );
        setLocalPetEdits((currentEdits) => {
          const { [id]: _removedEdit, ...remainingEdits } = currentEdits;

          return remainingEdits;
        });

        return updatedPet;
      } catch (error) {
        setLocalPetEdits((currentEdits) => {
          const { [id]: _removedEdit, ...remainingEdits } = currentEdits;

          return remainingEdits;
        });
        await cleanupUploadedAvatarAfterFailure(client, uploadedAvatar);

        const message = toMutationErrorMessage("保存宠物", error);

        setErrorMessage(message);

        throw new Error(message);
      }
    },
    [client, isAdmin, pets, remoteDisabled],
  );

  const createRecord = useCallback<UseDashboardDataResult["createRecord"]>(
    async ({ note = "", petId, recordedOn, weight }) => {
      if (!isAdmin) {
        const message = "当前账号没有编辑权限";
        setErrorMessage(message);
        throw new Error(message);
      }

      const normalizedNote = note.trim();

      setErrorMessage(null);

      const localRecordCount = records.filter(
        (record) => record.petId === petId && record.recordedOn === recordedOn,
      ).length;
      const optimisticRecord: WeightRecord = {
        createdAt: buildLocalRecordCreatedAt(localRecordCount),
        id: buildLocalEntityId("record", `${petId}-${recordedOn}`),
        note: normalizedNote,
        petId,
        recordedOn,
        weight,
      };

      setLocalCreatedRecords((currentRecords) => [...currentRecords, optimisticRecord]);

      if (remoteDisabled) {
        return optimisticRecord;
      }

      try {
        const createdRecord = mapWeightRecordRow(
          await client.createWeightRecord({
            note: normalizedNote,
            petId,
            recordedOn,
            weight,
          }),
        );

        setLocalCreatedRecords((currentRecords) =>
          currentRecords.filter((record) => record.id !== optimisticRecord.id),
        );
        setLoadedRecords((currentRecords) => [...currentRecords, createdRecord]);

        return createdRecord;
      } catch (error) {
        setLocalCreatedRecords((currentRecords) =>
          currentRecords.filter((record) => record.id !== optimisticRecord.id),
        );
        const message = toMutationErrorMessage("保存记录", error);

        setErrorMessage(message);

        throw new Error(message);
      }
    },
    [client, isAdmin, records, remoteDisabled],
  );

  return {
    createPet,
    createRecord,
    errorMessage,
    isLoading: remoteDisabled ? options.isLoading ?? false : isRemoteLoading,
    pets,
    records,
    updatePet,
  };
}
