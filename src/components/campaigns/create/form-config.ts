export const inputClass =
  "w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none";

export const selectClass =
  "w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none appearance-none";

export const labelClass =
  "block text-sm font-medium text-text-secondary mb-1.5";

export type CampaignForm = {
  name: string;
  description: string;
  type: string;
  goal: string;
  gameCategories: string[];
  thumbnail: string;
  ownerName: string;
  ownerLogo: string;
  language: string;
  startDate: string;
  endDate: string;
  adminNotes: string;
  platforms: string[];
  totalDeposit: string;
  cpmRate: string;
  minViewThreshold: string;
  maxPayoutPerClip: string;
  maxSubmissionsPerDay: string;
  requirements: string[];
  contentLinks: { linkType: string; label: string; url: string }[];
  captionInstructions: string;
  requiredHashtags: string;
  minVideoLength: string;
  ideaStarters: string[];
  faqItems: { question: string; answer: string }[];
  requireSound: boolean;
  soundUrl: string;
  requireApplication: boolean;
  requireDemographics: boolean;
  minTrustTier: string;
  bonusPrizeAmount: string;
  bonusPrizeDesc: string;
};

export type UpdateFn = (key: string, value: unknown) => void;

export const INITIAL_FORM: CampaignForm = {
  name: "",
  description: "",
  type: "GAMEPLAY",
  goal: "BRAND_AWARENESS",
  gameCategories: [],
  thumbnail: "",
  ownerName: "",
  ownerLogo: "",
  language: "en",
  startDate: "",
  endDate: "",
  adminNotes: "",
  platforms: [],
  totalDeposit: "",
  cpmRate: "",
  minViewThreshold: "0",
  maxPayoutPerClip: "",
  maxSubmissionsPerDay: "3",
  requirements: [""],
  contentLinks: [],
  captionInstructions: "",
  requiredHashtags: "",
  minVideoLength: "",
  ideaStarters: [""],
  faqItems: [],
  requireSound: false,
  soundUrl: "",
  requireApplication: false,
  requireDemographics: false,
  minTrustTier: "",
  bonusPrizeAmount: "",
  bonusPrizeDesc: "",
};
