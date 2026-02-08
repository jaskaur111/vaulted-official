import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PLAYBOOKS: 'vaulted_playbooks',
  PURCHASED: 'vaulted_purchased',
  CREDITS: 'vaulted_credits',
  USER_PLAYBOOKS: 'vaulted_user_playbooks',
  IS_MEMBER: 'vaulted_is_member',
  FREE_UNLOCKS: 'vaulted_free_unlocks',
  BIO_ENABLED: 'vaulted_bio_enabled',
  CREATOR_APPLICATION: 'vaulted_creator_application',
  NOTIFICATIONS: 'vaulted_notifications',
  TRUST_SCORE: 'vaulted_trust_score',
  REFUND_HISTORY: 'vaulted_refund_history',
  PURCHASE_HISTORY: 'vaulted_purchase_history',
  COMMITMENT_WINDOWS: 'vaulted_commitment_windows',
  ACCOUNT_FLAGS: 'vaulted_account_flags',
};

export interface Playbook {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  price: number;
  creatorName: string;
  creatorRole: string;
  verified: boolean;
  yearsExperience: number;
  previewText: string;
  fullContent: string;
  coverGradient: [string, string];
  purchaseCount: number;
  rating: number;
}

export interface UserPlaybook {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  price: number;
  content: string;
  earnings: number;
  salesCount: number;
  createdAt: string;
}

export interface VaultNotification {
  id: string;
  title: string;
  message: string;
  category: string;
  playbookId?: string;
  read: boolean;
  createdAt: string;
}

export interface PurchaseRecord {
  id: string;
  playbookId: string;
  price: number;
  purchasedAt: string;
  refunded: boolean;
  refundedAt?: string;
  commitmentLocked: boolean;
}

export interface TrustScore {
  totalPurchases: number;
  totalRefunds: number;
  ratio: number;
  flagged: boolean;
  suspended: boolean;
  lastUpdated: string;
}

export interface CommitmentWindow {
  playbookId: string;
  revealedAt: string;
  lockedAt?: string;
  refundable: boolean;
}

