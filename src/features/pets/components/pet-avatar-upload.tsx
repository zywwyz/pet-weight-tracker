import { useId, useState, type ChangeEvent } from "react";

type PetAvatarUploadProps = {
  initialPreviewUrl?: string | null;
  onFileChange?: (file: File | null) => void;
};

export function PetAvatarUpload({
  initialPreviewUrl = null,
  onFileChange,
}: PetAvatarUploadProps) {
  const inputId = useId();
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;

    setSelectedFileName(nextFile?.name ?? null);
    onFileChange?.(nextFile);
  };

  return (
    <section
      aria-label="宠物头像上传"
      className="pet-avatar-upload"
      style={{
        display: "grid",
        gap: "0.75rem",
        padding: "1rem",
        border: "1px dashed rgba(28, 36, 48, 0.2)",
        borderRadius: "18px",
        background: "rgba(247, 250, 249, 0.9)",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: "4.5rem",
          height: "4.5rem",
          display: "grid",
          placeItems: "center",
          borderRadius: "999px",
          background: "rgba(31, 106, 94, 0.12)",
          color: "#1f6a5e",
          fontWeight: 700,
          fontSize: "1.2rem",
        }}
      >
        {selectedFileName ? "新" : initialPreviewUrl ? "已设" : "添"}
      </div>
      <div>
        <p style={{ margin: 0, fontWeight: 600 }}>头像</p>
        <p style={{ margin: "0.25rem 0 0", color: "#52606b" }}>
          {selectedFileName
            ? `已选择：${selectedFileName}`
            : initialPreviewUrl
              ? "当前已设置头像，你可以重新选择一张图片。"
              : "上传一张图片作为宠物头像。"}
        </p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
        <label
          className="ui-button ui-button--secondary"
          htmlFor={inputId}
          style={{ display: "inline-flex", alignItems: "center" }}
        >
          选择图片
        </label>
        <input
          accept="image/*"
          id={inputId}
          onChange={handleChange}
          style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
          type="file"
        />
        <span style={{ alignSelf: "center", color: "#52606b" }}>
          支持 JPG、PNG、HEIC，大小不超过 10 MB
        </span>
      </div>
    </section>
  );
}
