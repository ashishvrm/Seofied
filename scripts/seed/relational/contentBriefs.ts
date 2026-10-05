/** Briefs for the sample content pieces, keyed by prototype content id. */
export type SampleContentBrief = { outline: string[]; questions: string[]; targetWordCount: number };

export const SAMPLE_CONTENT_BRIEFS: Record<string, SampleContentBrief> = {
  c1: {
    outline: [
      'What it is and who it’s for',
      'How it works at Halcyon',
      'Cost, insurance and copays',
      'What to expect in your first visit',
      'Questions people ask AI assistants',
    ],
    questions: ['Does insurance cover online therapy?', 'Is Halcyon in network with Aetna?', 'How much is a session without insurance?'],
    targetWordCount: 1800,
  },
  c2: {
    outline: [
      'When to see a psychiatrist instead of a therapist',
      'How telehealth psychiatry works in New York',
      'Prescriptions, refills and pharmacies',
      'Insurance and self-pay costs',
      'Booking your first appointment',
    ],
    questions: [
      'Can a telehealth psychiatrist prescribe medication in New York?',
      'How fast can I see an online psychiatrist?',
      'Do online psychiatrists take insurance?',
    ],
    targetWordCount: 1600,
  },
  c3: {
    outline: [
      'Signs of ADHD in adults',
      'Who can diagnose ADHD online',
      'The assessment, step by step',
      'Treatment options after a diagnosis',
      'What it costs',
    ],
    questions: ['Can you get an ADHD diagnosis online?', 'How long does an adult ADHD assessment take?', 'Can telehealth prescribe ADHD medication?'],
    targetWordCount: 2000,
  },
  c4: {
    outline: [
      'How online therapy helps anxiety',
      'Types of therapy that work (CBT, ACT)',
      'Choosing the right therapist',
      'What sessions look like',
      'Cost and insurance',
    ],
    questions: ['Is online therapy effective for anxiety?', 'How many sessions does anxiety therapy take?', 'What is the best type of therapy for anxiety?'],
    targetWordCount: 1800,
  },
  c5: {
    outline: ['What a visit costs with and without insurance', 'Membership vs. pay-per-visit', 'Prescriptions and lab costs', 'How Halcyon compares'],
    questions: ['How much does Halcyon Health cost?', 'Does Halcyon take insurance?', 'Is there a Halcyon membership fee?'],
    targetWordCount: 1200,
  },
  c6: {
    outline: ['What you can be seen for the same day', 'How to book and how fast it is', 'Prescriptions and follow-ups', 'When to go in person instead'],
    questions: ['Can I see a doctor online today?', 'What can an online doctor treat?', 'How much is a same-day online visit?'],
    targetWordCount: 1400,
  },
  c7: {
    outline: ['UTI symptoms and when to get help', 'How online UTI treatment works', 'Antibiotics and pharmacy pickup', 'When to see someone in person'],
    questions: ['Can you get UTI antibiotics online?', 'How fast does online UTI treatment work?', 'Is online UTI treatment covered by insurance?'],
    targetWordCount: 1300,
  },
};
