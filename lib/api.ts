import {
  convertTaggedFmToUnicode,
  convertJsxToUnicode,
  convertSubjectObjectToUnicode,
  isFmSinhalaText
} from './sinhalaConverter';
import {
  getDemoPagesSummary,
  getDemoPageConfig,
  saveDemoPageConfig,
  resetDemoPagesStore
} from './demoData';

export type BackendMode = 'checking' | 'live' | 'demo';

const DEMO_TOKEN = 'demo-admin-token-v1';
const FORCE_DEMO_KEY = 'alphamind_force_demo_mode';

function getApiBaseUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_MAIN_PLATFORM_API;
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    if (!envUrl || envUrl.startsWith('http://')) {
      return '/api/proxy';
    }
  }
  return envUrl || '/api/proxy';
}

const API_BASE_URL = getApiBaseUrl();

function isBackendConfigured(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
    return false;
  }
  const explicitApi = process.env.NEXT_PUBLIC_MAIN_PLATFORM_API;
  const backendOrigin = process.env.NEXT_PUBLIC_BACKEND_URL;
  const hasRemoteApi = Boolean(explicitApi && explicitApi !== '/api/proxy');
  return Boolean(backendOrigin || hasRemoteApi);
}

export function isDemoModeForced(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') return true;
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(FORCE_DEMO_KEY) === 'true';
  } catch {
    return false;
  }
}

let currentBackendMode: BackendMode =
  !isBackendConfigured() ? 'demo' : 'checking';

const modeListeners = new Set<(mode: BackendMode) => void>();

function setBackendMode(mode: BackendMode) {
  if (currentBackendMode === mode) return;
  currentBackendMode = mode;
  modeListeners.forEach((listener) => listener(mode));
}

export function getBackendMode(): BackendMode {
  return currentBackendMode;
}

export function subscribeBackendMode(listener: (mode: BackendMode) => void): () => void {
  modeListeners.add(listener);
  return () => {
    modeListeners.delete(listener);
  };
}

export function setDemoModeForced(forced: boolean) {
  if (typeof window !== 'undefined') {
    try {
      if (forced) {
        window.localStorage.setItem(FORCE_DEMO_KEY, 'true');
      } else {
        window.localStorage.removeItem(FORCE_DEMO_KEY);
      }
    } catch {
      // ignore storage issues
    }
  }
  if (forced || !isBackendConfigured()) {
    setBackendMode('demo');
  } else {
    setBackendMode('checking');
  }
}

export function resetDemoData() {
  resetDemoPagesStore();
}

function shouldUseDemoImmediately(): boolean {
  return currentBackendMode === 'demo' || isDemoModeForced() || !isBackendConfigured();
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = 3500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function isGatewayOrMissingError(status: number): boolean {
  return status === 404 || status >= 500;
}

export interface LessonItem {
  id: string;
  title: string;
  duration?: string;
  videoUrl?: string;
  completed?: boolean;
  lessonNumber?: string | number;
  description?: string;
  objectives?: unknown;
  transcript?: unknown;
  resources?: unknown;
  studyMaterials?: unknown;
}

export interface ChapterItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

export interface PageItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  imageUrl?: string;
  iconName?: string;
  link?: string;
  badgeText?: string;
  badgeColor?: string;
  price?: string;
  isVisible: boolean;
  order: number;
  chapters?: ChapterItem[];
}

export interface PageSection {
  id: string;
  title: string;
  subtitle?: string;
  isVisible: boolean;
  items: PageItem[];
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  badgeText?: string;
}

export interface PageConfig {
  slug: string;
  title: string;
  subtitle?: string;
  heroSlides: HeroSlide[];
  sections: PageSection[];
  isPublished: boolean;
  updatedAt?: string;
}

export interface PageSummary {
  slug: string;
  title: string;
  subtitle?: string;
  sectionsCount: number;
  itemsCount: number;
  heroSlidesCount: number;
  isPublished: boolean;
  updatedAt?: string;
}

function demoLoginResult(username: string, password: string) {
  if (username.trim() === 'admin' && password === 'admin123') {
    return { success: true, token: DEMO_TOKEN, demo: true };
  }
  throw new Error('Invalid demo credentials (use admin / admin123)');
}

