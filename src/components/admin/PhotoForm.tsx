"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition, type ChangeEvent } from "react";
import { savePhoto } from "@/app/admin/actions";
import supplied from "../../../public/images/john-photo.jpg";
import { useNotice } from "./Notice";
import { Row } from "./Row";

type Photo = { src: string; width: number; height: number };
const LONGEST = 1800;

/** Turns the picture upright and shrinks it, so the page stays quick and the upload small. */
async function shrink(file: File) {
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
  const width = Math.round(picture.width * scale);
  const height = Math.round(picture.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(picture, 0, 0, width, height);
  picture.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!blob) throw new Error("no picture");
  return { blob, width, height, src: URL.createObjectURL(blob) };
}

/** The About photo: choose a picture, see it, then save it. */
export function PhotoForm({ photo }: { photo: Photo | null }) {
  const notice = useNotice();
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState<(Photo & { blob: Blob }) | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();

  useEffect(() => () => void (chosen && URL.revokeObjectURL(chosen.src)), [chosen]);

  const choose = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      setChosen(await shrink(file));
    } catch {
      setError("That picture can't be opened. Try a JPG or PNG.");
    }
  };

  const save = (picture: typeof chosen) =>
    start(async () => {
      let form: FormData | null = null;
      if (picture) {
        form = new FormData();
        form.set("photo", new File([picture.blob], "photo.jpg", { type: "image/jpeg" }));
        form.set("width", String(picture.width));
        form.set("height", String(picture.height));
      }
      const result = await savePhoto(form).catch(() => null);
      if (!result?.ok) return setError(result?.error ?? "Couldn't save. Check your connection and try again.");
      setChosen(null);
      notice(result.message!);
    });

  const shown = chosen ?? photo;
  return (
    <Row label="Photo" hint={chosen ? "Not saved yet" : undefined} error={error}>
      <div className="flex flex-wrap items-end gap-5 py-5">
        <Image
          {...(shown ? { src: shown.src, width: shown.width, height: shown.height, unoptimized: true } : { src: supplied })}
          alt={chosen ? "The new photo" : "The photo on the site now"}
          sizes="180px"
          className="h-auto w-[9rem] rounded-[10px] md:w-[11rem]"
        />
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} tabIndex={-1} aria-hidden="true" className="hidden" />
        <div className="flex flex-wrap items-center gap-3">
          {chosen ? (
            <>
              <button type="button" disabled={busy} onClick={() => save(chosen)} className="btn btn-primary min-h-12">
                {busy ? "Saving…" : "Use this photo"}
              </button>
              <button type="button" disabled={busy} onClick={() => setChosen(null)} className="ad-quiet">
                Cancel
              </button>
            </>
          ) : (
            <>
              <button type="button" disabled={busy} onClick={() => input.current?.click()} className="btn btn-ghost min-h-12">
                Choose a new photo
              </button>
              {photo && (
                <button type="button" disabled={busy} onClick={() => save(null)} className="ad-quiet">
                  {busy ? "Saving…" : "Go back to the original"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Row>
  );
}
