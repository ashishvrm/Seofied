import type { SignInStage } from './useSignInFlow';

export type StageCopy = { badge: string; headline: string; accent: string; subtitle: string };

/** "maya.reyes@…" → "Maya". */
function greetingName(email: string): string {
  const firstPart = email.split('@')[0].split(/[._-]/)[0];
  return firstPart ? firstPart[0].toUpperCase() + firstPart.slice(1) : 'there';
}

/** Headline, accent word and subtitle for each stage of the sign-in screen. */
export function copyForStage(stage: SignInStage, email: string): StageCopy {
  switch (stage) {
    case 'password':
      return { badge: 'Step 1 of 2', headline: 'Welcome back,', accent: `${greetingName(email)}.`, subtitle: 'Enter your password to continue.' };
    case 'singleSignOn':
      return { badge: 'Single sign-on', headline: 'Sign in to', accent: 'Seofied', subtitle: 'Use your work email. We’ll route you to the right sign-in.' };
    case 'resetRequest':
      return { badge: 'Password reset', headline: 'Reset your', accent: 'password', subtitle: 'We’ll email you a link that works for 30 minutes.' };
    case 'resetSent':
      return { badge: 'Password reset', headline: 'Check your', accent: 'inbox', subtitle: `We sent a reset link to ${email}. It expires in 30 minutes.` };
    case 'signUp':
      return { badge: 'New account', headline: 'Create your', accent: 'account', subtitle: 'Use the work email your admin added to the team.' };
    case 'signUpSent':
      return {
        badge: 'New account',
        headline: 'Check your',
        accent: 'inbox',
        subtitle: `We sent a confirmation link to ${email}. Open it to finish signing up.`,
      };
    default:
      return {
        badge: 'Premium & Enterprise',
        headline: 'Sign in to',
        accent: 'Seofied',
        subtitle: 'Use your work email. We’ll route you to the right sign-in.',
      };
  }
}