export async function adminLogin(username: string, password: string) {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    return demoLoginResult(username, password);
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      },
      4500
    );

    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      return demoLoginResult(username, password);
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      setBackendMode('demo');
      return demoLoginResult(username, password);
    }

    setBackendMode('live');
    if (!res.ok) {
      throw new Error(data.detail || 'Login failed');
    }
    return data;
  } catch (err) {
    if (err instanceof Error && err.message && !err.name.includes('Abort') && !err.message.includes('fetch')) {
      // Real auth error from live backend
      throw err;
    }
    setBackendMode('demo');
    return demoLoginResult(username, password);
  }
}

export async function verifyAdminToken(token: string) {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    return { success: true, valid: token.startsWith('demo-'), demo: true };
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/admin/verify`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
      3500
    );

    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      return { success: true, valid: token.startsWith('demo-'), demo: true };
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      setBackendMode('demo');
      return { success: true, valid: token.startsWith('demo-'), demo: true };
    }

    setBackendMode('live');
    return data;
  } catch {
    setBackendMode('demo');
    return { success: true, valid: token.startsWith('demo-'), demo: true };
  }
}

export async function fetchPagesSummary(): Promise<PageSummary[]> {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    return getDemoPagesSummary();
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/pages`, { cache: 'no-store' }, 3500);
    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      return getDemoPagesSummary();
    }
    const json = await res.json().catch(() => null);
    if (json && json.success && Array.isArray(json.data)) {
      setBackendMode('live');
      return json.data;
    }
    setBackendMode('demo');
    return getDemoPagesSummary();
  } catch (error) {
    console.warn('Backend unavailable for pages summary, using Demo Mode:', error);
    setBackendMode('demo');
    return getDemoPagesSummary();
  }
}

export async function fetchPageConfig(slug: string): Promise<PageConfig | null> {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    return getDemoPageConfig(slug);
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/pages/${slug}`, { cache: 'no-store' }, 3500);
    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      return getDemoPageConfig(slug);
    }
    const json = await res.json().catch(() => null);
    if (json && json.success && json.data) {
      setBackendMode('live');
      return json.data;
    }
    if (res.ok && json && !json.success) {
      setBackendMode('live');
      return null;
    }
    setBackendMode('demo');
    return getDemoPageConfig(slug);
  } catch (error) {
    console.warn(`Backend unavailable for ${slug}, using Demo Mode:`, error);
    setBackendMode('demo');
    return getDemoPageConfig(slug);
  }
}

export async function savePageConfig(slug: string, config: Partial<PageConfig>, token?: string) {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    const saved = saveDemoPageConfig(slug, config);
    return { success: true, data: saved, demo: true };
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/pages/${slug}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(config),
      },
      5000
    );

    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      const saved = saveDemoPageConfig(slug, config);
      return { success: true, data: saved, demo: true };
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      setBackendMode('demo');
      const saved = saveDemoPageConfig(slug, config);
      return { success: true, data: saved, demo: true };
    }

    setBackendMode('live');
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to save configuration');
    }
    return data;
  } catch (err) {
    if (err instanceof Error && err.message && !err.name.includes('Abort') && !err.message.includes('fetch')) {
      throw err;
    }
    setBackendMode('demo');
    const saved = saveDemoPageConfig(slug, config);
    return { success: true, data: saved, demo: true };
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file: File): Promise<string> {
  if (shouldUseDemoImmediately()) {
    setBackendMode('demo');
    return readFileAsDataUrl(file);
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/upload`,
      {
        method: 'POST',
        body: formData,
      },
      6000
    );

    if (isGatewayOrMissingError(res.status)) {
      setBackendMode('demo');
      return readFileAsDataUrl(file);
    }

    const data = await res.json().catch(() => null);
    if (!data || !res.ok || !data.url) {
      if (res.status >= 400 && res.status < 500 && data?.detail) {
        throw new Error(data.detail);
      }
      setBackendMode('demo');
      return readFileAsDataUrl(file);
    }

    setBackendMode('live');
    if (data.url.startsWith('/uploads/')) {
      if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
        return data.url;
      }
      const backendOrigin = process.env.NEXT_PUBLIC_BACKEND_URL || API_BASE_URL.replace(/\/api\/main-platform\/?$/, '');
      return `${backendOrigin}${data.url}`;
    }
    return data.url;
  } catch (err) {
    if (err instanceof Error && err.message && !err.name.includes('Abort') && !err.message.includes('fetch')) {
      throw err;
    }
    setBackendMode('demo');
    return readFileAsDataUrl(file);
  }
}