const SEED_PLAYBOOKS: Playbook[] = [
  {
    id: 'pb_1',
    title: 'The 72-Hour Post-Op Survival Guide',
    subtitle: 'What ICU nurses wish every patient knew before surgery',
    category: 'Medical',
    price: 15,
    creatorName: 'Sarah Chen, RN',
    creatorRole: '14-year ICU Veteran, Johns Hopkins',
    verified: true,
    yearsExperience: 14,
    previewText: 'The first 72 hours after major surgery determine 80% of your recovery trajectory. Most patients make critical mistakes in the first 6 hours...',
    fullContent: 'HOUR 0-6: THE GOLDEN WINDOW\n\nThe moment you wake from anesthesia, your body enters a critical metabolic state. Most patients instinctively try to sleep through it — this is wrong.\n\n1. BREATHING PROTOCOL\nEvery 30 minutes, perform 10 deep diaphragmatic breaths. Not chest breaths — belly breaths. Place your hand on your abdomen. If it doesn\'t rise, you\'re doing it wrong. This single action reduces pneumonia risk by 40%.\n\n2. THE HYDRATION MYTH\nNurses will offer you ice chips. Take them. But here\'s what they won\'t tell you: request room temperature water as soon as you can tolerate it. Cold water slows gastric motility. You need your gut moving.\n\n3. PAIN MANAGEMENT TIMING\nDon\'t wait until pain hits 7/10 to request medication. At 4/10, press the call button. Pain creates a cortisol cascade that impairs wound healing. The patients who recover fastest are the ones who stay ahead of the pain curve.\n\nHOUR 6-24: MOVEMENT IS MEDICINE\n\nYour surgeon will tell you to walk. What they won\'t specify is HOW to walk. Start with seated marching — lifting your knees while sitting on the bed edge. Do this for 5 minutes before standing. It prevents the blood pressure crash that makes most patients dizzy.\n\nThe specific ankle rotation protocol: 20 clockwise, 20 counter-clockwise, every hour you\'re awake. This is your DVT prevention insurance policy.\n\nHOUR 24-72: THE NUTRITION PLAYBOOK\n\nForget the hospital menu. Request these specific items:\n- Bone broth (collagen for wound healing)\n- Pineapple (bromelain reduces swelling)\n- High-protein yogurt (gut microbiome restoration)\n\nAvoid: carbonated drinks, red meat, anything with added sugar. Your inflammatory markers are already elevated — don\'t add fuel to the fire.',
    coverGradient: ['#8B0000', '#2D0000'],
    purchaseCount: 2847,
    rating: 4.9,
  },
  {
    id: 'pb_2',
    title: 'The Exact Script for a $50K Raise',
    subtitle: 'Word-for-word negotiation from a Fortune 100 HR Director',
    category: 'Career',
    price: 25,
    creatorName: 'Marcus Webb',
    creatorRole: 'Former VP HR, Amazon & Meta',
    verified: true,
    yearsExperience: 18,
    previewText: 'In 18 years of corporate HR, I\'ve seen thousands of salary negotiations. Only 3% of employees use the framework that actually works...',
    fullContent: 'THE PRE-NEGOTIATION PHASE (2 Weeks Before)\n\nBefore you ever say a number, you need three things:\n\n1. THE MARKET DATA STACK\nDon\'t just check Glassdoor. Layer three sources:\n- Levels.fyi (for tech) or Salary.com (for other industries)\n- Your company\'s internal pay band (HR is required to share this in many states)\n- Recruiter intelligence — reach out to 3 recruiters on LinkedIn, ask: "What\'s the market rate for [your role] at [comparable companies]?"\n\n2. THE TIMING FORMULA\nNever negotiate during annual review season. Everyone is asking. Instead, negotiate 6-8 weeks before fiscal year planning. This is when budgets are being SET, not spent.\n\n3. THE ANCHOR DOCUMENT\nCreate a one-page "Impact Brief" — not a resume. Structure:\n- Revenue generated or costs saved (with $ amounts)\n- Projects led and their business outcomes\n- Skills acquired that increased your market value\n\nTHE SCRIPT (Word for Word)\n\n"I want to talk about my compensation. I\'ve done significant research and want to share what I\'ve found."\n\n[Pause. Let them respond. Do NOT fill the silence.]\n\n"Based on market data from [sources], my role at this level commands $X-$Y. My current compensation is below the midpoint of this range."\n\n[Present your Impact Brief.]\n\n"Given my contributions — specifically [top 2 achievements with numbers] — I\'m requesting an adjustment to $Z."\n\nTHE CRITICAL RULES:\n- Name your number FIRST. The anchoring effect is real.\n- Never say "I think I deserve" — say "The market data shows"\n- If they say "Let me get back to you," say "I appreciate that. Can we set a follow-up for [specific date within 2 weeks]?"',
    coverGradient: ['#1B3A5C', '#0A1628'],
    purchaseCount: 5213,
    rating: 4.8,
  },
  {
    id: 'pb_3',
    title: 'How I Sold My Startup for $12M',
    subtitle: 'The 90-day playbook no advisor will give you for free',
    category: 'Business',
    price: 50,
    creatorName: 'David Park',
    creatorRole: '3x Founder, YC Alum (W18)',
    verified: true,
    yearsExperience: 11,
    previewText: 'My first two startups failed. The third sold for $12M. The difference wasn\'t the product — it was the 90-day exit strategy I reverse-engineered from 40 M&A transactions...',
    fullContent: 'DAY 1-30: THE POSITIONING PHASE\n\nBefore you talk to a single acquirer, you need to reframe your company from "startup" to "strategic asset." Here\'s how:\n\n1. THE ACQUIRER MAP\nList every company that could buy you. Not just competitors — think adjacent. My SaaS tool for restaurants was acquired by a POS company. We weren\'t competitors; we were complementary.\n\nFor each potential acquirer, answer:\n- What\'s their biggest strategic gap?\n- How does your product fill it?\n- What would it cost them to build vs. buy?\n\n2. THE METRICS THAT MATTER\nForget ARR if you\'re sub-$5M. Acquirers at this level care about:\n- Net Revenue Retention (>110% is gold)\n- Customer concentration (no single customer >15% of revenue)\n- Growth rate (>30% YoY minimum)\n- Gross margin (>70% for SaaS)\n\nDAY 30-60: THE RELATIONSHIP PHASE\n\nDon\'t hire a banker for deals under $20M. They take 5-7% and add minimal value at this level. Instead:\n\n1. Warm introductions to Corp Dev teams at your target acquirers\n2. "Strategic partnership" conversations (never say "acquisition")\n3. Get them using your product — trial, pilot, integration\n\nThe goal: make them realize they need you before you ever mention selling.\n\nDAY 60-90: THE CLOSE\n\nWhen you receive an LOI:\n- Always have at least 2 interested parties (even if one is lukewarm)\n- The no-shop clause is negotiable — limit it to 30 days\n- Escrow should be <15% of purchase price\n- Earnout is a trap — push for 80%+ cash at close',
    coverGradient: ['#4A2B0F', '#1A0F05'],
    purchaseCount: 1456,
    rating: 4.7,
  },
  {
    id: 'pb_4',
    title: 'The Landlord\'s Secret Playbook',
    subtitle: 'How to get $500/month off rent — from a property manager',
    category: 'Finance',
    price: 10,
    creatorName: 'Jennifer Okafor',
    creatorRole: 'Property Manager, 3,200+ units',
    verified: true,
    yearsExperience: 9,
    previewText: 'I manage 3,200 rental units across 4 states. Here are the exact leverage points tenants have that landlords pray you never discover...',
    fullContent: 'THE VACANCY COST FORMULA\n\nEvery landlord knows this number but prays you don\'t: the cost of a vacant unit is roughly 1.5-2x monthly rent when you factor in:\n- Lost rent during vacancy (avg 45 days)\n- Turnover costs (cleaning, painting, repairs): $1,500-$3,000\n- Marketing and showing costs\n- Application processing time\n\nThis means: keeping you at $500/month less is STILL more profitable than finding a new tenant.\n\nTHE NEGOTIATION TRIGGERS\n\n1. TIMING: Negotiate 60-90 days before lease renewal. NOT 30 days — that\'s too late.\n\n2. THE COMP PACKAGE: Pull 5 comparable units from Zillow/Apartments.com. Focus on:\n- Same bedroom count and square footage\n- Within 1 mile radius\n- Listed in the last 30 days\n- If they\'re listed LOWER than your current rent, you have leverage\n\n3. THE SCRIPT:\n"I\'ve enjoyed living here and want to stay. However, I\'ve noticed that comparable units in the area are listing for $X-$Y, which is [$amount] below my current rent. I\'d like to discuss adjusting my renewal rate to be more in line with the current market."\n\n4. THE ESCALATION:\nIf they push back, say: "I understand. Would you be open to discussing other concessions? Perhaps a parking spot, updated appliances, or a month of free rent spread across the lease?"\n\nInsider secret: parking spots and minor upgrades come out of a different budget than rent concessions. Property managers have more flexibility here.',
    coverGradient: ['#0D4A3A', '#041F19'],
    purchaseCount: 8901,
    rating: 4.9,
  },
  {
    id: 'pb_5',
    title: 'Surviving a Wrongful Termination',
    subtitle: 'Step-by-step from an employment attorney who\'s won 200+ cases',
    category: 'Legal',
    price: 35,
    creatorName: 'Rachel Torres, Esq.',
    creatorRole: 'Employment Attorney, 200+ wins',
    verified: true,
    yearsExperience: 16,
    previewText: 'Most wrongful termination cases are lost in the first 48 hours — not because the case is weak, but because the employee destroys their own evidence...',
    fullContent: 'THE FIRST 48 HOURS\n\nIf you\'ve just been fired and suspect it\'s wrongful, STOP. Do not post on social media. Do not send angry emails. Do not sign anything.\n\nSTEP 1: PRESERVE EVIDENCE (Hour 0-4)\n\nBefore your access is cut:\n- Forward any relevant emails to your PERSONAL email (performance reviews, discriminatory messages, HR complaints)\n- Screenshot any relevant Slack/Teams messages\n- Save your personnel file request (you have a legal right to this in most states)\n- Document who was in the room during termination and exactly what was said\n\nSTEP 2: THE DOCUMENTATION PROTOCOL (Hour 4-48)\n\nWrite a detailed timeline of events leading to termination:\n- Dates of any complaints you made (discrimination, safety, wage theft)\n- Names of witnesses to relevant incidents\n- Any promises made during hiring (verbal or written)\n- Performance reviews (especially positive ones)\n\nSTEP 3: UNDERSTAND YOUR LEVERAGE\n\nWrongful termination is stronger than you think if ANY of these apply:\n- You were fired within 6 months of filing an HR complaint\n- You were replaced by someone younger/different demographic\n- Your termination violated company\'s own progressive discipline policy\n- You were fired during FMLA leave or shortly after\n- You refused to do something illegal\n\nSTEP 4: THE DEMAND LETTER\n\nDo NOT sue immediately. Start with a demand letter. 70% of my cases settle at this stage. The letter should include:\n- Statement of facts\n- Legal violations identified\n- Settlement demand (typically 6-12 months salary + benefits)\n- 21-day response deadline',
    coverGradient: ['#3D1F5C', '#1A0D28'],
    purchaseCount: 3672,
    rating: 4.8,
  },
  {
    id: 'pb_6',
    title: 'The College Admissions Insider',
    subtitle: 'What Ivy League admissions officers actually look for',
    category: 'Education',
    price: 20,
    creatorName: 'Dr. Angela Morrison',
    creatorRole: 'Former Admissions Director, Columbia',
    verified: true,
    yearsExperience: 12,
    previewText: 'I read 47,000 applications during my 12 years at Columbia. The essays that get accepted share one trait that has nothing to do with writing ability...',
    fullContent: 'THE APPLICATION STACK RANK\n\nHere\'s what actually matters, in order:\n\n1. ACADEMIC INDEX (40%)\nGPA + Test Scores = your Academic Index. Here\'s the truth: if your AI is below the school\'s floor, nothing else matters. But above the floor, the difference between a 1520 and 1560 SAT is irrelevant.\n\n2. THE SPIKE (30%)\nForget being "well-rounded." We look for students with a SPIKE — deep excellence in one area. A national chess champion who also does community service beats a student with 12 mediocre activities every time.\n\n3. THE ESSAY (20%)\nThe essays that stand out share one trait: SPECIFICITY. Don\'t write about "overcoming adversity." Write about the specific Tuesday when everything changed and what you did about it.\n\nBad essay opener: "Growing up as an immigrant taught me resilience."\nGood essay opener: "The jar of kimchi my grandmother shipped from Seoul arrived broken, and I spent the afternoon scraping fermented cabbage off my college applications."\n\n4. RECOMMENDATIONS (10%)\nThe best recommendations come from teachers who can tell specific stories about you. "She\'s a great student" is useless. "She challenged my thesis on macroeconomics and then wrote a 20-page counter-argument that changed my own thinking" — that gets circled.\n\nTHE ADMISSIONS TIMELINE SECRET\n\nApply Early Decision if the school is your top choice. ED acceptance rates are typically 2-3x higher than Regular Decision. It\'s a binding commitment, but schools value demonstrated interest more than almost any other factor.\n\nThe yield rate game: schools NEED students who will actually attend. If you visit campus, attend info sessions, and email the regional admissions officer with specific questions, you\'re flagged as "high interest." This matters more than most families realize.',
    coverGradient: ['#1A3C5C', '#0A1A2D'],
    purchaseCount: 6234,
    rating: 4.6,
  },
];

