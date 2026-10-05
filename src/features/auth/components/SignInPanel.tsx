'use client';

import type { FormEvent } from 'react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Accent, Button, Divider, FormError, ProgressBar, TextInput } from '@/components/ui';
import { copyForStage } from '../signInCopy';
import { useSignInFlow, type SignInFlow } from '../useSignInFlow';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import styles from './SignInPanel.module.scss';

const STAGES_WITH_CONTINUE = new Set(['email', 'password', 'resetRequest', 'signUp']);
const STAGES_WITH_PROVIDERS = new Set(['email', 'password']);

/** The sign-in form: work email first, then single sign-on or a password. */
export function SignInPanel({ initialError }: { initialError: string }) {
  const flow = useSignInFlow(initialError);
  const copy = copyForStage(flow.stage, flow.email.trim());

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void flow.submit();
  };

  return (
    <section className={styles.panel}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.header}>
          <span className={styles.badge}>{copy.badge}</span>
          <ThemeToggle appearance="link" />
        </div>
        <h1 className={styles.headline}>
          {copy.headline} <Accent>{copy.accent}</Accent>
        </h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>

        <StageFields flow={flow} />
        <FormError>{flow.error}</FormError>

        {STAGES_WITH_CONTINUE.has(flow.stage) ? (
          <Button type="submit" variant="primary" size="xl" fullWidth trailing="→" isBusy={flow.isBusy}>
            {flow.stage === 'signUp' ? 'Create account' : flow.stage === 'resetRequest' ? 'Send reset link' : 'Continue'}
          </Button>
        ) : null}

        {STAGES_WITH_PROVIDERS.has(flow.stage) ? (
          <>
            <Divider label="or" />
            <div className={styles.providers}>
              <Button size="lg" onClick={() => void flow.signInWithProvider('google')}>
                Google
              </Button>
              <Button size="lg" onClick={() => void flow.signInWithProvider('azure')}>
                Microsoft
              </Button>
            </div>
          </>
        ) : null}

        <FooterNote flow={flow} />
      </form>
    </section>
  );
}

function StageFields({ flow }: { flow: SignInFlow }) {
  switch (flow.stage) {
    case 'email':
    case 'resetRequest':
      return (
        <TextInput
          type="email"
          autoComplete="email"
          value={flow.email}
          onChange={(event) => flow.setEmail(event.target.value)}
          placeholder="name@company.com"
          aria-label="Work email"
          autoFocus
        />
      );
    case 'password':
      return (
        <>
          <button type="button" className={styles.emailChip} onClick={flow.backToEmail}>
            <span>{flow.email}</span>
            <span className={styles.change}>Change</span>
          </button>
          <TextInput
            type="password"
            autoComplete="current-password"
            value={flow.password}
            onChange={(event) => flow.setPassword(event.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoFocus
          />
          <button type="button" className={styles.inlineLink} onClick={flow.startPasswordReset}>
            Forgot password?
          </button>
        </>
      );
    case 'signUp':
      return (
        <>
          <TextInput
            value={flow.fullName}
            onChange={(event) => flow.setFullName(event.target.value)}
            placeholder="Your name"
            aria-label="Your name"
            autoComplete="name"
            autoFocus
          />
          <TextInput
            type="email"
            autoComplete="email"
            value={flow.email}
            onChange={(event) => flow.setEmail(event.target.value)}
            placeholder="name@company.com"
            aria-label="Work email"
          />
          <TextInput
            type="password"
            autoComplete="new-password"
            value={flow.password}
            onChange={(event) => flow.setPassword(event.target.value)}
            placeholder="Choose a password"
            aria-label="Choose a password"
          />
          <PasswordStrengthMeter password={flow.password} />
        </>
      );
    case 'singleSignOn':
      return (
        <div className={styles.notice}>
          <p className={styles.noticeTitle}>Your company uses single sign-on.</p>
          <ProgressBar value={flow.singleSignOnProgress} thickness="thin" track="tint" label="Redirecting to your identity provider" />
          <p className={styles.noticeDetail}>Taking you to your identity provider for {flow.email.split('@')[1]}…</p>
        </div>
      );
    case 'resetSent':
    case 'signUpSent':
      return (
        <div className={styles.notice}>
          <p className={styles.noticeTitle}>Didn’t get it? Check spam, or ask your admin — some workspaces only allow SSO.</p>
          <div className={styles.noticeActions}>
            <Button variant="primary" onClick={flow.backToEmail}>
              Back to sign in
            </Button>
            {flow.stage === 'resetSent' ? <Button onClick={flow.startPasswordReset}>Resend</Button> : null}
          </div>
        </div>
      );
  }
}

function FooterNote({ flow }: { flow: SignInFlow }) {
  if (flow.stage === 'signUp' || flow.stage === 'signUpSent') {
    return (
      <p className={styles.footnote}>
        Already have an account?{' '}
        <button type="button" className={styles.footLink} onClick={flow.backToEmail}>
          Sign in
        </button>
        .
      </p>
    );
  }
  return (
    <p className={styles.footnote}>
      We’ll detect single sign-on from your email domain. First time here?{' '}
      <button type="button" className={styles.footLink} onClick={flow.startSignUp}>
        Create your account
      </button>
      .
    </p>
  );
}
