import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "../../../components/ui/button";
import { Dialog } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import type { Pet } from "../../../types";
import { PetAvatarUpload } from "./pet-avatar-upload";

const petFormSchema = z.object({
  name: z.string().trim().min(1, "请输入宠物名字。"),
  notes: z.string().trim().optional(),
});

type PetFormValues = z.infer<typeof petFormSchema>;

type PetFormDialogProps = {
  initialPet?: Pet | null;
  isOpen: boolean;
  onOpenChange: (nextOpen: boolean) => void;
  onSubmit: (values: PetFormValues & { avatarFile: File | null }) => Promise<void> | void;
};

export function PetFormDialog({
  initialPet = null,
  isOpen,
  onOpenChange,
  onSubmit,
}: PetFormDialogProps) {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset,
  } = useForm<PetFormValues>({
    defaultValues: {
      name: initialPet?.name ?? "",
      notes: "",
    },
    resolver: zodResolver(petFormSchema),
  });

  useEffect(() => {
    if (!isOpen) {
      setAvatarFile(null);
      setSubmitError(null);
    }

    reset({
      name: initialPet?.name ?? "",
      notes: "",
    });
  }, [initialPet, isOpen, reset]);

  const isEditing = initialPet != null;

  return (
    <Dialog
      description={
        isEditing
          ? "更新宠物资料，包括名字和头像。"
          : "添加一只新的宠物，之后就可以开始记录体重。"
      }
      footerClassName="pet-form-dialog__footer"
      footer={
        <>
          <Button
            className="pet-form-dialog__cancel"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            tone="ghost"
          >
            取消
          </Button>
          <Button
            className="pet-form-dialog__submit"
            disabled={isSubmitting}
            form="pet-form-dialog-form"
            type="submit"
          >
            {isEditing ? "保存修改" : "保存宠物"}
          </Button>
        </>
      }
      isOpen={isOpen}
      isDismissDisabled={isSubmitting}
      onClose={() => onOpenChange(false)}
      title={isEditing ? `编辑 ${initialPet.name}` : "添加宠物"}
    >
      <form
        id="pet-form-dialog-form"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          setSubmitError(null);

          try {
            await onSubmit({
              ...values,
              avatarFile,
            });
            onOpenChange(false);
          } catch (error) {
            setSubmitError(
              error instanceof Error ? error.message : "暂时无法保存宠物信息。",
            );
          }
        })}
        className="pet-form-dialog__form"
      >
        <PetAvatarUpload
          initialPreviewUrl={initialPet?.photoUrl ?? null}
          onFileChange={setAvatarFile}
        />

        <label className="pet-form-dialog__field">
          <span className="pet-form-dialog__label">宠物名字</span>
          <Input
            aria-invalid={errors.name ? "true" : "false"}
            placeholder="例如：麻薯"
            {...register("name")}
          />
          {errors.name ? (
            <span className="pet-form-dialog__error" role="alert">
              {errors.name.message}
            </span>
          ) : null}
        </label>

        <label className="pet-form-dialog__field">
          <span className="pet-form-dialog__label">备注</span>
          <Textarea
            placeholder="可选，记录品种、喂养习惯或提醒事项。"
            {...register("notes")}
          />
        </label>

        <p className="pet-form-dialog__note">
          保存后会同步到共享看板，家人打开同一个链接就能看到。
        </p>
        {submitError ? (
          <p className="pet-form-dialog__error" role="alert">
            {submitError}
          </p>
        ) : null}
        {isSubmitting ? <p className="pet-form-dialog__status">保存中...</p> : null}
      </form>
    </Dialog>
  );
}
