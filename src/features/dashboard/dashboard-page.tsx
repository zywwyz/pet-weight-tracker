import { useEffect, useMemo, useState } from "react";

import { Button } from "../../components/ui/button";
import { StateMessage } from "../../components/ui/state-message";
import { buildOverallTrendRows, summarizePetWeights } from "../../lib/chart";
import type { Pet, WeightRecord } from "../../types";
import { AdminAuthPanel } from "../auth/components/admin-auth-panel";
import { useAdminAuth } from "../auth/use-admin-auth";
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
  const auth = useAdminAuth();
  const { createPet, createRecord, errorMessage, isLoading, pets, records, updatePet } =
    useDashboardData({
      client: dataClient,
      isAdmin: auth.authState.isAdmin,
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

      {auth.authState.isLoading ? (
        <StateMessage
          description="正在同步当前设备上的管理员登录状态。"
          title="正在确认管理员权限"
          tone="loading"
        />
      ) : (
        <AdminAuthPanel
          authState={auth.authState}
          onRequestCode={auth.requestCode}
          onSignIn={auth.signIn}
          onSignOut={auth.signOut}
        />
      )}

      {!auth.authState.isLoading && !auth.authState.isAdmin ? (
        <StateMessage
          description="家人可以查看全部记录，只有管理员登录后才能新增或修改数据。"
          title="当前为只读模式"
          tone="default"
        />
      ) : null}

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
        auth.authState.isLoading ? null : auth.authState.isAdmin ? (
          <EmptyState isPetDialogOpen={isPetDialogOpen} onAddPet={openCreatePetDialog} />
        ) : (
          <StateMessage
            description="等管理员登录后添加第一只宠物，这里就会开始展示家庭共享的体重记录。"
            title="还没有宠物资料"
          />
        )
      ) : null}

      {!isLoading && pets.length > 0 ? (
        <>
          {auth.authState.isAdmin ? (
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
                    ? "你可以继续添加宠物，或者先选择一只宠物查看详情。"
                    : `可以继续添加宠物，或者更新 ${selectedPet.name} 的资料。`
                }
                title="管理宠物资料"
              />
            </section>
          ) : null}

          <section className="dashboard-workspace" aria-label="看板工作区">
            <div className="dashboard-workspace__primary">
              <OverallTrendChart pets={pets} rows={overallTrendRows} />
            </div>
            {auth.authState.isAdmin ? (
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
            ) : null}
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

          <PetDetailPanel
            pet={selectedPet}
            records={selectedPetRecords}
            summary={selectedPetSummary?.summary ?? null}
          />
        </>
      ) : null}

      {auth.authState.isAdmin ? (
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
      ) : null}
    </main>
  );
}
