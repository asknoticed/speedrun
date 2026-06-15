import { z } from "zod";

const SOURCE_ROLE_HINT = [
  "alum",
  "speedrun_team",
  "a16z_employee",
  "scout",
  "other",
] as const;

export const SECTORS = [
  "Advertising/Marketing",
  "AI",
  "AI Models/Infrastructure",
  "AR/VR",
  "B2B",
  "B2C",
  "Creative Tools",
  "Dating",
  "Deep Tech",
  "Defense Tech",
  "Developer Tools",
  "EdTech",
  "Fintech",
  "Fitness",
  "Games Studio",
  "Healthcare",
  "Marketplace",
  "Media/Animation",
  "Publishing",
  "Real Money Gaming",
  "Robotics",
  "Social Networking",
  "UGC",
  "Web3",
  "Other",
] as const;

/** Region taxonomy from speedrun.a16z.com/companies. */
export const REGIONS = [
  "Africa",
  "America/Canada",
  "Central Asia",
  "East Asia",
  "Europe",
  "Latin America",
  "Middle East and North Africa",
  "Oceania",
  "Remote",
  "South Asia",
  "Southeast Asia",
] as const;

const sourceRefSchema = z.object({
  url: z.string().url(),
  role_hint: z.enum(SOURCE_ROLE_HINT),
  fetched_at: z.string().datetime(),
});

/**
 * Final shape stored in data/speedrun-directory.json and rendered by the
 * static page. Stage 5 enforces this schema before write.
 *
 * Single `location` field, normalized to "City, Country" by Stage 5. Picked
 * from LinkedIn first, then X (GitHub location is never populated in
 * practice). `region` is the inferred bucket from the Speedrun taxonomy,
 * used for the location filter chip in the UI.
 */
export const directoryEntrySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  current_role: z.string().nullable(),
  current_company: z.string().nullable(),
  cohort: z
    .string()
    .regex(/^SR\d{3}$/)
    .nullable(),
  location: z.string().nullable(),
  region: z.enum(REGIONS).nullable(),
  bio_snippet: z.string().nullable(),
  referral_strength: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  role_label: z.string().min(1),
  sector: z.enum(SECTORS),
  linkedin_url: z.string().url().nullable(),
  x_url: z.string().url().nullable(),
  github_login: z.string().nullable(),
  sources: z.array(sourceRefSchema).min(1),
});

export type DirectoryEntry = z.infer<typeof directoryEntrySchema>;

export const directoryFileSchema = z.array(directoryEntrySchema);