interface RawLessonInput {
  id?: string | number;
  lessonNumber?: string | number;
  title?: string;
  duration?: string;
  completed?: boolean;
  videoUrl?: string;
  description?: string;
  objectives?: unknown;
  transcript?: unknown;
  resources?: unknown;
  studyMaterials?: unknown;
}

interface RawChapterInput {
  id?: string | number;
  title?: string;
  dropdownHeading?: string;
  lessons?: RawLessonInput[];
}

interface RawSubjectRoot {
  title?: string;
  description?: string;
  grade?: string;
  chapters?: RawChapterInput[];
  [key: string]: unknown;
}

export function parseSubjectFromJsx(
  jsxContent: string,
  imageUrl: string = '/images/Poster12.jpg',
  badgeColor: string = '#ec4899'
): PageItem {
  let varName = 'SubjectData';
  const constMatch =
    jsxContent.match(/export\s+const\s+(\w+)\s*=/m) ||
    jsxContent.match(/(?:const|var|let)\s+(\w+)\s*=/m);
  if (constMatch) {
    varName = constMatch[1];
  }

  const cleaned = jsxContent
    .trim()
    .replace(/^export\s+default\s+/m, 'return ')
    .replace(/^export\s+const\s+\w+\s*=/m, 'return ')
    .replace(/^(const|var|let)\s+\w+\s*=/m, 'return ')
    .replace(/;\s*$/, '');

  let rawData: Record<string, unknown> | null = null;
  try {
    rawData = new Function(cleaned)() as Record<string, unknown>;
  } catch {
    try {
      const wrapped = `var __out; ${jsxContent
        .replace(/export\s+const\s+\w+\s*=/m, '__out =')
        .replace(/export\s+default\s+/, '__out =')}; return __out;`;
      rawData = new Function(wrapped)() as Record<string, unknown>;
    } catch (e2: unknown) {
      console.error('Failed to parse JSX subject object:', e2);
      const message = e2 instanceof Error ? e2.message : String(e2);
      throw new Error(`Failed to parse JavaScript object: ${message}`);
    }
  }

  if (!rawData || typeof rawData !== 'object') {
    throw new Error('Parsed subject data is empty or invalid.');
  }

  const rootKey = Object.keys(rawData)[0];
  const candidate = rootKey ? rawData[rootKey] : null;
  const root: RawSubjectRoot =
    candidate &&
    typeof candidate === 'object' &&
    ('title' in candidate || 'chapters' in candidate)
      ? (candidate as RawSubjectRoot)
      : (rawData as RawSubjectRoot);

  const subjectTitle = convertTaggedFmToUnicode(root.title || varName);
  const rawDropdownHeading =
    (root.chapters && root.chapters[0] && root.chapters[0].dropdownHeading) ||
    `${subjectTitle} Syllabus`;
  const dropdownHeading = convertTaggedFmToUnicode(rawDropdownHeading);

  const formattedChapters: ChapterItem[] = (root.chapters || []).map((ch, idx) => ({
    id: 'ch-' + (ch.id || idx + 1),
    title: convertTaggedFmToUnicode(ch.title || `Chapter ${idx + 1}`),
    lessons: (ch.lessons || []).map((les, lIdx) => {
      const rawLessonNum =
        les.lessonNumber !== undefined
          ? les.lessonNumber
          : les.id !== undefined && !String(les.id).startsWith('les-')
          ? les.id
          : `${idx + 1}.${lIdx + 1}`;
      return {
        id: 'les-' + (les.id || lIdx + 1),
        lessonNumber: rawLessonNum,
        title: convertTaggedFmToUnicode(les.title || `Lesson ${lIdx + 1}`),
        duration: les.duration || '8m 00s',
        completed: Boolean(les.completed),
        videoUrl: les.videoUrl || '',
        description: convertTaggedFmToUnicode(
          les.description ||
          (les.objectives
            ? Array.isArray(les.objectives)
              ? les.objectives.join(', ')
              : String(les.objectives)
            : '')
        ),
        ...(les.objectives ? { objectives: convertSubjectObjectToUnicode(les.objectives) } : {}),
        ...(les.transcript ? { transcript: convertSubjectObjectToUnicode(les.transcript) } : {}),
        ...(les.resources ? { resources: convertSubjectObjectToUnicode(les.resources) } : {}),
        ...(les.studyMaterials ? { studyMaterials: les.studyMaterials } : {})
      };
    })
  }));

  const subjectItem: PageItem = {
    id: 'subj-' + varName.toLowerCase(),
    title: subjectTitle,
    subtitle: dropdownHeading,
    description: convertTaggedFmToUnicode(
      root.description || `Complete syllabus and lessons for ${subjectTitle}`
    ),
    category: 'Syllabus',
    imageUrl: imageUrl || '/images/Poster12.jpg',
    badgeText: root.grade || 'Grade 7',
    badgeColor: badgeColor || '#ec4899',
    price: `${formattedChapters.length} Chapters`,
    isVisible: true,
    order: 1,
    chapters: formattedChapters
  };

  return subjectItem;
}

