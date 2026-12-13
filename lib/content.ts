import { createClient } from "@supabase/supabase-js";

export type SiteSettings = {
  hero_label: string;
  hero_headline: string;
  hero_subtext: string;
  hero_image_url: string;
  hero_mobile_image_url: string;
  updated_at: string;
  features_heading: string;
  features_subtext: string;
  stat_1_value: string;
  stat_1_label: string;
  stat_2_value: string;
  stat_2_label: string;
  stat_3_value: string;
  stat_3_label: string;
  stat_4_value: string;
  stat_4_label: string;
};
export type FeatureCard = {
  id: string;
  title: string;
  description: string;
  image_url: string | null;
  link: string;
  display_order: number;
  is_active: boolean;
};
export type Doctor = {
  id: string;
  name: string;
  title: string | null;
  department: string | null;
  description: string | null;
  photo_url: string | null;
  display_order: number;
  available_days?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  slot_minutes?: number | null;
  max_patients_per_slot?: number | null;
  slug?: string | null;
  gender?: string | null;
  qualifications?: string | null;
  experience_years?: number | null;
  nmc_number?: string | null;
  languages?: string | null;
  about?: string | null;
  education?: Array<{ degree: string; institute: string; year: string }> | null;
  expertise?: string[] | null;
  consultation_fee?: number | null;
  opd_note?: string | null;
  is_featured?: boolean | null;
  is_available?: boolean | null;
};
export type Specialty = {
  id: string;
  name: string;
  subtitle: string | null;
  icon: string | null;
  display_order: number;
  image_url?: string | null;
};
export type Location = {
  id: string;
  name: string;
  address: string | null;
  hours: string | null;
  phone: string | null;
  email: string | null;
  display_order?: number;
};
export type AboutWhyItem = {
  title: string;
  description: string;
};
export type AboutContent = {
  heading: string;
  paragraph: string;
  mission: string;
  vision: string;
  why_items: AboutWhyItem[];
  photo_url: string;
};
export type GroupDivision = {
  id: "hospital" | "medical-supplier" | "pharmacy";
  title: string;
  description: string;
  image_url: string;
  icon: string;
  link: string;
};
export type GroupHomeContent = {
  hero_headline: string;
  hero_tagline: string;
  hero_subtext: string;
  hero_image_url: string;
  divisions: GroupDivision[];
  contact_heading: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_email: string;
  updated_at: string;
};
export const defaultGroupHomeContent: GroupHomeContent = {
  hero_headline: "Suvida Medix",
  hero_tagline: "Care and services for every step.",
  hero_subtext:
    "Discover connected healthcare, medical supply solutions and pharmacy services from the Suvida Medix group.",
  hero_image_url: "/images/hero-main.jpg",
  divisions: [
    {
      id: "hospital",
      title: "Hospital",
      description: "Quality care with modern facilities",
      image_url: "/images/hero-main.jpg",
      icon: "Hospital",
      link: "/hospital",
    },
    {
      id: "medical-supplier",
      title: "Medical Supplier",
      description: "Reliable medical equipment supply",
      image_url: "",
      icon: "Truck",
      link: "/medical-supplier",
    },
    {
      id: "pharmacy",
      title: "Pharmacy",
      description: "Genuine medicines and services",
      image_url: "",
      icon: "Pill",
      link: "/pharmacy",
    },
  ],
  contact_heading: "Contact us today",
  contact_phone: "",
  contact_whatsapp: "",
  contact_email: "",
  updated_at: "",
};
export const defaultAboutContent: AboutContent = {
  heading: "Trusted care for every member of your family",
  paragraph:
    "Suvida Medix is a multi-specialty medical clinic that brings experienced doctors, modern diagnostics and caring staff together under one roof. From routine check-ups to specialist consultations, we make quality healthcare simple, affordable and close to home, so you and your family never have to run from one clinic to another.",
  mission:
    "To provide honest, compassionate and high-quality healthcare that every family can trust and afford.",
  vision:
    "To be the most trusted neighborhood clinic, known for caring doctors, accurate diagnosis and a smooth patient experience.",
  why_items: [
    { title: "Experienced specialists", description: "Many departments under one roof." },
    { title: "Modern lab & diagnostics", description: "Accurate reports, fast results." },
    { title: "Easy appointments", description: "Book online, by phone or on WhatsApp." },
    { title: "Patient-first care", description: "We listen, explain and care." },
    { title: "Transparent pricing", description: "No hidden charges." },
    { title: "Care for all ages", description: "From newborns to seniors." },
  ],
  photo_url: "/images/about-team.webp",
};
export type ClinicSettings = {
  id?: number;
  clinic_name: string | null;
  phone: string | null;
  emergency_phone: string | null;
  emergency_24x7: boolean;
  appointment_phone: string | null;
  landline: string | null;
  whatsapp_number: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  google_maps_link: string | null;
  google_maps_embed_url: string | null;
  opening_hours: string | null;
  opd_hours: string | null;
  saturday_hours: string | null;
  ambulance_phone: string | null;
  pharmacy_24x7: boolean;
  lab_hours: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  tiktok_url: string | null;
  youtube_url: string | null;
  booking_open: boolean;
};

function getServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (
    !url ||
    !key ||
    url.includes("YOUR_PROJECT_REF") ||
    key.includes("YOUR_SUPABASE_ANON_KEY")
  )
    return null;
  return createClient(url, key);
}

const fallbackSettings: SiteSettings = {
  hero_label: "YOUR FAMILY'S HEALTH PARTNER",
  hero_headline: "CARE THAT\nFEELS LIKE\nFAMILY",
  hero_image_url: "/images/hero-main.jpg",
  hero_mobile_image_url: "",
  updated_at: "",
  hero_subtext:
    "At Suvida Medix, every patient is treated like one of our own. Experienced doctors, honest advice and modern care, all under one roof and always close to home.",
  features_heading: "Everything you need for Better health—in one place.",
  features_subtext:
    "Healthcare shouldn’t require visiting multiple clinics, repeating your medical history, or waiting weeks for answers. Suvida connects specialists, diagnostics, and follow-up care into one coordinated experience.",
  stat_1_value: "20K+",
  stat_1_label: "Patients Served Successfully",
  stat_2_value: "30+",
  stat_2_label: "Board-Certified Specialists",
  stat_3_value: "18",
  stat_3_label: "Medical Departments",
  stat_4_value: "4.9/5",
  stat_4_label: "Average Patient Satisfaction",
};
const fallbackClinic: ClinicSettings = {
  clinic_name: "Suvida Medix",
  phone: "+977 974-3622500",
  emergency_phone: null,
  emergency_24x7: false,
  appointment_phone: "+977 974-3622500",
  landline: null,
  whatsapp_number: "+977 974-3622500",
  email: "suvidamedix@gmail.com",
  address: null,
  city: null,
  google_maps_link: null,
  google_maps_embed_url: null,
  opening_hours: null,
  opd_hours: null,
  saturday_hours: null,
  ambulance_phone: null,
  pharmacy_24x7: false,
  lab_hours: null,
  facebook_url: null,
  instagram_url: null,
  tiktok_url: null,
  youtube_url: null,
  booking_open: true,
};

