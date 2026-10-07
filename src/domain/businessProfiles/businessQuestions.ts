export type BusinessQuestion = {
  id: string;
  locationId: string | null;
  question: string;
  askedAt: string;
  isOwnerQuestion: boolean;
  answer: string | null;
  answeredAt: string | null;
};

/** Questions customers commonly ask healthcare providers; owners can pre-answer them as FAQs. */
export const COMMON_FAQ_QUESTIONS = [
  'Which insurance plans do you accept?',
  'Do you offer same-day appointments?',
  'Can I book a video visit instead of coming in?',
  'Do you see new patients?',
  'Which languages do your clinicians speak?',
] as const;
