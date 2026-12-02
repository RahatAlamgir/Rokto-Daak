"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CropDialogProps {
  /** Object URL of the picked image, or null when the dialog is closed. */
  src: string | null;
  busy: boolean;
  onCancel: () => void;
  onConfirm: (area: Area) => void;
}

/** Square crop with pinch/scroll zoom. The result is resized and converted to WebP by the caller. */
export function CropDialog({ src, busy, onCancel, onConfirm }: CropDialogProps) {
  const t = useTranslations("avatar");

  return (
    <Dialog open={src !== null} onOpenChange={(open) => !open && !busy && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{t("cropTitle")}</DialogTitle>
          <DialogDescription>{t("cropHint")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while a file is picked, so crop and zoom start fresh each time. */}
        {src ? <CropBody src={src} busy={busy} onCancel={onCancel} onConfirm={onConfirm} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function CropBody({ src, busy, onCancel, onConfirm }: CropDialogProps & { src: string }) {
  const t = useTranslations("avatar");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <>
      <div className="relative h-72 overflow-hidden rounded-md bg-surface-muted">
        <Cropper
          image={src}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setArea(pixels)}
        />
      </div>

      <label className="flex items-center gap-3 text-sm font-medium">
        {t("zoom")}
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="h-11 flex-1 accent-primary"
        />
      </label>

      <DialogFooter className="flex-row justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="button" disabled={busy || !area} onClick={() => area && onConfirm(area)}>
          {busy ? t("uploading") : t("usePhoto")}
        </Button>
      </DialogFooter>
    </>
  );
}