export async function importSubjectJsx(
  jsxContent: string,
  imageUrl?: string,
  badgeColor?: string,
  autoConvertUnicode: boolean = true
) {
  const effectiveJsx = autoConvertUnicode && isFmSinhalaText(jsxContent)
    ? convertJsxToUnicode(jsxContent)
    : jsxContent;

  const subjectItem = parseSubjectFromJsx(effectiveJsx, imageUrl, badgeColor);

  let processedJsx = effectiveJsx.trim();
  const exportConstMatch = processedJsx.match(/^export\s+const\s+(\w+)\s*=/m);
  if (exportConstMatch) {
    const varName = exportConstMatch[1];
    processedJsx = processedJsx.replace(/^export\s+const\s+/, 'const ');
    if (!processedJsx.includes('module.exports')) {
      processedJsx += `\nif (typeof module !== 'undefined') { module.exports = ${varName}; }`;
    }
  } else if (/^export\s+default/m.test(processedJsx)) {
    processedJsx = processedJsx.replace(/^export\s+default\s+/, 'const _defaultExport = ');
    if (!processedJsx.includes('module.exports')) {
      processedJsx += `\nif (typeof module !== 'undefined') { module.exports = _defaultExport; }`;
    }
  }

  let backendSucceeded = false;
  let backendResponse: { success: boolean; message?: string; detail?: string; data?: PageItem } | null = null;

  if (!shouldUseDemoImmediately()) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/import-subject`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jsxContent: processedJsx,
            rawJsxContent: jsxContent,
            subjectItem,
            parsedData: subjectItem,
            jsonContent: JSON.stringify(subjectItem),
            imageUrl: subjectItem.imageUrl,
            badgeColor: subjectItem.badgeColor
          }),
        },
        5000
      );
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        setBackendMode('live');
        backendSucceeded = true;
        backendResponse = data;
      } else if (isGatewayOrMissingError(res.status)) {
        setBackendMode('demo');
      }
    } catch (err) {
      console.warn('Network call to /import-subject failed, falling back:', err);
      setBackendMode('demo');
    }
  }

  if (backendSucceeded && backendResponse) {
    return backendResponse;
  }

  const homeConfig = await fetchPageConfig('home');
  const baseConfig: PageConfig = homeConfig || {
    slug: 'home',
    title: 'Main Platform Hub',
    subtitle: 'Explore subjects, live tools, AI agents, research, and interactive learning modules.',
    heroSlides: [],
    sections: [],
    isPublished: true
  };

  const sections = [...(baseConfig.sections || [])];
  let carouselSec = sections.find(
    (s) => s.id === 'sec-subjects-carousel' || s.title?.toLowerCase().includes('subject')
  );

  if (!carouselSec) {
    if (sections.length > 0) {
      carouselSec = sections[0];
    } else {
      carouselSec = {
        id: 'sec-subjects-carousel',
        title: 'Subject Carousels & Learning Modules',
        subtitle: 'Click any subject to view its full course contents in the left sidebar',
        isVisible: true,
        items: []
      };
      sections.push(carouselSec);
    }
  }

  const items = [...(carouselSec.items || [])];
  const existingIdx = items.findIndex((it) => it.id === subjectItem.id);
  if (existingIdx >= 0) {
    items[existingIdx] = subjectItem;
  } else {
    items.unshift(subjectItem);
  }
  carouselSec.items = items;

  await savePageConfig('home', {
    ...baseConfig,
    sections
  });

  const modeLabel = currentBackendMode === 'demo' ? 'Demo Store' : 'Database';
  return {
    success: true,
    message: `Successfully imported subject '${subjectItem.title}' into ${modeLabel}!`,
    data: subjectItem
  };
}
