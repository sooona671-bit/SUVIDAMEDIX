"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { HeroSlide } from "@/lib/content";
import { notify } from "@/lib/notify";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type SlideDraft = Omit<HeroSlide, "id"> & { id?: string };
type Props = {
  upload: (file: File, folder: string) => Promise<string | null>;
};

const fields =
  "id,image_url,small_label,headline,subtext,button_text,button_link,display_order,is_active";

const blankSlide = (order: number): SlideDraft => ({
  image_url: "",
  small_label: "",
  headline: "",
  subtext: "",
  button_text: "BOOK AN APPOINTMENT",
  button_link: "/#booking",
  display_order: order,
  is_active: true,
});

export function HeroSlidesAdmin({ upload }: Props) {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [editing, setEditing] = useState<SlideDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const loadSlides = useCallback(async () => {
    setLoading(true);
    const result = await createSupabaseBrowserClient()
      .from("hero_slides")
      .select(fields)
      .order("display_order", { ascending: true });
    if (result.error) {
      notify.error("Could not load hero slides.", {
        description: result.error.message,
      });
      setLoading(false);
      return;
    }
    setSlides((result.data ?? []) as HeroSlide[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadSlides();
  }, [loadSlides]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const beginNew = () => {
    setEditing(blankSlide(slides.length));
    setDirty(false);
  };
  const editSlide = (slide: HeroSlide) => {
    setEditing({ ...slide });
    setDirty(false);
  };
  const updateDraft = <K extends keyof SlideDraft>(
    key: K,
    value: SlideDraft[K],
  ) => {
    setEditing((current) => (current ? { ...current, [key]: value } : current));
    setDirty(true);
  };
  const closeEditor = () => {
    if (dirty && !window.confirm("Discard your unsaved slide changes?")) return;
    setEditing(null);
    setDirty(false);
  };
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing) return;
    if (!editing.image_url || !editing.headline.trim()) {
      notify.error("Add a slide photo and headline before saving.");
      return;
    }
    setSaving(true);
    const payload = {
      image_url: editing.image_url,
      small_label: editing.small_label.trim(),
      headline: editing.headline.trim(),
      subtext: editing.subtext?.trim() || null,
      button_text: editing.button_text.trim() || "BOOK AN APPOINTMENT",
      button_link: editing.button_link.trim() || "/#booking",
      display_order: Number(editing.display_order),
      is_active: editing.is_active,
    };
    const client = createSupabaseBrowserClient();
    const result = editing.id
      ? await client
          .from("hero_slides")
          .update(payload)
          .eq("id", editing.id)
          .select(fields)
          .single()
      : await client
          .from("hero_slides")
          .insert(payload)
          .select(fields)
          .single();
    setSaving(false);
    if (result.error) {
      notify.error("Could not save hero slide.", {
        description: result.error.message,
      });
      return;
    }
    setSlides((current) => {
      const next = current.filter((slide) => slide.id !== result.data.id);
      next.push(result.data as HeroSlide);
      return next.sort((a, b) => a.display_order - b.display_order);
    });
    setEditing(null);
    setDirty(false);
    notify.success(editing.id ? "Hero slide updated." : "Hero slide added.");
  };
  const changeActive = async (slide: HeroSlide) => {
    const result = await createSupabaseBrowserClient()
      .from("hero_slides")
      .update({ is_active: !slide.is_active })
      .eq("id", slide.id);
    if (result.error) {
      notify.error("Could not update slide visibility.", {
        description: result.error.message,
      });
      return;
    }
    setSlides((current) =>
      current.map((item) =>
        item.id === slide.id ? { ...item, is_active: !item.is_active } : item,
      ),
    );
    notify.success(slide.is_active ? "Slide hidden." : "Slide is now visible.");
  };
  const remove = async (slide: HeroSlide) => {
    if (!window.confirm(`Delete the slide “${slide.headline}”?`)) return;
    const result = await createSupabaseBrowserClient()
      .from("hero_slides")
      .delete()
      .eq("id", slide.id);
    if (result.error) {
      notify.error("Could not delete hero slide.", {
        description: result.error.message,
      });
      return;
    }
    setSlides((current) => current.filter((item) => item.id !== slide.id));
    notify.success("Hero slide deleted.");
  };
  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    const reordered = [...slides];
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];
    const results = await Promise.all(
      reordered.map((slide, order) =>
        createSupabaseBrowserClient()
          .from("hero_slides")
          .update({ display_order: order })
          .eq("id", slide.id),
      ),
    );
    const error = results.find((result) => result.error)?.error;
    if (error) {
      notify.error("Could not reorder hero slides.", {
        description: error.message,
      });
      await loadSlides();
      return;
    }
    setSlides(
      reordered.map((slide, display_order) => ({ ...slide, display_order })),
    );
    notify.success("Slide order updated.");
  };
  const uploadPhoto = async (file?: File) => {
    if (!file || !editing) return;
    const id = notify.loading("Uploading slide photo...");
    try {
      const url = await upload(file, "hero-slides");
      notify.dismiss(id);
      if (url) updateDraft("image_url", url);
    } catch (error) {
      notify.dismiss(id);
      notify.error("Could not upload slide photo.", {
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hero Slides</h2>
          <p className="mt-1 text-sm text-slate-500">
            Add, arrange and publish the photos and messages shown on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={beginNew}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0f9d8a] px-4 text-sm font-bold text-white transition hover:bg-[#0b806f]"
        >
          <Plus className="h-4 w-4" />
          Add slide
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900">
              {editing.id ? "Edit slide" : "New slide"}
            </h3>
            <button type="button" onClick={closeEditor} aria-label="Close editor">
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)]">
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">
                Photo
                <span className="mt-1 block text-xs font-normal text-slate-500">
                  Recommended size: 2560×1440. Keep the subject centered or on the right.
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    void uploadPhoto(event.target.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                  className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:font-semibold file:text-teal-700"
                />
              </label>
              {editing.image_url ? (
                <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <Image
                    src={editing.image_url}
                    alt="Hero slide preview"
                    fill
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                  <ImagePlus className="h-8 w-8" />
                </div>
              )}
              <Field
                label="Small label"
                value={editing.small_label}
                onChange={(value) => updateDraft("small_label", value)}
                placeholder="YOUR FAMILY'S HEALTH PARTNER"
              />
              <Field
                label="Headline"
                value={editing.headline}
                onChange={(value) => updateDraft("headline", value)}
                required
                multiline
                placeholder="CARE THAT FEELS LIKE FAMILY"
              />
              <Field
                label="Tagline"
                value={editing.subtext || ""}
                onChange={(value) => updateDraft("subtext", value)}
                multiline
                placeholder="A short supporting message"
              />
            </div>
            <div className="space-y-4">
              <Field
                label="Button text"
                value={editing.button_text}
                onChange={(value) => updateDraft("button_text", value)}
                placeholder="BOOK AN APPOINTMENT"
              />
              <Field
                label="Button link"
                value={editing.button_link}
                onChange={(value) => updateDraft("button_link", value)}
                placeholder="/#booking"
              />
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.is_active}
                  onChange={(event) =>
                    updateDraft("is_active", event.target.checked)
                  }
                  className="h-4 w-4 accent-[#0f9d8a]"
                />
                Show this slide on the homepage
              </label>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0f9d8a] px-5 text-sm font-bold text-white transition hover:bg-[#0b806f] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save slide"}
                </button>
                <button
                  type="button"
                  onClick={closeEditor}
                  className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          Loading hero slides...
        </p>
      ) : slides.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          No hero slides yet. The homepage will use its current Hero &amp; Stats settings until you add one.
        </p>
      ) : (
        <div className="space-y-3">
          {slides.map((slide, index) => (
            <article
              key={slide.id}
              className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:grid-cols-[180px_minmax(0,1fr)_auto] sm:items-center sm:p-4"
            >
              <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={slide.image_url}
                  alt=""
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-bold text-slate-900">
                    {slide.headline}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                      slide.is_active
                        ? "bg-teal-50 text-teal-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {slide.is_active ? "Visible" : "Hidden"}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-slate-500">
                  {slide.small_label || "No small label"}
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">
                  {slide.button_text} · {slide.button_link}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => void move(index, -1)}
                  disabled={index === 0}
                  aria-label="Move slide up"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void move(index, 1)}
                  disabled={index === slides.length - 1}
                  aria-label="Move slide down"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void changeActive(slide)}
                  aria-label={slide.is_active ? "Hide slide" : "Show slide"}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  {slide.is_active ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => editSlide(slide)}
                  className="rounded-lg px-3 py-2 text-xs font-bold text-teal-700 hover:bg-teal-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void remove(slide)}
                  aria-label="Delete slide"
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
}) {
  const common =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100";
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          rows={label === "Headline" ? 3 : 4}
          className={common}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          className={common}
        />
      )}
    </label>
  );
}
