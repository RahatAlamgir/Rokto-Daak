"use client";

import { Camera, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";
import type { Area } from "react-easy-crop";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { avatarPathFor } from "@/lib/avatar";
import { cropToWebp } from "@/lib/image/to-webp";
import { createClient } from "@/lib/supabase/client";
import { saveAvatar } from "../actions";
import { CropDialog } from "./crop-dialog";

const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024;

interface AvatarUploaderProps {
  userId: string;
  name: string;
  initialPath: string | null;
  initialVersion?: string;
}

export function AvatarUploader({ userId, name, initialPath, initialVersion }: AvatarUploaderProps) {
  const t = useTranslations("avatar");
  const inputRef = useRef<HTMLInputElement>(null);
  const [path, setPath] = useState(initialPath);
  const [version, setVersion] = useState(initialVersion);
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error(t("notImage"));
    if (file.size > MAX_ORIGINAL_BYTES) return void toast.error(t("tooBig"));
    setPicked({ file, url: URL.createObjectURL(file) });
  }

  function closeCrop() {
    if (picked) URL.revokeObjectURL(picked.url);
    setPicked(null);
  }

  function upload(area: Area) {
    if (!picked) return;
    startTransition(async () => {
      try {
        const blob = await cropToWebp(picked.file, area);
        const target = avatarPathFor(userId);
        const supabase = createClient();
        const { error } = await supabase.storage
          .from("avatars")
          .upload(target, blob, { upsert: true, contentType: "image/webp" });
        if (error) throw error;

        const saved = await saveAvatar(target);
        if (!saved.ok) throw new Error(saved.error);

        setPath(target);
        setVersion(String(Date.now()));
        closeCrop();
        toast.success(t("saved"));
      } catch {
        toast.error(t("failed"));
      }
    });
  }

  function remove() {
    startTransition(async () => {
      const supabase = createClient();
      await supabase.storage.from("avatars").remove([avatarPathFor(userId)]);
      const saved = await saveAvatar(null);
      if (saved.ok) {
        setPath(null);
        toast.success(t("removed"));
      } else {
        toast.error(t("failed"));
      }
    });
  }

  return (
    <div className="flex items-center gap-4">
      <UserAvatar name={name} path={path} version={version} size={96} />
      <div className="flex flex-col items-start gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={t("choose")}
          data-testid="avatar-input"
          onChange={onPick}
        />
        <Button type="button" variant="outline" disabled={pending} onClick={() => inputRef.current?.click()}>
          <Camera aria-hidden="true" />
          {path ? t("change") : t("choose")}
        </Button>
        {path ? (
          <Button type="button" variant="ghost" disabled={pending} onClick={remove}>
            <Trash2 aria-hidden="true" />
            {t("remove")}
          </Button>
        ) : null}
      </div>

      <CropDialog src={picked?.url ?? null} busy={pending} onCancel={closeCrop} onConfirm={upload} />
    </div>
  );
}