export async function getPlaybooks(): Promise<Playbook[]> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.PLAYBOOKS);
    if (stored) return JSON.parse(stored);
    await AsyncStorage.setItem(KEYS.PLAYBOOKS, JSON.stringify(SEED_PLAYBOOKS));
    return SEED_PLAYBOOKS;
  } catch {
    return SEED_PLAYBOOKS;
  }
}

export async function getPurchasedIds(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.PURCHASED);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function purchasePlaybook(id: string): Promise<void> {
  const purchased = await getPurchasedIds();
  if (!purchased.includes(id)) {
    purchased.push(id);
    await AsyncStorage.setItem(KEYS.PURCHASED, JSON.stringify(purchased));
  }
}

export async function getCredits(): Promise<number> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.CREDITS);
    return stored ? parseInt(stored, 10) : 100;
  } catch {
    return 100;
  }
}

export async function setCredits(amount: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.CREDITS, amount.toString());
}

export async function spendCredits(amount: number): Promise<boolean> {
  const current = await getCredits();
  if (current < amount) return false;
  await setCredits(current - amount);
  return true;
}

export async function getUserPlaybooks(): Promise<UserPlaybook[]> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.USER_PLAYBOOKS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export async function saveUserPlaybook(playbook: UserPlaybook): Promise<void> {
  const existing = await getUserPlaybooks();
  existing.push(playbook);
  await AsyncStorage.setItem(KEYS.USER_PLAYBOOKS, JSON.stringify(existing));
}

