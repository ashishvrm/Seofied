'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { queryKeys } from '@/data/queryKeys';
import { routes } from '@/domain/navigation/routes';
import { AuthFlowError, type OAuthProvider } from './AuthService';
import { isValidEmail, MINIMUM_PASSWORD_LENGTH } from './passwordStrength';
import { useAuthService } from './useAuthService';

export type SignInStage = 'email' | 'password' | 'singleSignOn' | 'resetRequest' | 'resetSent' | 'signUp' | 'signUpSent';

const SINGLE_SIGN_ON_HANDOFF_MS = 600;

/**
 * The sign-in screen's state machine: email → single sign-on or password (→ second factor),
 * plus account creation and password reset branches.
 */
export function useSignInFlow(initialError: string) {
  const auth = useAuthService();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [stage, setStage] = useState<SignInStage>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(initialError);
  const [isBusy, setIsBusy] = useState(false);
  const [singleSignOnProgress, setSingleSignOnProgress] = useState(0);
  const handoffTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(handoffTimer.current), []);

  const goTo = useCallback((next: SignInStage) => {
    setError('');
    setStage(next);
  }, []);

  const finishSignIn = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.session() });
    router.replace(routes.portfolio());
    router.refresh();
  }, [queryClient, router]);

  const handOffToSingleSignOn = useCallback(
    (url: string) => {
      goTo('singleSignOn');
      const step = 100 / (SINGLE_SIGN_ON_HANDOFF_MS / 60);
      handoffTimer.current = setInterval(() => {
        setSingleSignOnProgress((progress) => {
          if (progress + step < 100) return progress + step;
          clearInterval(handoffTimer.current);
          window.location.assign(url);
          return 100;
        });
      }, 60);
    },
    [goTo],
  );

  const runStep = useCallback(async (step: () => Promise<void>) => {
    setIsBusy(true);
    setError('');
    try {
      await step();
    } catch (thrown) {
      setError(thrown instanceof AuthFlowError ? thrown.message : 'Something went wrong. Please try again.');
    } finally {
      setIsBusy(false);
    }
  }, []);

  const submit = useCallback(
    () =>
      runStep(async () => {
        const trimmedEmail = email.trim();
        if (['email', 'resetRequest', 'signUp'].includes(stage) && !isValidEmail(trimmedEmail)) throw new AuthFlowError('That doesn’t look like a work email.');

        if (stage === 'email') {
          const singleSignOnUrl = await auth.findSingleSignOnUrl(trimmedEmail);
          if (singleSignOnUrl) return handOffToSingleSignOn(singleSignOnUrl);
          return goTo('password');
        }
        if (stage === 'password') {
          if (password.length < MINIMUM_PASSWORD_LENGTH) throw new AuthFlowError(`Passwords are at least ${MINIMUM_PASSWORD_LENGTH} characters.`);
          const result = await auth.signInWithPassword(trimmedEmail, password);
          setPassword('');
          if (result.status === 'needs_second_factor') return router.replace(routes.twoFactor());
          return finishSignIn();
        }
        if (stage === 'resetRequest') {
          await auth.sendPasswordReset(trimmedEmail);
          return goTo('resetSent');
        }
        if (stage === 'signUp') {
          if (!fullName.trim()) throw new AuthFlowError('Tell us your name.');
          if (password.length < MINIMUM_PASSWORD_LENGTH) throw new AuthFlowError(`Choose a password with at least ${MINIMUM_PASSWORD_LENGTH} characters.`);
          const needsConfirmation = await auth.signUp(trimmedEmail, password, fullName.trim());
          setPassword('');
          if (needsConfirmation) return goTo('signUpSent');
          return finishSignIn();
        }
      }),
    [auth, email, fullName, finishSignIn, goTo, handOffToSingleSignOn, password, router, runStep, stage],
  );

  const signInWithProvider = useCallback((provider: OAuthProvider) => runStep(() => auth.signInWithProvider(provider)), [auth, runStep]);

  return {
    stage,
    email,
    password,
    fullName,
    error,
    isBusy,
    singleSignOnProgress,
    setEmail,
    setPassword,
    setFullName,
    submit,
    signInWithProvider,
    backToEmail: () => {
      setPassword('');
      goTo('email');
    },
    startPasswordReset: () => goTo('resetRequest'),
    startSignUp: () => goTo('signUp'),
  };
}

export type SignInFlow = ReturnType<typeof useSignInFlow>;
