'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Accent, Button, Card, EmptyState, Field, FormError, ScreenHero, TagInput, Text, TextInput, useToast } from '@/components/ui';
import { DataAccessError } from '@/data/DataAccessError';
import { useCreateClient } from '@/data/hooks/useSessionQueries';
import type { NewClientProject } from '@/domain/clients/client';
import { routes } from '@/domain/navigation/routes';
import { normalizeDomain } from '@/domain/web/domainName';
import { apiClient, ApiRequestError } from '@/lib/http/ApiClient';
import { classNames } from '@/lib/ui/classNames';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import styles from './Onboarding.module.scss';
import { OnboardingFrame } from './OnboardingFrame';

const STEPS = ['The client', 'Competitors & topics', 'Other sites'] as const;
const DOMAIN_MESSAGE = 'Enter a domain like example.com.';

type Draft = { name: string; website: string; industry: string; markets: string[]; competitors: string[]; topics: string[]; sites: string[] };

const EMPTY_DRAFT: Draft = { name: '', website: '', industry: '', markets: [], competitors: [], topics: [], sites: [] };

/** Adds a client in three short steps; AI can suggest competitors and topics from the website. */
export function NewClientWizard() {
  const { session, permissions } = useWorkspace();
  if (!permissions.canCreateClients)
    return (
      <OnboardingFrame>
        <EmptyState message="Client viewers can’t add clients. Ask someone on your team to add it." />
      </OnboardingFrame>
    );
  return <Wizard workspaceId={session.membership.workspaceId} />;
}

function Wizard({ workspaceId }: { workspaceId: string }) {
  const router = useRouter();
  const { showToast } = useToast();
  const createClient = useCreateClient(workspaceId);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [error, setError] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const update = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));
  const primaryDomain = normalizeDomain(draft.website);

  const problemWithStep = (): string | null => {
    if (step === 0 && !draft.name.trim()) return 'Enter the client’s name.';
    if (step === 0 && !primaryDomain) return 'Enter the client’s website, like example.com.';
    return null;
  };

  const next = () => {
    const problem = problemWithStep();
    if (problem) return setError(problem);
    setError('');
    if (step < STEPS.length - 1) setStep(step + 1);
    else create();
  };

  const suggest = async () => {
    setIsSuggesting(true);
    setError('');
    try {
      const advice = await apiClient.post<{ competitors: string[]; topics: string[] }>(`/api/workspaces/${workspaceId}/client-setup`, {
        name: draft.name,
        primaryDomain,
        industry: draft.industry,
        markets: draft.markets,
      });
      update({
        competitors: [...new Set([...draft.competitors, ...advice.competitors])],
        topics: [...new Set([...draft.topics, ...advice.topics])],
      });
      if (!advice.competitors.length && !advice.topics.length) setError('No suggestions this time. Add them yourself, or skip for now.');
    } catch (thrown) {
      setError(thrown instanceof ApiRequestError ? thrown.message : 'Suggestions aren’t available right now.');
    } finally {
      setIsSuggesting(false);
    }
  };

  const create = () => {
    const project: NewClientProject = {
      name: draft.name.trim(),
      primaryDomain: primaryDomain as string,
      industry: draft.industry.trim(),
      markets: draft.markets,
      sites: draft.sites.filter((domain) => domain !== primaryDomain).map((domain) => ({ domain, label: '' })),
      competitors: draft.competitors.filter((domain) => domain !== primaryDomain),
      topics: draft.topics,
    };
    createClient.mutate(project, {
      onSuccess: (client) => {
        showToast(`${project.name} added.`);
        router.push(routes.onboardingBuild(client));
      },
      onError: (thrown) =>
        setError(thrown instanceof DataAccessError && thrown.isLimitReached ? thrown.reason : 'We couldn’t add the client. Please try again.'),
    });
  };

  return (
    <OnboardingFrame>
      <ScreenHero
        eyebrow="New client"
        title={
          <>
            Add <Accent>{draft.name.trim() || 'a client'}</Accent>
          </>
        }
        description="A few details now; data starts arriving once tools are connected."
      />
      <ol className={styles.steps} aria-label="Steps">
        {STEPS.map((label, index) => (
          <li key={label} className={classNames(index === step && styles.stepCurrent)} aria-current={index === step ? 'step' : undefined}>
            {index + 1}. {label}
          </li>
        ))}
      </ol>
      <Card>
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            next();
          }}
        >
          {step === 0 ? (
            <>
              <Field label="Client name">
                <TextInput value={draft.name} onChange={(event) => update({ name: event.target.value })} maxLength={120} autoFocus />
              </Field>
              <Field label="Website" hint={primaryDomain ? `We’ll track ${primaryDomain}.` : 'The main site, like example.com.'}>
                <TextInput value={draft.website} onChange={(event) => update({ website: event.target.value })} placeholder="example.com" inputMode="url" />
              </Field>
              <Field label="Industry (optional)">
                <TextInput value={draft.industry} onChange={(event) => update({ industry: event.target.value })} maxLength={80} placeholder="e.g. Telehealth" />
              </Field>
              <Field isGroup label="Markets (optional)" hint="Countries or regions. Press Enter after each.">
                <TagInput values={draft.markets} onChange={(markets) => update({ markets })} label="Markets" placeholder="United States" max={20} />
              </Field>
            </>
          ) : step === 1 ? (
            <>
              <div className={styles.suggest}>
                <Text tone="muted">Not sure? Let AI suggest some from {primaryDomain}, then keep the ones that fit.</Text>
                <Button size="sm" onClick={suggest} isBusy={isSuggesting}>
                  Suggest with AI
                </Button>
              </div>
              <Field isGroup label="Search competitors" hint="Sites that compete for the same searches.">
                <TagInput
                  values={draft.competitors}
                  onChange={(competitors) => update({ competitors })}
                  label="Competitors"
                  placeholder="competitor.com"
                  normalize={normalizeDomain}
                  invalidMessage={DOMAIN_MESSAGE}
                  max={10}
                />
              </Field>
              <Field isGroup label="Topics" hint="What the client should be known for.">
                <TagInput values={draft.topics} onChange={(topics) => update({ topics })} label="Topics" placeholder="Add a topic" max={20} />
              </Field>
            </>
          ) : (
            <Field isGroup label="Other sites (optional)" hint="A blog, shop or country site that belongs to this client.">
              <TagInput
                values={draft.sites}
                onChange={(sites) => update({ sites })}
                label="Other sites"
                placeholder="blog.example.com"
                normalize={normalizeDomain}
                invalidMessage={DOMAIN_MESSAGE}
                max={20}
              />
            </Field>
          )}
          {error ? <FormError>{error}</FormError> : null}
          <div className={styles.actions}>
            {step > 0 ? <Button onClick={() => setStep(step - 1)}>Back</Button> : <span />}
            <Button type="submit" variant="primary" isBusy={createClient.isPending}>
              {step === STEPS.length - 1 ? 'Add client' : 'Continue'}
            </Button>
          </div>
        </form>
      </Card>
    </OnboardingFrame>
  );
}
