"use client";

import type { FormEvent } from "react";
import Image from "next/image";
import type {
  GroupDivision,
  GroupHomeContent,
} from "@/lib/content";
import { optimizedLocalImage } from "@/lib/image-assets";

const iconOptions = [
  "Hospital",
  "Truck",
  "Pill",
  "Stethoscope",
  "HeartHandshake",
  "UsersRound",
  "BadgeCheck",
  "Clock3",
];

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const classes =
    "mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10";
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={classes}
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={classes}
        />
      )}
    </label>
  );
}

function IconField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold text-slate-500">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
      >
        {iconOptions.map((icon) => (
          <option key={icon} value={icon}>
            {icon}
          </option>
        ))}
      </select>
    </label>
  );
}

export function GroupHomeAdmin({
  content,
  setContent,
  save,
  upload,
}: {
  content: GroupHomeContent;
  setContent: (value: GroupHomeContent) => void;
  save: (event: FormEvent<HTMLFormElement>) => void;
  upload: (file: File, folder: string) => Promise<string | null>;
}) {
  const updateDivision = (
    index: number,
    patch: Partial<GroupDivision>,
  ) => {
    const divisions = content.divisions.map((division, current) =>
      current === index ? { ...division, ...patch } : division,
    );
    setContent({ ...content, divisions });
  };
  const uploadOne = async (
    event: React.ChangeEvent<HTMLInputElement>,
    onSuccess: (url: string) => void,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const url = await upload(file, "group-home");
      if (url) onSuccess(url);
    } catch (error) {
      console.error("[Admin] Group home image upload failed:", error);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">Group Home</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage the group homepage hero, three divisions and contact strip.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mb-5 inline-flex text-sm font-semibold text-teal-700 underline decoration-teal-300 underline-offset-4"
        >
          View live group homepage
        </a>
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Group name"
            value={content.hero_headline}
            onChange={(hero_headline) => setContent({ ...content, hero_headline })}
          />
          <Field
            label="Tagline"
            value={content.hero_tagline}
            onChange={(hero_tagline) => setContent({ ...content, hero_tagline })}
          />
          <Field
            label="Short paragraph"
            value={content.hero_subtext}
            multiline
            onChange={(hero_subtext) => setContent({ ...content, hero_subtext })}
          />
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-500">
              Group hero image
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  void uploadOne(event, (hero_image_url) =>
                    setContent({ ...content, hero_image_url }),
                  )
                }
                className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </label>
            {content.hero_image_url && (
              <div className="mt-3 flex items-start gap-3">
                <div className="relative h-32 w-full max-w-sm overflow-hidden rounded-xl bg-slate-100">
                  <Image
                    src={optimizedLocalImage(content.hero_image_url)}
                    alt="Group homepage hero preview"
                    fill
                    sizes="384px"
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setContent({ ...content, hero_image_url: "" })}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Division cards</h2>
        <div className="space-y-4">
          {content.divisions.map((division, index) => (
            <div
              key={division.id}
              className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 md:grid-cols-2"
            >
              <Field
                label={`${division.id} title`}
                value={division.title}
                onChange={(title) => updateDivision(index, { title })}
              />
              <Field
                label="Destination link"
                value={division.link}
                onChange={(link) => updateDivision(index, { link })}
              />
              <Field
                label="One-line description"
                value={division.description}
                onChange={(description) =>
                  updateDivision(index, { description })
                }
                multiline
              />
              <IconField
                label="Icon"
                value={division.icon}
                onChange={(icon) => updateDivision(index, { icon })}
              />
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500">
                  Optional division image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      void uploadOne(event, (image_url) =>
                        updateDivision(index, { image_url }),
                      )
                    }
                    className="mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </label>
                {division.image_url && (
                  <div className="mt-3 flex items-start gap-3">
                    <div className="relative h-24 w-40 overflow-hidden rounded-xl bg-slate-100">
                      <Image
                        src={optimizedLocalImage(division.image_url)}
                        alt={`${division.title} preview`}
                        fill
                        sizes="160px"
                        className="object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => updateDivision(index, { image_url: "" })}
                      className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Contact strip</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Contact heading"
            value={content.contact_heading}
            onChange={(contact_heading) =>
              setContent({ ...content, contact_heading })
            }
          />
          <Field
            label="Phone override (optional)"
            value={content.contact_phone}
            onChange={(contact_phone) =>
              setContent({ ...content, contact_phone })
            }
          />
          <Field
            label="WhatsApp override (optional)"
            value={content.contact_whatsapp}
            onChange={(contact_whatsapp) =>
              setContent({ ...content, contact_whatsapp })
            }
          />
          <Field
            label="Email override (optional)"
            value={content.contact_email}
            onChange={(contact_email) =>
              setContent({ ...content, contact_email })
            }
          />
          <p className="text-xs leading-5 text-slate-500 md:col-span-2">
            Leave the contact overrides blank to use the values in clinic settings.
          </p>
        </div>
      </section>
      <button
        type="submit"
        className="rounded-full bg-teal-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-teal-700"
      >
        Save group homepage
      </button>
    </form>
  );
}