export async function getIsMember(): Promise<boolean> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.IS_MEMBER);
    return stored === 'true';
  } catch {
    return false;
  }
}

export async function setIsMember(value: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.IS_MEMBER, value.toString());
}

export async function getFreeUnlocks(): Promise<number> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.FREE_UNLOCKS);
    return stored ? parseInt(stored, 10) : 0;
  } catch {
    return 0;
  }
}

export async function setFreeUnlocks(count: number): Promise<void> {
  await AsyncStorage.setItem(KEYS.FREE_UNLOCKS, count.toString());
}

export interface CreatorApplication {
  id: string;
  fullName: string;
  email: string;
  expertise: string;
  yearsExperience: string;
  credentials: string;
  playbookTeaser: string;
  linkedIn?: string;
  status: 'under_review' | 'approved' | 'declined';
  submittedAt: string;
}

export interface FeaturedExpert {
  id: string;
  name: string;
  role: string;
  specialty: string;
  accolade: string;
  initial: string;
  gradientColors: [string, string];
}

export const FEATURED_EXPERTS: FeaturedExpert[] = [
  {
    id: 'fe_1',
    name: 'Sarah Chen, RN',
    role: '14-Year ICU Veteran',
    specialty: 'Medical',
    accolade: '2,847 unlocks',
    initial: 'S',
    gradientColors: ['#8B0000', '#2D0000'],
  },
  {
    id: 'fe_2',
    name: 'Marcus Webb',
    role: 'Former VP HR, Amazon & Meta',
    specialty: 'Career',
    accolade: '5,213 unlocks',
    initial: 'M',
    gradientColors: ['#1B3A5C', '#0A1628'],
  },
  {
    id: 'fe_3',
    name: 'David Park',
    role: '3x Founder, YC Alum',
    specialty: 'Business',
    accolade: '$12M exit',
    initial: 'D',
    gradientColors: ['#4A2B0F', '#1A0F05'],
  },
  {
    id: 'fe_4',
    name: 'Jennifer Okafor',
    role: 'Property Mgr, 3,200+ units',
    specialty: 'Finance',
    accolade: '8,901 unlocks',
    initial: 'J',
    gradientColors: ['#0D4A3A', '#041F19'],
  },
  {
    id: 'fe_5',
    name: 'Rachel Torres, Esq.',
    role: 'Employment Attorney',
    specialty: 'Legal',
    accolade: '200+ wins',
    initial: 'R',
    gradientColors: ['#3D1F5C', '#1A0D28'],
  },
];

