import type { PageConfig, PageSummary } from './api';
import { allCourses } from '@/Data/data';
import { convertTaggedFmToUnicode } from './sinhalaConverter';

const DEMO_STORAGE_KEY = 'alphamind_demo_pages_v1';

function buildGenAiChapters() {
  const course = allCourses[1];
  if (!course?.chapters) return [];
  return course.chapters.map((ch, chIdx) => ({
    id: `ch-${ch.id ?? chIdx + 1}`,
    title: convertTaggedFmToUnicode(ch.title),
    lessons: (ch.lessons || []).map((les, lesIdx) => ({
      id: `les-${les.id ?? `${chIdx + 1}-${lesIdx + 1}`}`,
      lessonNumber: `${chIdx + 1}.${lesIdx + 1}`,
      title: convertTaggedFmToUnicode(les.title),
      duration: les.duration || '6m 00s',
      videoUrl: les.videoUrl || '',
      completed: Boolean(les.completed),
    })),
  }));
}

export function createInitialDemoPages(): Record<string, PageConfig> {
  const now = new Date().toISOString();

  return {
    home: {
      slug: 'home',
      title: 'Main Platform Hub',
      subtitle: 'Explore subjects, live tools, AI agents, research, and interactive learning modules.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [
        {
          id: 'hero-demo-1',
          title: 'Interactive Learning Studio (Demo Mode)',
          subtitle: 'Browse subjects below to inspect chapters & lessons, or open /admin to customize pages locally.',
          imageUrl: '/images/Poster1.jpg',
          buttonText: 'Open Admin Studio',
          buttonLink: '/admin',
          badgeText: 'Demo Preview',
        },
        {
          id: 'hero-demo-2',
          title: 'AI Research & Guided Courses',
          subtitle: 'Switch between modules using the left navigation rail and explore Sinhala & English syllabi.',
          imageUrl: '/images/Poster3.jpg',
          buttonText: 'Explore Courses',
          buttonLink: '/courses',
          badgeText: 'Featured',
        },
      ],
      sections: [
        {
          id: 'sec-subjects-carousel',
          title: 'Featured Subjects & Learning Modules',
          subtitle: 'Select any subject card to load its chapters and lessons in the sidebar',
          isVisible: true,
          items: [
            {
              id: 'subj-generative-ai',
              title: 'Generative AI Fundamentals',
              subtitle: 'Foundation Models, Prompting & Deployment',
              description: 'Understand generative AI, foundation models, prompt patterns, fine-tuning, and responsible deployment.',
              category: 'AI & Tech',
              imageUrl: '/images/Poster12.jpg',
              badgeText: 'Popular',
              badgeColor: '#d9ff3f',
              price: '4 Chapters',
              isVisible: true,
              order: 1,
              link: '/courses',
              chapters: buildGenAiChapters(),
            },
            {
              id: 'subj-sri-lankan-history',
              title: 'ශ්‍රී ලංකා ඉතිහාසය (History)',
              subtitle: 'Grade 7–11 | Sinhala Unicode Syllabus',
              description: 'අනුරාධපුර, පොළොන්නරු සහ මහනුවර යුගවල ඓතිහාසික තොරතුරු සහ පාඩම් මාලාව.',
              category: 'Syllabus',
              imageUrl: '/images/Poster8.jpg',
              badgeText: 'Grade 7',
              badgeColor: '#ec4899',
              price: '3 Chapters',
              isVisible: true,
              order: 2,
              link: '/short-note',
              chapters: [
                {
                  id: 'ch-hist-1',
                  title: '1. අනුරාධපුර රාජධානිය',
                  lessons: [
                    { id: 'les-hist-1-1', lessonNumber: '1.1', title: 'මහා වංශය සහ ඓතිහාසික මූලාශ්‍ර', duration: '7m 15s', completed: true },
                    { id: 'les-hist-1-2', lessonNumber: '1.2', title: 'පැරණි වාරි තාක්ෂණය සහ වැව් කර්මාන්තය', duration: '9m 40s', completed: false },
                  ],
                },
                {
                  id: 'ch-hist-2',
                  title: '2. පොළොන්නරු යුගය',
                  lessons: [
                    { id: 'les-hist-2-1', lessonNumber: '2.1', title: 'පළමුවන විජයබාහු සහ පරාක්‍රමබාහු රජු', duration: '8m 20s', completed: false },
                    { id: 'les-hist-2-2', lessonNumber: '2.2', title: 'පොළොන්නරු කලා හා වාස්තු විද්‍යාව', duration: '6m 50s', completed: false },
                  ],
                },
                {
                  id: 'ch-hist-3',
                  title: '3. යටත් විජිත සමය හා නිදහස් අරගලය',
                  lessons: [
                    { id: 'les-hist-3-1', lessonNumber: '3.1', title: '1818 සහ 1848 නිදහස් සටන්', duration: '10m 05s', completed: false },
                  ],
                },
              ],
            },
            {
              id: 'subj-mathematics',
              title: 'Applied Mathematics & Logic',
              subtitle: 'Algebra, Geometry & Problem Solving',
              description: 'Build fluency in core algebraic reasoning, geometric proofs, and quantitative analysis.',
              category: 'STEM',
              imageUrl: '/images/Poster7.jpg',
              badgeText: 'STEM Core',
              badgeColor: '#38bdf8',
              price: '3 Chapters',
              isVisible: true,
              order: 3,
              link: '/revision',
              chapters: [
                {
                  id: 'ch-math-1',
                  title: 'Algebraic Foundations',
                  lessons: [
                    { id: 'les-math-1-1', lessonNumber: '1.1', title: 'Linear Equations & Graphs', duration: '8m 12s', completed: true },
                    { id: 'les-math-1-2', lessonNumber: '1.2', title: 'Quadratic Expressions', duration: '11m 05s', completed: false },
                  ],
                },
                {
                  id: 'ch-math-2',
                  title: 'Geometry & Trigonometry',
                  lessons: [
                    { id: 'les-math-2-1', lessonNumber: '2.1', title: 'Triangles, Circles & Proofs', duration: '9m 30s', completed: false },
                    { id: 'les-math-2-2', lessonNumber: '2.2', title: 'Right-Angle Ratios', duration: '7m 45s', completed: false },
                  ],
                },
              ],
            },
            {
              id: 'subj-modern-science',
              title: 'Modern Science & Physics',
              subtitle: 'Mechanics, Energy & Matter',
              description: 'Hands-on visual lessons covering forces, waves, electricity, and chemical reactions.',
              category: 'Science',
              imageUrl: '/images/Poster10.jpg',
              badgeText: 'Lab Ready',
              badgeColor: '#34d399',
              price: '2 Chapters',
              isVisible: true,
              order: 4,
              link: '/research',
              chapters: [
                {
                  id: 'ch-sci-1',
                  title: 'Forces & Motion',
                  lessons: [
                    { id: 'les-sci-1-1', lessonNumber: '1.1', title: 'Newtonian Mechanics in Daily Life', duration: '6m 40s', completed: false },
                    { id: 'les-sci-1-2', lessonNumber: '1.2', title: 'Work, Energy & Power', duration: '8m 55s', completed: false },
                  ],
                },
                {
                  id: 'ch-sci-2',
                  title: 'Electricity & Waves',
                  lessons: [
                    { id: 'les-sci-2-1', lessonNumber: '2.1', title: 'Circuits, Voltage & Resistance', duration: '9m 10s', completed: false },
                  ],
                },
              ],
            },
            {
              id: 'subj-english-lit',
              title: 'English Literature & Writing',
              subtitle: 'Critical Reading & Essay Craft',
              description: 'Sharpen analytical reading, structured argument, and creative expression.',
              category: 'Languages',
              imageUrl: '/images/Poster14.jpg',
              badgeText: 'Featured',
              badgeColor: '#f59e0b',
              price: '2 Chapters',
              isVisible: true,
              order: 5,
              link: '/book',
              chapters: [
                {
                  id: 'ch-eng-1',
                  title: 'Reading & Comprehension',
                  lessons: [
                    { id: 'les-eng-1-1', lessonNumber: '1.1', title: 'Theme, Tone & Literary Devices', duration: '7m 00s', completed: false },
                    { id: 'les-eng-1-2', lessonNumber: '1.2', title: 'Analyzing Unseen Poetry', duration: '8m 15s', completed: false },
                  ],
                },
                {
                  id: 'ch-eng-2',
                  title: 'Structured Essay Writing',
                  lessons: [
                    { id: 'les-eng-2-1', lessonNumber: '2.1', title: 'Thesis & Evidence Flow', duration: '6m 30s', completed: false },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: 'sec-platform-hubs',
          title: 'Platform Workspaces',
          subtitle: 'Jump straight into specialized study and creation tools',
          isVisible: true,
          items: [
            {
              id: 'hub-ai-agent',
              title: 'AI Study Agent',
              subtitle: 'Guided Q&A and explanations',
              description: 'Ask questions on course concepts, summarize notes, and generate practice drills.',
              category: 'AI Tools',
              imageUrl: '/images/Poster2.jpg',
              badgeText: 'AI Agent',
              badgeColor: '#6366f1',
              isVisible: true,
              order: 1,
              link: '/ai-agent',
            },
            {
              id: 'hub-research',
              title: 'Research Workspace',
              subtitle: 'Deep-dive guides & references',
              description: 'Explore curated reading materials, FAQs, and structured research briefs.',
              category: 'Research',
              imageUrl: '/images/Poster4.jpg',
              badgeText: 'Research',
              badgeColor: '#0ea5e9',
              isVisible: true,
              order: 2,
              link: '/research',
            },
            {
              id: 'hub-short-notes',
              title: 'Short Notes & Revision',
              subtitle: 'Fast exam review cards',
              description: 'Review condensed summaries, key definitions, and high-yield exam takeaways.',
              category: 'Revision',
              imageUrl: '/images/Poster5.jpg',
              badgeText: 'Quick Review',
              badgeColor: '#10b981',
              isVisible: true,
              order: 3,
              link: '/short-note',
            },
          ],
        },
      ],
    },
    courses: {
      slug: 'courses',
      title: 'Courses & Dashboard',
      subtitle: 'Structured multi-chapter video and reading tracks.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [
        {
          id: 'sec-courses-main',
          title: 'Active Courses',
          subtitle: 'Continue where you left off',
          isVisible: true,
          items: [
            {
              id: 'course-genai',
              title: 'What Is Generative Artificial Intelligence?',
              subtitle: 'Pinar Seyhan Demirdag • 1h 3m',
              description: 'Learn the fundamentals of generative AI and how it transforms industries.',
              category: 'Course',
              imageUrl: '/images/Poster6.jpg',
              badgeText: 'Popular',
              badgeColor: '#a855f7',
              price: 'Free in Demo',
              isVisible: true,
              order: 1,
              link: '/courses',
              chapters: buildGenAiChapters(),
            },
          ],
        },
      ],
    },
    'exam-hub': {
      slug: 'exam-hub',
      title: 'Exam Hub',
      subtitle: 'Mock tests, past papers, and timed assessments.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    revision: {
      slug: 'revision',
      title: 'Revision Studio',
      subtitle: 'Focused recap sessions and concept checklists.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    'short-note': {
      slug: 'short-note',
      title: 'Short Notes',
      subtitle: 'Concise study sheets for rapid recall.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    book: {
      slug: 'book',
      title: 'Digital Library',
      subtitle: 'Textbooks, workbooks, and reference guides.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    research: {
      slug: 'research',
      title: 'Research Lab',
      subtitle: 'Topic exploration, FAQs, and career insights.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    audio: {
      slug: 'audio',
      title: 'Audio & Podcasts',
      subtitle: 'Listen-and-learn episodes and revision briefings.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    'gaming-hub': {
      slug: 'gaming-hub',
      title: 'Gaming Hub',
      subtitle: 'Gamified quizzes and interactive challenges.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    live: {
      slug: 'live',
      title: 'Live Classes',
      subtitle: 'Scheduled interactive sessions and replays.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    'ai-agent': {
      slug: 'ai-agent',
      title: 'AI Agent',
      subtitle: 'Intelligent tutoring and study workflow assistant.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    browser: {
      slug: 'browser',
      title: 'Resource Browser',
      subtitle: 'Curated web references and learning portals.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
    chatting: {
      slug: 'chatting',
      title: 'Study Chat',
      subtitle: 'Peer study rooms and mentor discussions.',
      isPublished: true,
      updatedAt: now,
      heroSlides: [],
      sections: [],
    },
  };
}

let inMemoryDemoPages: Record<string, PageConfig> | null = null;

function readDemoStore(): Record<string, PageConfig> {
  if (typeof window === 'undefined') {
    if (!inMemoryDemoPages) {
      inMemoryDemoPages = createInitialDemoPages();
    }
    return inMemoryDemoPages;
  }

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, PageConfig>;
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore localStorage parse/access issues and fall back to memory
  }

  const seeded = createInitialDemoPages();
  writeDemoStore(seeded);
  return seeded;
}

function writeDemoStore(pages: Record<string, PageConfig>) {
  inMemoryDemoPages = pages;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(pages));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function getDemoPagesSummary(): PageSummary[] {
  const pages = readDemoStore();
  return Object.values(pages).map((cfg) => ({
    slug: cfg.slug,
    title: cfg.title,
    subtitle: cfg.subtitle,
    sectionsCount: cfg.sections?.length || 0,
    itemsCount: (cfg.sections || []).reduce((acc, s) => acc + (s.items?.length || 0), 0),
    heroSlidesCount: cfg.heroSlides?.length || 0,
    isPublished: Boolean(cfg.isPublished),
    updatedAt: cfg.updatedAt,
  }));
}

export function getDemoPageConfig(slug: string): PageConfig | null {
  const pages = readDemoStore();
  return pages[slug] || null;
}

export function saveDemoPageConfig(slug: string, partial: Partial<PageConfig>): PageConfig {
  const pages = readDemoStore();
  const existing = pages[slug] || {
    slug,
    title: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    subtitle: '',
    heroSlides: [],
    sections: [],
    isPublished: true,
  };

  const updated: PageConfig = {
    ...existing,
    ...partial,
    slug,
    updatedAt: new Date().toISOString(),
  };

  pages[slug] = updated;
  writeDemoStore(pages);
  return updated;
}

export function resetDemoPagesStore(): Record<string, PageConfig> {
  const fresh = createInitialDemoPages();
  writeDemoStore(fresh);
  return fresh;
}
