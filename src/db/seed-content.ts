/**
 * Initial site content (SPEC.md Sections 6 and 9, plus details supplied by Jacob).
 *
 * This only runs once per database. After that, edit content in the database
 * (Neon console or Drizzle Studio now, the admin dashboard from Phase 4).
 * Changing this file does not change a database that has already been seeded.
 *
 * Do not add invented details here: no made-up URLs, metrics or achievements.
 */
import type {
  contactLinks,
  education,
  profile,
  projects,
} from "./schema";

type NewProfile = typeof profile.$inferInsert;
type NewProject = typeof projects.$inferInsert;
type NewEducation = typeof education.$inferInsert;
type NewContactLink = typeof contactLinks.$inferInsert;

export const SEED_KEY = "initial-content-v1";

/** Which seeded project the record player opens (by slug). */
export const featuredProjectSlug = "tried-it";

export const seedProfile: NewProfile = {
  id: 1,
  name: "Jacob Burgess",
  tagline: "Identifying problems. Building solutions. Creating value.",
  biography:
    "I’m drawn to solving complex problems and finding ways to help people and businesses achieve their goals. I study Business Analytics and Finance with a minor in Applied Artificial Intelligence at the University of Tennessee. Outside the classroom, I run a music poster design business and build interactive tools that address real-world problems. Both allow me to combine analytical thinking, creativity, and an entrepreneurial mindset while putting what I learn into practice.",
  careerInterests:
    "I am interested in consulting and financial planning and enjoy exploring how analytical thinking, creativity, and technology can solve practical problems.",
  personalInterests: null,
  musicalBackground:
    "Music has been a significant part of my life. I grew up playing piano and trumpet and now play guitar and bass in a band. Dire Straits is my favorite band, but I enjoy a wide variety of rock, country, R&B, and pop.",
  creativePursuits:
    "Outside of academics, I build AI-assisted applications and run a music poster design business.",
  performancePhotoUrl: null,
  performancePhotoAlt: null,
  resumeUrl: null,
  email: "jacob.burgess450@gmail.com",
};

export const seedEducation: NewEducation[] = [
  {
    institution: "University of Tennessee",
    degree: null,
    majors: ["Business Analytics", "Finance"],
    minors: ["Applied Artificial Intelligence"],
    graduationYear: 2029,
    isExpectedGraduation: true,
    sortOrder: 0,
  },
];

export const seedContactLinks: NewContactLink[] = [
  {
    kind: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/jacob-burgess4/",
    sortOrder: 0,
  },
];

export const seedProjects: NewProject[] = [
  {
    slug: "tried-it",
    title: "Tried It",
    status: "completed",
    isPublished: true,
    sortOrder: 0,
    description:
      "An app that lets you photograph grocery items and log preferences so you can remember what's worth buying again.",
    problem:
      "With so many variations of everyday products, my mom often struggled to remember which ones she had tried and whether she liked them. I built this app to eliminate that uncertainty and make it easier to shop based on past experiences.",
    role:
      "I independently built the app from concept to functional product, defining its features and designing the user experience through AI-assisted development.",
    result:
      "As my first AI-assisted development project, I successfully transformed an everyday problem into a functional application in a single day. Throughout the process, I developed my prompt engineering skills, strengthened my problem-solving abilities, and learned how to leverage AI to turn an idea into a practical solution. Initial user feedback was positive, though the app's long-term impact has yet to be measured.",
    skills: ["Problem-solving", "Product design", "Prompt engineering", "AI-assisted development"],
  },
  {
    slug: "fit-maker",
    title: "Fit Maker",
    status: "in_progress",
    isPublished: true,
    sortOrder: 1,
    description:
      "An app that generates stylish outfits from your existing wardrobe using an algorithm built around established fashion principles.",
    problem:
      "I often struggled to put together stylish outfits without feeling the need to purchase new clothes. Much of traditional fashion inspiration felt overly expressive or impractical for everyday wear, so I built an app that helps users make the most of their existing wardrobe while maintaining a natural, effortless style.",
    role:
      "I independently designed and developed the application using Claude Code, translating fashion principles such as color compatibility, fit, and proportions into an outfit-generation algorithm.",
    result:
      "I successfully transformed a subjective problem into a structured, rule-based solution. This project strengthened my ability to translate qualitative concepts into algorithmic logic while further developing my prompt engineering, analytical thinking, and AI-assisted development skills.",
    skills: [
      "Algorithmic thinking",
      "Analytical reasoning",
      "Product design",
      "Prompt engineering",
      "AI-assisted development",
    ],
  },
];
