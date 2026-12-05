"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { optimizedLocalImage } from "@/lib/image-assets";
import { getImageSizeWarning } from "@/lib/image-upload";
import { notify } from "@/lib/notify";

type FeatureCard = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  link: string;
  display_order: number;
  is_active: boolean;
};
type Draft = Partial<FeatureCard>;
const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";
const emptyDraft = (): Draft => ({
  title: "",
  description: "",
  image_url: "",
  link: "#booking",
  display_order: 0,
  is_active: true,
});

export function FeatureCardsAdmin({
  upload,
  uploadWarning,
  setUploadWarning,
  heading,
  subtext,
  setHeading,
  setSubtext,
  saveContent,
}: {
  upload: (file: File, folder: string) => Promise<string | null>;
  uploadWarning: string;
  setUploadWarning: (value: string) => void;
  heading: string;
  subtext: string;
  setHeading: (value: string) => void;
  setSubtext: (value: string) => void;
  saveContent: () => Promise<void>;
}) {
  const [cards, setCards] = useState<FeatureCard[]>([]);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const flash = (type: "success" | "error", text: string) => {
    if (type === "success") notify.success(text);
    else notify.error(text);
  };
  const load = async () => {
    const result = await createSupabaseBrowserClient()
      .from("feature_cards")
      .select("*")
      .order("display_order", { ascending: true });
    if (result.error)
      flash(
        "error",
        `Could not load feature cards: ${result.error.message}`,
      );
    else setCards((result.data || []) as FeatureCard[]);
  };
  useEffect(() => {
    void load();
  }, []);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing?.title?.trim())
      return flash("error", "A card title is required.");
    const payload = {
      title: editing.title.trim(),
      description: editing.description?.trim() || "",
      image_url: editing.image_url || null,
      link: editing.link || "#booking",
      display_order: Number(editing.display_order ?? cards.length),
      is_active: editing.is_active ?? true,
    };
    const client = createSupabaseBrowserClient();
    const result = editing.id
      ? await client.from("feature_cards").update(payload).eq("id", editing.id)
      : await client.from("feature_cards").insert(payload);
    if (result.error)
      flash("error", `Could not save feature card: ${result.error.message}`);
    else {
      setEditing(null);
      flash("success", "Feature card saved.");
      void load();
    }
  };
  const remove = async (card: FeatureCard) => {
    if (!window.confirm(`Delete ${card.title}?`)) return;
    const result = await createSupabaseBrowserClient()
      .from("feature_cards")
      .delete()
      .eq("id", card.id);
    if (result.error)
      flash("error", `Could not delete feature card: ${result.error.message}`);
    else {
      notify.success("Feature card deleted.", {
        duration: 5000,
        action: {
          label: "Undo",
          onClick: () => {
            void createSupabaseBrowserClient()
              .from("feature_cards")
              .insert(card)
              .then(({ error }) => {
                if (error)
                  notify.error("Could not restore feature card.", {
                    description: error.message,
                  });
                else {
                  notify.success("Feature card restored.");
                  void load();
                }
              });
          },
        },
      });
      void load();
    }
  };
  const toggle = async (card: FeatureCard) => {
    const result = await createSupabaseBrowserClient()
      .from("feature_cards")
      .update({ is_active: !card.is_active })
      .eq("id", card.id);
    if (result.error)
      flash("error", `Could not update visibility: ${result.error.message}`);
    else {
      flash("success", `Card ${card.is_active ? "hidden" : "shown"}.`);
      void load();
    }
  };
  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= cards.length) return;
    const current = cards[index];
    const other = cards[target];
    const client = createSupabaseBrowserClient();
    const results = await Promise.all([
      client
        .from("feature_cards")
        .update({ display_order: other.display_order })
        .eq("id", current.id),
      client
        .from("feature_cards")
        .update({ display_order: current.display_order })
        .eq("id", other.id),
    ]);
    if (results.some((result) => result.error))
      flash(
        "error",
        `Could not reorder feature cards: ${results.find((result) => result.error)?.error?.message || "Try again."}`,
      );
    else {
      flash("success", "Feature card order updated.");
      void load();
    }
  };
  const uploadCardImage = async (file: File) => {
    setUploadWarning("");
    setUploading(true);
    const toastId = notify.loading("Uploading feature photo...");
    try {
      setUploadWarning(await getImageSizeWarning(file, 1000, 1300));
      const url = await upload(file, "features");
      notify.dismiss(toastId);
      if (url) {
        setEditing((value) => (value ? { ...value, image_url: url } : value));
        notify.success("Feature photo uploaded.");
      }
    } catch (error) {
      console.error("[Admin] Feature image upload failed:", error);
      notify.dismiss(toastId);
      notify.error("Feature photo upload failed.", {
        description: error instanceof Error ? error.message : String(error),
      });
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Feature Cards</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage the cards in “Everything you need for Better health”.
            </p>
          </div>
          <button
            onClick={() =>
              setEditing({ ...emptyDraft(), display_order: cards.length })
            }
            className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add card
          </button>
        </div>
        <div className="mb-6 rounded-xl border border-teal-100 bg-teal-50/50 p-4">
          <h3 className="font-bold text-slate-900">Section content</h3>
          <div className="mt-3 grid gap-3">
            <label className="text-xs font-semibold text-slate-500">
              Heading
              <textarea
                value={heading}
                onChange={(event) => setHeading(event.target.value)}
                rows={2}
                className={inputClass}
              />
            </label>
            <label className="text-xs font-semibold text-slate-500">
              Subtext
              <textarea
                value={subtext}
                onChange={(event) => setSubtext(event.target.value)}
                rows={3}
                className={inputClass}
              />
            </label>
            <button
              onClick={() => void saveContent()}
              className="w-fit rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Save section content
            </button>
          </div>
        </div>
        {editing && (
          <Editor
            draft={editing}
            setDraft={setEditing}
            save={save}
            cancel={() => setEditing(null)}
            upload={uploadCardImage}
            uploading={uploading}
            uploadWarning={uploadWarning}
          />
        )}
        <div className="space-y-3">
          {cards.map((card, index) => (
            <div
              key={card.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-100 p-3 sm:flex-row sm:items-center"
            >
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {card.image_url ? (
                  <Image
                    src={optimizedLocalImage(card.image_url)}
                    alt={card.title}
                    fill
                    quality={90}
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-teal-700">
                    <ImageIcon className="h-7 w-7" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900">{card.title}</p>
                <p className="line-clamp-2 text-xs text-slate-500">
                  {card.description}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {card.link} {card.is_active ? "· Visible" : "· Hidden"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => void move(index, -1)}
                  className="rounded-lg border p-2"
                  aria-label="Move up"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  onClick={() => void move(index, 1)}
                  className="rounded-lg border p-2"
                  aria-label="Move down"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  onClick={() => void toggle(card)}
                  className="rounded-lg border p-2"
                  aria-label={card.is_active ? "Hide" : "Show"}
                >
                  {card.is_active ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => setEditing(card)}
                  className="rounded-lg border p-2"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => void remove(card)}
                  className="rounded-lg border p-2 text-rose-600"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Editor({
  draft,
  setDraft,
  save,
  cancel,
  upload,
  uploading,
  uploadWarning,
}: {
  draft: Draft;
  setDraft: (value: Draft) => void;
  save: (event: FormEvent) => void;
  cancel: () => void;
  upload: (file: File) => Promise<void>;
  uploading: boolean;
  uploadWarning: string;
}) {
  const preset = [
    "#specialties",
    "#doctors",
    "#booking",
    "#locations",
  ].includes(draft.link || "")
    ? draft.link
    : "custom";
  return (
    <form
      onSubmit={save}
      className="mb-5 rounded-xl border border-teal-100 bg-teal-50/50 p-4"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-bold text-slate-900">
          {draft.id ? "Edit feature card" : "Add feature card"}
        </h3>
        <button
          type="button"
          onClick={cancel}
          className="rounded-full p-2 hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-xs font-semibold text-slate-500">
          Title
          <input
            required
            value={draft.title || ""}
            onChange={(event) =>
              setDraft({ ...draft, title: event.target.value })
            }
            className={inputClass}
          />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          Description
          <input
            value={draft.description || ""}
            onChange={(event) =>
              setDraft({ ...draft, description: event.target.value })
            }
            className={inputClass}
          />
        </label>
        <label className="text-xs font-semibold text-slate-500">
          Link
          <select
            value={preset}
            onChange={(event) =>
              setDraft({
                ...draft,
                link: event.target.value === "custom" ? "" : event.target.value,
              })
            }
            className={inputClass}
          >
            <option value="#specialties">Specialties</option>
            <option value="#doctors">Doctors</option>
            <option value="#booking">Booking</option>
            <option value="#locations">Locations</option>
            <option value="custom">Custom URL</option>
          </select>
        </label>
        {preset === "custom" && (
          <label className="text-xs font-semibold text-slate-500">
            Custom URL
            <input
              value={draft.link || ""}
              onChange={(event) =>
                setDraft({ ...draft, link: event.target.value })
              }
              className={inputClass}
              placeholder="https://... or #section"
            />
          </label>
        )}
        <div>
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-dashed border-teal-300 bg-white px-4 py-3 text-xs font-bold text-teal-700">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload image"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void upload(file);
              }}
            />
          </label>
          <p className="mt-1 text-[11px] text-slate-500">
            Recommended photo size: 1000×1300px. Maximum file size: 4MB.
          </p>
          {uploadWarning && (
            <p role="status" className="mt-1 text-xs text-amber-700">
              {uploadWarning}
            </p>
          )}
          {draft.image_url && (
            <div className="relative mt-3 h-24 w-36 overflow-hidden rounded-lg">
              <Image
              src={optimizedLocalImage(draft.image_url)}
              alt="Preview"
              fill
              quality={90}
              sizes="144px"
              className="object-cover"
              />
            </div>
          )}
        </div>
        <label className="flex items-center gap-2 pt-3 text-xs font-semibold">
          <input
            type="checkbox"
            checked={draft.is_active ?? true}
            onChange={(event) =>
              setDraft({ ...draft, is_active: event.target.checked })
            }
          />
          Visible on website
        </label>
      </div>
      <div className="mt-4 flex gap-3">
        <button
          type="submit"
          className="rounded-full bg-teal-600 px-5 py-2.5 text-xs font-bold text-white"
        >
          Save card
        </button>
        <button
          type="button"
          onClick={cancel}
          className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-bold"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
