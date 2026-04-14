import { useEffect, useMemo, useState } from "react";

import { Button } from "../../components/ui/button";
import { StateMessage } from "../../components/ui/state-message";
import { buildOverallTrendRows, summarizePetWeights } from "../../lib/chart";
import type { Pet, WeightRecord } from "../../types";
import { PetFormDialog } from "../pets/components/pet-form-dialog";
import { PetDetailPanel } from "../records/components/pet-detail-panel";
import { RecordForm } from "../records/components/record-form";
import { EmptyState } from "./components/empty-state";
import { OverviewHero } from "./components/overview-hero";
import { OverallTrendChart } from "./components/overall-trend-chart";
import { PetGrid } from "./components/pet-grid";
import {
  resolveSelectedPetId,
  useDashboardData,
  type DashboardDataClient,
} from "./use-dashboard-data";

type DashboardPageProps = {
  dataClient?: DashboardDataClient;
  pets?: Pet[];
  records?: WeightRecord[];
  isLoading?: boolean;
};

export function DashboardPage({
  dataClient,
  pets: initialPets,
  records: initialRecords,
  isLoading: initialIsLoading,
}: DashboardPageProps) {
  const { createPet, createRecord, errorMessage, isLoading, pets, records, updatePet } =
    useDashboardData({
      client: dataClient,
      isAdmin: true,
      isLoading: initialIsLoading,
      pets: initialPets,
      records: initialRecords,
    });
  const [selectedPetId, setSelectedPetId] = useState<string | null>(
    initialPets?.[0]?.id ?? null,
  );
  const [isPetDialogOpen, setIsPetDialogOpen] = useState(false);
  const [editingPetId, setEditingPetId] = useState<string | null>(null);
  const petSummaries = useMemo(
    () =>
      pets.map((pet) => ({
        pet,
        summary: summarizePetWeights(pet.id, records),
      })),
    [pets, records],
  );
  const overallTrendRows = useMemo(
    () => buildOverallTrendRows(pets, records),
    [pets, records],
  );

  useEffect(() => {
    setSelectedPetId((currentSelectedPetId) =>
      resolveSelectedPetId(currentSelectedPetId, pets),
    );
  }, [pets]);

  const selectedPetSummary =
    petSummaries.find(({ pet }) => pet.id === selectedPetId) ?? null;
  const selectedPet = selectedPetSummary?.pet ?? null;
  const selectedPetRecords = useMemo(
    () =>
      selectedPet == null
        ? []
        : records.filter((record) => record.petId === selectedPet.id),
    [records, selectedPet],
  );
  const editingPet = pets.find((pet) => pet.id === editingPetId) ?? null;
  const latestRecordedOn = petSummaries.reduce<string | null>((latest, { summary }) => {
    if (summary.latestRecordedOn == null) {
      return latest;
    }

    if (latest == null || summary.latestRecordedOn > latest) {
      return summary.latestRecordedOn;
    }

    return latest;
  }, null);

  const openCreatePetDialog = () => {
    setEditingPetId(null);
    setIsPetDialogOpen(true);
  };

  const openEditPetDialog = () => {
    if (selectedPet == null) {
      return;
    }

    setEditingPetId(selectedPet.id);
    setIsPetDialogOpen(true);
  };

  const handlePetDialogOpenChange = (nextOpen: boolean) => {
    setIsPetDialogOpen(nextOpen);

    if (!nextOpen) {
      setEditingPetId(null);
    }
  };

  return (
    <main className="dashboard-page">
      <OverviewHero
        latestRecordedOn={latestRecordedOn}
        petCount={pets.length}
        selectedPetName={selectedPet?.name ?? null}
      />

      {isLoading ? (
        <StateMessage
          description="正在整理看板摘要和最新的宠物信息。"
          title="正在加载宠物看板"
          tone="loading"
        />
      ) : null}

      {!isLoading && errorMessage ? (
        <StateMessage
          description={errorMessage}
          title="需要处理一下"
        />
      ) : null}

      {!isLoading && errorMessage == null && pets.length === 0 ? (
        <EmptyState isPetDialogOpen={isPetDialogOpen} onAddPet={openCreatePetDialog} />
      ) : null}

      {!isLoading && pets.length > 0 ? (
        <>
          <section className="dashboard-workspace" aria-label="看板工作区">
            <div className="dashboard-workspace__primary">
              <OverallTrendChart pets={pets} rows={overallTrendRows} />
            </div>
            <div className="dashboard-workspace__secondary">
              <RecordForm
                initialPetId={selectedPetId}
                onSubmit={async ({ note = "", petId, recordedOn, weight }) => {
                  setSelectedPetId(petId);
                  await createRecord({
                    note,
                    petId,
                    recordedOn,
                    weight,
                  });
                }}
                pets={pets}
              />
            </div>
          </section>

          <section className="dashboard-pets-section" aria-label="宠物摘要区域">
            <div className="dashboard-section-heading">
              <p className="dashboard-section-heading__eyebrow">宠物</p>
              <h2 className="dashboard-section-heading__title">最近摘要</h2>
              <p className="dashboard-section-heading__description">
                先快速看一遍所有宠物，再点进需要重点关注的那一只。
              </p>
            </div>
            <PetGrid
              onSelect={setSelectedPetId}
              pets={petSummaries}
              selectedPetId={selectedPetId}
            />
          </section>

          <section className="dashboard-details-stack" aria-label="宠物详情和管理">
            <PetDetailPanel
              pet={selectedPet}
              records={selectedPetRecords}
              summary={selectedPetSummary?.summary ?? null}
            />

            <section className="dashboard-control-row" aria-label="宠物操作">
              <StateMessage
                action={
                  <div className="dashboard-control-row__actions">
                    <Button onClick={openCreatePetDialog} tone="primary">
                      添加宠物
                    </Button>
                    <Button onClick={openEditPetDialog} tone="secondary">
                      编辑当前宠物
                    </Button>
                  </div>
                }
                description={
                  selectedPet == null
                    ? "低频操作放在这里，先完成记录，再回来补充宠物资料。"
                    : `低频操作放在这里，需要时再更新 ${selectedPet.name} 的头像和名称。`
                }
                title="管理宠物资料"
              />
            </section>
          </section>
        </>
      ) : null}

      <PetFormDialog
        initialPet={editingPet}
        isOpen={isPetDialogOpen}
        onOpenChange={handlePetDialogOpenChange}
        onSubmit={async ({ avatarFile, name }) => {
          if (editingPet != null) {
            const updatedPet = await updatePet({
              avatarFile,
              currentPhotoUrl: editingPet.photoUrl,
              id: editingPet.id,
              name,
            });

            setSelectedPetId(updatedPet.id);

            return;
          }

          const createdPet = await createPet({
            avatarFile,
            name,
          });

          setSelectedPetId(createdPet.id);
        }}
      />
    </main>
  );
}
