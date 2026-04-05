import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useId, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "../../../components/ui/button";
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Select } from "../../../components/ui/select";
import { Textarea } from "../../../components/ui/textarea";
import type { Pet } from "../../../types";

const recordFormSchema = z.object({
  petId: z.string().trim().min(1, "请选择宠物。"),
  recordedOn: z.string().trim().min(1, "请选择记录日期。"),
  weight: z.preprocess(
    (value) => {
      if (typeof value === "string" && value.trim() === "") {
        return undefined;
      }

      if (typeof value === "number") {
        return value;
      }

      if (typeof value === "string") {
        return Number(value);
      }

      return value;
    },
    z
      .number({
        invalid_type_error: "请输入体重。",
        required_error: "请输入体重。",
      })
      .positive("体重必须大于 0。"),
  ),
  note: z.string().trim().optional(),
});

type RecordFormValues = z.infer<typeof recordFormSchema>;
type RecordFormInputValues = {
  note: string;
  petId: string;
  recordedOn: string;
  weight: string;
};

type RecordFormProps = {
  initialPetId?: string | null;
  pets: Pet[];
  onSubmit: (values: RecordFormValues) => Promise<void> | void;
};

function getTodayDate() {
  const now = new Date();
  const timezoneOffsetInMilliseconds = now.getTimezoneOffset() * 60_000;

  return new Date(now.getTime() - timezoneOffsetInMilliseconds).toISOString().slice(0, 10);
}

function buildDescribedBy(errorId?: string) {
  return errorId ?? undefined;
}

export function RecordForm({
  initialPetId = null,
  pets,
  onSubmit,
}: RecordFormProps) {
  const defaultPetId = initialPetId ?? pets[0]?.id ?? "";
  const fieldIdPrefix = useId();
  const previousInitialPetIdRef = useRef<string | null>(initialPetId);
  const {
    formState: { errors, isSubmitting },
    getValues,
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<RecordFormInputValues>({
    defaultValues: {
      petId: defaultPetId,
      recordedOn: getTodayDate(),
      weight: "",
      note: "",
    },
    resolver: zodResolver(recordFormSchema),
  });

  useEffect(() => {
    const nextPetId = initialPetId ?? pets[0]?.id ?? "";
    const currentPetId = getValues("petId");
    const availablePetIds = new Set(pets.map((pet) => pet.id));
    const currentPetStillExists = currentPetId !== "" && availablePetIds.has(currentPetId);
    const externallySelectedPetChanged = previousInitialPetIdRef.current !== initialPetId;

    if (externallySelectedPetChanged && initialPetId != null && currentPetId !== initialPetId) {
      setValue("petId", initialPetId, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    } else if (!currentPetStillExists && currentPetId !== nextPetId) {
      setValue("petId", nextPetId, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    }

    previousInitialPetIdRef.current = initialPetId;
  }, [getValues, initialPetId, pets, setValue]);

  const petFieldId = `${fieldIdPrefix}-pet`;
  const petErrorId = `${fieldIdPrefix}-pet-error`;
  const recordedOnFieldId = `${fieldIdPrefix}-recorded-on`;
  const recordedOnErrorId = `${fieldIdPrefix}-recorded-on-error`;
  const weightFieldId = `${fieldIdPrefix}-weight`;
  const weightErrorId = `${fieldIdPrefix}-weight-error`;
  const noteFieldId = `${fieldIdPrefix}-note`;

  return (
    <Card className="record-form-card">
      <form
        aria-label="快速记录表单"
        className="record-form"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          const parsedValues = recordFormSchema.parse(values);

          try {
            await onSubmit(parsedValues);
            reset({
              note: "",
              petId: parsedValues.petId,
              recordedOn: parsedValues.recordedOn,
              weight: "",
            });
          } catch {
            // Parent flows surface submit failures in their own UI; keep the draft intact here.
          }
        })}
      >
        <div className="record-form__header">
          <p className="record-form__eyebrow">快速记录</p>
          <h2 className="record-form__title">记录一次称重</h2>
          <p className="record-form__description">
            保存后，最新体重会立即同步到这个家庭共享看板。
          </p>
        </div>

        <label className="record-form__field" htmlFor={petFieldId}>
          <span className="record-form__label">宠物</span>
          <Select
            aria-describedby={buildDescribedBy(errors.petId ? petErrorId : undefined)}
            aria-invalid={errors.petId ? "true" : "false"}
            id={petFieldId}
            {...register("petId")}
          >
            {pets.map((pet) => (
              <option key={pet.id} value={pet.id}>
                {pet.name}
              </option>
            ))}
          </Select>
          {errors.petId ? (
            <span className="record-form__error" id={petErrorId} role="alert">
              {errors.petId.message}
            </span>
          ) : null}
        </label>

        <div className="record-form__row">
          <label className="record-form__field" htmlFor={recordedOnFieldId}>
            <span className="record-form__label">记录日期</span>
            <Input
              aria-describedby={buildDescribedBy(errors.recordedOn ? recordedOnErrorId : undefined)}
              aria-invalid={errors.recordedOn ? "true" : "false"}
              id={recordedOnFieldId}
              type="date"
              {...register("recordedOn")}
            />
            {errors.recordedOn ? (
              <span className="record-form__error" id={recordedOnErrorId} role="alert">
                {errors.recordedOn.message}
              </span>
            ) : null}
          </label>

          <label className="record-form__field" htmlFor={weightFieldId}>
            <span className="record-form__label">体重（kg）</span>
            <Input
              aria-describedby={buildDescribedBy(errors.weight ? weightErrorId : undefined)}
              aria-invalid={errors.weight ? "true" : "false"}
              id={weightFieldId}
              inputMode="decimal"
              placeholder="4.6"
              step="0.1"
              type="number"
              {...register("weight")}
            />
            {errors.weight ? (
              <span className="record-form__error" id={weightErrorId} role="alert">
                {errors.weight.message}
              </span>
            ) : null}
          </label>
        </div>

        <label className="record-form__field" htmlFor={noteFieldId}>
          <span className="record-form__label">备注</span>
          <Textarea
            id={noteFieldId}
            placeholder="可选，补充这次称重的情况。"
            rows={3}
            {...register("note")}
          />
        </label>

        <div className="record-form__footer">
          <Button
            className="record-form__submit"
            disabled={isSubmitting || pets.length === 0}
            type="submit"
          >
            保存记录
          </Button>
        </div>
      </form>
    </Card>
  );
}