export async function getCreatorApplication(): Promise<CreatorApplication | null> {
  try {
    const stored = await AsyncStorage.getItem(KEYS.CREATOR_APPLICATION);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export async function submitCreatorApplication(
  app: Omit<CreatorApplication, 'id' | 'status' | 'submittedAt'>
): Promise<CreatorApplication> {
  const application: CreatorApplication = {
    ...app,
    id: 'ca_' + Date.now().toString() + Math.random().toString(36).substr(2, 9),
    status: 'under_review',
    submittedAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEYS.CREATOR_APPLICATION, JSON.stringify(application));
  return application;
}

export async function getNotifications(): Promise<VaultNotification[]> {
  const data = await AsyncStorage.getItem(KEYS.NOTIFICATIONS);
  return data ? JSON.parse(data) : [];
}

export async function addNotification(notification: Omit<VaultNotification, 'id' | 'read' | 'createdAt'>): Promise<void> {
  const existing = await getNotifications();
  const newNotif: VaultNotification = {
    ...notification,
    id: 'notif_' + Date.now().toString() + Math.random().toString(36).substr(2, 9),
    read: false,
    createdAt: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify([newNotif, ...existing]));
}

export async function markNotificationRead(id: string): Promise<void> {
  const existing = await getNotifications();
  const updated = existing.map(n => n.id === id ? { ...n, read: true } : n);
  await AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(updated));
}

export async function getPurchaseHistory(): Promise<PurchaseRecord[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.PURCHASE_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addPurchaseRecord(playbookId: string, price: number): Promise<PurchaseRecord> {
  const existing = await getPurchaseHistory();
  const record: PurchaseRecord = {
    id: 'pr_' + Date.now().toString() + Math.random().toString(36).substr(2, 9),
    playbookId,
    price,
    purchasedAt: new Date().toISOString(),
    refunded: false,
    commitmentLocked: false,
  };
  existing.push(record);
  await AsyncStorage.setItem(KEYS.PURCHASE_HISTORY, JSON.stringify(existing));
  return record;
}

export async function refundPurchase(playbookId: string): Promise<boolean> {
  const history = await getPurchaseHistory();
  const record = history.find(r => r.playbookId === playbookId && !r.refunded && !r.commitmentLocked);
  if (!record) return false;
  record.refunded = true;
  record.refundedAt = new Date().toISOString();
  await AsyncStorage.setItem(KEYS.PURCHASE_HISTORY, JSON.stringify(history));
  const credits = await getCredits();
  await setCredits(credits + record.price);
  const purchased = await getPurchasedIds();
  const updated = purchased.filter(id => id !== playbookId);
  await AsyncStorage.setItem(KEYS.PURCHASED, JSON.stringify(updated));
  return true;
}

export async function lockCommitment(playbookId: string): Promise<void> {
  const history = await getPurchaseHistory();
  const record = history.find(r => r.playbookId === playbookId && !r.refunded);
  if (record) {
    record.commitmentLocked = true;
    await AsyncStorage.setItem(KEYS.PURCHASE_HISTORY, JSON.stringify(history));
  }
  const windows = await getCommitmentWindows();
  const window = windows.find(w => w.playbookId === playbookId);
  if (window) {
    window.lockedAt = new Date().toISOString();
    window.refundable = false;
    await AsyncStorage.setItem(KEYS.COMMITMENT_WINDOWS, JSON.stringify(windows));
  }
}

export async function getCommitmentWindows(): Promise<CommitmentWindow[]> {
  try {
    const data = await AsyncStorage.getItem(KEYS.COMMITMENT_WINDOWS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function addCommitmentWindow(playbookId: string): Promise<CommitmentWindow> {
  const existing = await getCommitmentWindows();
  const window: CommitmentWindow = {
    playbookId,
    revealedAt: new Date().toISOString(),
    refundable: true,
  };
  existing.push(window);
  await AsyncStorage.setItem(KEYS.COMMITMENT_WINDOWS, JSON.stringify(existing));
  return window;
}

export async function getTrustScore(): Promise<TrustScore> {
  try {
    const data = await AsyncStorage.getItem(KEYS.TRUST_SCORE);
    if (data) return JSON.parse(data);
    return { totalPurchases: 0, totalRefunds: 0, ratio: 0, flagged: false, suspended: false, lastUpdated: new Date().toISOString() };
  } catch {
    return { totalPurchases: 0, totalRefunds: 0, ratio: 0, flagged: false, suspended: false, lastUpdated: new Date().toISOString() };
  }
}

export async function updateTrustScore(): Promise<TrustScore> {
  const history = await getPurchaseHistory();
  const totalPurchases = history.length;
  const totalRefunds = history.filter(r => r.refunded).length;
  const ratio = totalPurchases > 0 ? totalRefunds / totalPurchases : 0;
  const flagged = ratio > 0.15 && totalPurchases >= 3;
  const suspended = flagged;
  const score: TrustScore = {
    totalPurchases,
    totalRefunds,
    ratio,
    flagged,
    suspended,
    lastUpdated: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEYS.TRUST_SCORE, JSON.stringify(score));
  return score;
}