export async function getSiteContent() {
  const client = getServerClient();
  if (!client) {
    console.warn(
      "[Supabase] Missing or placeholder environment variables; using fallback homepage content.",
    );
    return {
      settings: fallbackSettings,
      features: [] as FeatureCard[],
      doctors: [],
      specialties: [],
      locations: [],
      clinic: fallbackClinic,
      about: defaultAboutContent,
    };
  }

  const [
    settingsResult,
    featuresResult,
    doctorsResult,
    specialtiesResult,
    locationsResult,
    clinicResult,
  ] = await Promise.all([
    client.from("site_settings").select("*").limit(1).maybeSingle(),
    client
      .from("feature_cards")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    client
      .from("doctors")
      .select(
        "id,name,title,department,description,photo_url,display_order,available_days,start_time,end_time,slot_minutes,max_patients_per_slot,slug,gender,qualifications,experience_years,nmc_number,languages,about,education,expertise,consultation_fee,opd_note,is_featured,is_available",
      )
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    client
      .from("specialties")
      .select("id,name,subtitle,icon,display_order,image_url")
      .order("display_order", { ascending: true }),
    client.from("locations").select("*"),
    client.from("clinic_settings").select("*").eq("id", 1).maybeSingle(),
  ]);

  if (settingsResult.error)
    console.error(
      "[Supabase] site_settings fetch failed:",
      settingsResult.error.message,
    );
  if (featuresResult.error)
    console.error(
      "[Supabase] feature_cards fetch failed:",
      featuresResult.error.message,
    );
  if (doctorsResult.error)
    console.error(
      "[Supabase] doctors fetch failed:",
      doctorsResult.error.message,
    );
  if (specialtiesResult.error)
    console.error(
      "[Supabase] specialties fetch failed:",
      specialtiesResult.error.message,
    );
  if (locationsResult.error)
    console.error(
      "[Supabase] locations fetch failed:",
      locationsResult.error.message,
    );
  if (clinicResult.error)
    console.error(
      "[Supabase] clinic_settings fetch failed:",
      clinicResult.error.message,
    );
  const row = settingsResult.data as
    (Partial<SiteSettings> & Record<string, string | number | null>) | null;
  const settings: SiteSettings = {
    hero_label: row?.hero_label || fallbackSettings.hero_label,
    hero_headline: row?.hero_headline || fallbackSettings.hero_headline,
    hero_subtext: row?.hero_subtext || fallbackSettings.hero_subtext,
    hero_image_url: String(
      row?.hero_image_url || fallbackSettings.hero_image_url,
    ),
    hero_mobile_image_url: String(
      row?.hero_mobile_image_url || fallbackSettings.hero_mobile_image_url,
    ),
    updated_at: String(row?.updated_at || ""),
    features_heading:
      row?.features_heading || fallbackSettings.features_heading,
    features_subtext:
      row?.features_subtext || fallbackSettings.features_subtext,
    stat_1_value: String(
      row?.stat_1_value || row?.stat1_value || fallbackSettings.stat_1_value,
    ),
    stat_1_label: String(
      row?.stat_1_label || row?.stat1_label || fallbackSettings.stat_1_label,
    ),
    stat_2_value: String(
      row?.stat_2_value || row?.stat2_value || fallbackSettings.stat_2_value,
    ),
    stat_2_label: String(
      row?.stat_2_label || row?.stat2_label || fallbackSettings.stat_2_label,
    ),
    stat_3_value: String(
      row?.stat_3_value || row?.stat3_value || fallbackSettings.stat_3_value,
    ),
    stat_3_label: String(
      row?.stat_3_label || row?.stat3_label || fallbackSettings.stat_3_label,
    ),
    stat_4_value: String(
      row?.stat_4_value || row?.stat4_value || fallbackSettings.stat_4_value,
    ),
    stat_4_label: String(
      row?.stat_4_label || row?.stat4_label || fallbackSettings.stat_4_label,
    ),
  };
  const locations = ((locationsResult.data ?? []) as Location[]).sort(
    (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0),
  );
  return {
    settings,
    features: (featuresResult.data ?? []) as FeatureCard[],
    doctors: (doctorsResult.data ?? []) as Doctor[],
    specialties: (specialtiesResult.data ?? []) as Specialty[],
    locations,
    clinic: { ...fallbackClinic, ...((clinicResult.data ?? {}) as Partial<ClinicSettings>) },
    about: {
      heading:
        (clinicResult.data?.about_heading as string | null) ||
        defaultAboutContent.heading,
      paragraph:
        (clinicResult.data?.about_paragraph as string | null) ||
        defaultAboutContent.paragraph,
      mission:
        (clinicResult.data?.about_mission as string | null) ||
        defaultAboutContent.mission,
      vision:
        (clinicResult.data?.about_vision as string | null) ||
        defaultAboutContent.vision,
      why_items:
        (clinicResult.data?.about_why_items as AboutWhyItem[] | null) ||
        defaultAboutContent.why_items,
      photo_url:
        (clinicResult.data?.about_photo_url as string | null) ||
        defaultAboutContent.photo_url,
    } satisfies AboutContent,
  };
}

export async function getGroupHomeContent(): Promise<GroupHomeContent> {
  const client = getServerClient();
  if (!client) return defaultGroupHomeContent;
  const { data, error } = await client
    .from("group_home_content")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.error("[Supabase] group_home_content fetch failed:", error.message);
    return defaultGroupHomeContent;
  }
  if (!data) return defaultGroupHomeContent;
  const row = data as Partial<GroupHomeContent>;
  return {
    ...defaultGroupHomeContent,
    ...row,
    hero_image_url: row.hero_image_url || defaultGroupHomeContent.hero_image_url,
    divisions:
      Array.isArray(row.divisions) && row.divisions.length === 3
        ? row.divisions
        : defaultGroupHomeContent.divisions,
  };
}
