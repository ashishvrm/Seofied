'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Field,
  FormError,
  NoticeBanner,
  Text,
  TextArea,
  TextInput,
  useCopyToClipboard,
  useToast,
} from '@/components/ui';
import { useSocialMutations } from '@/data/hooks/useSocialQueries';
import { bodyFor, draftFromPost, draftNetworks, draftProblems, draftTargets, EMPTY_DRAFT, type PostDraft } from '@/domain/social/postDraft';
import { characterCount, SOCIAL_NETWORK_INFO, type SocialNetwork } from '@/domain/social/socialNetworks';
import { canRetry, isEditable, SOCIAL_POST_STATUS_INFO, toLocalInputValue, type SocialAccount, type SocialPost } from '@/domain/social/socialPost';
import { DataAccessError } from '@/data/DataAccessError';
import { formatDateTime } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import { PostPreview } from './PostPreview';
import styles from './PostComposer.module.scss';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

type PostComposerProps = {
  clientId: string;
  accounts: readonly SocialAccount[];
  /** Null for a new post. */
  post: SocialPost | null;
  /** A new post starts on this day (from the calendar). */
  initialDate: Date | null;
  canEdit: boolean;
  onClose: () => void;
};

/**
 * Writes one post for several accounts: shared text with per-network wording, a link, an image,
 * live previews and each network's limits. Then save it, send it to the client for approval,
 * schedule it or publish it now. Published posts show each account's result.
 */
export function PostComposer({ clientId, accounts, post, initialDate, canEdit, onClose }: PostComposerProps) {
  const mutations = useSocialMutations(clientId);
  const { showToast } = useToast();
  const copy = useCopyToClipboard();
  const fileInput = useRef<HTMLInputElement>(null);
  const [postId, setPostId] = useState<string | null>(post?.id ?? null);
  const [draft, setDraft] = useState<PostDraft>(post ? draftFromPost(post, accounts) : EMPTY_DRAFT);
  const [customized, setCustomized] = useState<SocialNetwork[]>(Object.keys(draft.overrides) as SocialNetwork[]);
  const [when, setWhen] = useState(toLocalInputValue(post?.scheduledAt ? new Date(post.scheduledAt) : defaultTime(initialDate)));
  const [problems, setProblems] = useState<string[]>([]);
  const [reviewLink, setReviewLink] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const editable = canEdit && (!post || isEditable(post));
  const networks = draftNetworks(draft, accounts);
  const chosenAccounts = accounts.filter((account) => draft.accountIds.includes(account.id));
  const isBusy = mutations.savePost.isPending || mutations.schedule.isPending || mutations.requestReview.isPending;
  const update = (next: Partial<PostDraft>) => setDraft({ ...draft, ...next });

  const fail = (error: unknown, fallback: string) => showToast(error instanceof DataAccessError && error.isLimitReached ? error.reason : fallback);

  /** Saves and returns the post id; checks the content first when it's about to go out. */
  const save = async (strict: boolean): Promise<string | null> => {
    const found = strict ? draftProblems(draft, accounts) : draft.accountIds.length ? [] : ['Choose at least one account.'];
    setProblems(found);
    if (found.length) return null;
    try {
      const id = await mutations.savePost.mutateAsync({ postId, input: { title: draft.title.trim(), targets: draftTargets(draft, accounts) } });
      setPostId(id);
      return id;
    } catch (error) {
      fail(error, 'We couldn’t save the post. Please try again.');
      return null;
    }
  };

  const saveDraft = async () => {
    if (await save(false)) showToast('Draft saved.');
  };

  const sendForReview = async () => {
    const id = await save(true);
    if (!id) return;
    mutations.requestReview.mutate(id, {
      onSuccess: (token) => {
        const link = `${window.location.origin}/review/${token}`;
        setReviewLink(link);
        void copy(link, 'Review link copied. Send it to the client — it works for 14 days without signing in.');
      },
      onError: (error) => fail(error, 'We couldn’t create the review link.'),
    });
  };

  const schedule = async (at: Date) => {
    if (at.getTime() < Date.now() - 60_000) return setProblems(['Choose a time in the future.']);
    const id = post && canRetry(post) ? post.id : await save(true);
    if (!id) return;
    mutations.schedule.mutate(
      { postId: id, scheduledAt: at.toISOString() },
      {
        onSuccess: () => {
          showToast(
            at.getTime() <= Date.now() + 60_000 ? 'Publishing now. Results appear here in a minute.' : `Scheduled for ${formatDateTime(at.toISOString())}.`,
          );
          onClose();
        },
        onError: (error) => fail(error, 'We couldn’t schedule the post.'),
      },
    );
  };

  const unschedule = () =>
    postId &&
    mutations.schedule.mutate(
      { postId, scheduledAt: null },
      { onSuccess: () => showToast('Moved back to drafts.'), onError: (error) => fail(error, 'We couldn’t unschedule the post.') },
    );

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return showToast('Images can be up to 8 MB.');
    mutations.uploadImage.mutate(file, {
      onSuccess: (imageUrl) => update({ imageUrl }),
      onError: (error) => showToast(error instanceof Error && /JPEG/.test(error.message) ? error.message : 'We couldn’t upload the image.'),
    });
  };

  const toggleAccount = (accountId: string, on: boolean) =>
    update({ accountIds: on ? [...draft.accountIds, accountId] : draft.accountIds.filter((id) => id !== accountId) });

  const toggleCustom = (network: SocialNetwork, on: boolean) => {
    setCustomized(on ? [...customized, network] : customized.filter((entry) => entry !== network));
    const overrides = { ...draft.overrides };
    if (on) overrides[network] = draft.body;
    else delete overrides[network];
    update({ overrides });
  };

  return (
    <div className={styles.composer}>
      <header className={styles.header}>
        <h2 className={styles.title}>{post ? (editable ? 'Edit post' : 'Post') : 'New post'}</h2>
        {post ? <Badge color={SOCIAL_POST_STATUS_INFO[post.status].color}>{SOCIAL_POST_STATUS_INFO[post.status].label}</Badge> : null}
      </header>

      <ReviewNotice post={post} reviewLink={reviewLink} onCopy={() => void copy(reviewLink, 'Review link copied.')} />

      <div className={styles.columns}>
        <div className={styles.form}>
          <fieldset className={styles.accounts} disabled={!editable}>
            <legend className={styles.legend}>Post to</legend>
            {accounts.map((account) => (
              <label key={account.id} className={classNames(styles.account, account.status === 'needs_reconnect' && styles.accountProblem)}>
                <Checkbox
                  checked={draft.accountIds.includes(account.id)}
                  onChange={(on) => toggleAccount(account.id, on)}
                  label={`${account.name} (${SOCIAL_NETWORK_INFO[account.network].label})`}
                  disabled={!editable || (account.status === 'needs_reconnect' && !draft.accountIds.includes(account.id))}
                />
                <Badge color={SOCIAL_NETWORK_INFO[account.network].color}>{SOCIAL_NETWORK_INFO[account.network].label}</Badge>
                <span className={styles.accountName}>{account.name}</span>
                {account.status === 'needs_reconnect' ? <span className={styles.accountHint}>Reconnect under Accounts</span> : null}
              </label>
            ))}
          </fieldset>

          <Field label="Internal name (optional)" hint="Only your team sees this.">
            <TextInput
              value={draft.title}
              onChange={(event) => update({ title: event.target.value })}
              maxLength={120}
              disabled={!editable}
              placeholder="e.g. Leeds clinic launch"
            />
          </Field>
          <Field label="Text">
            <TextArea
              value={draft.body}
              onChange={(event) => update({ body: event.target.value })}
              rows={6}
              disabled={!editable}
              placeholder="What do you want to say?"
            />
          </Field>
          <CharacterCounts draft={draft} networks={networks.filter((network) => !customized.includes(network))} />

          {networks.length > 1 && editable ? (
            <div className={styles.customize}>
              {networks.map((network) => (
                <label key={network} className={styles.customizeToggle}>
                  <Checkbox
                    checked={customized.includes(network)}
                    onChange={(on) => toggleCustom(network, on)}
                    label={`Different text for ${SOCIAL_NETWORK_INFO[network].label}`}
                  />
                  Different text for {SOCIAL_NETWORK_INFO[network].label}
                </label>
              ))}
            </div>
          ) : null}
          {networks
            .filter((network) => customized.includes(network))
            .map((network) => (
              <div key={network} className={styles.override}>
                <Field label={`${SOCIAL_NETWORK_INFO[network].label} text`}>
                  <TextArea
                    value={bodyFor(draft, network)}
                    onChange={(event) => update({ overrides: { ...draft.overrides, [network]: event.target.value } })}
                    rows={4}
                    disabled={!editable}
                  />
                </Field>
                <CharacterCounts draft={draft} networks={[network]} />
              </div>
            ))}

          <Field
            label="Link (optional)"
            hint={networks.includes('instagram') ? 'Instagram captions can’t hold clickable links; it’s added as text there.' : undefined}
          >
            <TextInput
              value={draft.linkUrl}
              onChange={(event) => update({ linkUrl: event.target.value })}
              disabled={!editable}
              placeholder="https://"
              type="url"
            />
          </Field>

          <div className={styles.image}>
            <Text variant="label">Image {networks.includes('instagram') ? '(required for Instagram)' : '(optional)'}</Text>
            {draft.imageUrl ? (
              <div className={styles.imageRow}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a thumbnail of the uploaded image */}
                <img src={draft.imageUrl} alt="" className={styles.thumbnail} />
                {editable ? (
                  <Button size="sm" variant="ghost" onClick={() => update({ imageUrl: '' })}>
                    Remove image
                  </Button>
                ) : null}
              </div>
            ) : editable ? (
              <div>
                <Button size="sm" onClick={() => fileInput.current?.click()} isBusy={mutations.uploadImage.isPending}>
                  Upload an image
                </Button>
              </div>
            ) : (
              <Text variant="caption">No image.</Text>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
              aria-label="Post image"
              onChange={chooseImage}
            />
          </div>

          {problems.length ? (
            <FormError>
              <span className={styles.problems}>
                {problems.map((problem) => (
                  <span key={problem}>{problem}</span>
                ))}
              </span>
            </FormError>
          ) : null}

          {post && !editable ? <Results post={post} accounts={accounts} /> : null}

          {canEdit ? (
            <div className={styles.when}>
              {editable || (post && canRetry(post)) ? (
                <Field label={post && canRetry(post) ? 'Retry the accounts that failed at' : 'Publish at'}>
                  <TextInput type="datetime-local" value={when} onChange={(event) => setWhen(event.target.value)} />
                </Field>
              ) : null}
              <div className={styles.actions}>
                {post && (editable || canRetry(post)) ? (
                  <Button variant="ghost" onClick={() => setIsDeleting(true)}>
                    Delete
                  </Button>
                ) : null}
                {editable ? (
                  <>
                    <Button onClick={() => void saveDraft()} isBusy={mutations.savePost.isPending}>
                      Save draft
                    </Button>
                    <Button onClick={() => void sendForReview()} isBusy={mutations.requestReview.isPending} disabled={isBusy}>
                      Send to client for approval
                    </Button>
                    {post?.status === 'scheduled' ? (
                      <Button onClick={unschedule} disabled={isBusy}>
                        Unschedule
                      </Button>
                    ) : null}
                    <Button onClick={() => void schedule(new Date())} disabled={isBusy}>
                      Publish now
                    </Button>
                  </>
                ) : null}
                {editable || (post && canRetry(post)) ? (
                  <Button variant="primary" onClick={() => void schedule(new Date(when))} disabled={isBusy || !when}>
                    {post && canRetry(post) ? 'Retry' : 'Schedule'}
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <aside className={styles.previews} aria-label="Previews">
          <Text variant="label">Preview</Text>
          {chosenAccounts.length ? (
            chosenAccounts.map((account) => (
              <PostPreview
                key={account.id}
                network={account.network}
                accountName={account.name}
                body={bodyFor(draft, account.network)}
                linkUrl={draft.linkUrl.trim()}
                imageUrl={draft.imageUrl}
              />
            ))
          ) : (
            <Text variant="caption">Choose accounts to see how the post will look.</Text>
          )}
        </aside>
      </div>

      <ConfirmDialog
        isOpen={isDeleting}
        title="Delete this post?"
        description="It’s removed for everyone. Posts already published on a network stay there."
        confirmLabel="Delete post"
        tone="danger"
        isBusy={mutations.deletePost.isPending}
        onCancel={() => setIsDeleting(false)}
        onConfirm={() =>
          postId &&
          mutations.deletePost.mutate(postId, {
            onSuccess: () => {
              showToast('Post deleted.');
              onClose();
            },
            onError: (error) => fail(error, 'We couldn’t delete the post.'),
          })
        }
      />
    </div>
  );
}

function CharacterCounts({ draft, networks }: { draft: PostDraft; networks: readonly SocialNetwork[] }) {
  if (!networks.length) return null;
  return (
    <span className={styles.counts}>
      {networks.map((network) => {
        const used = characterCount(bodyFor(draft, network));
        const limit = SOCIAL_NETWORK_INFO[network].maxLength;
        return (
          <span key={network} className={classNames(styles.count, used > limit && styles.countOver)}>
            {SOCIAL_NETWORK_INFO[network].label} {used.toLocaleString('en-US')}/{limit.toLocaleString('en-US')}
          </span>
        );
      })}
    </span>
  );
}

function ReviewNotice({ post, reviewLink, onCopy }: { post: SocialPost | null; reviewLink: string; onCopy: () => void }) {
  if (reviewLink)
    return (
      <NoticeBanner
        lead="Sent for approval."
        action={
          <Button size="sm" variant="ghost" onClick={onCopy}>
            Copy link
          </Button>
        }
      >
        <span className={styles.reviewLink}>{reviewLink}</span>
      </NoticeBanner>
    );
  if (post?.status === 'changes_requested')
    return (
      <NoticeBanner tone="warning" lead={`${post.reviewedByName} asked for changes.`}>
        {post.reviewNote || 'No details were given.'}
      </NoticeBanner>
    );
  if (post?.status === 'approved')
    return <NoticeBanner lead={`Approved by ${post.reviewedByName}.`}>{post.reviewNote || 'Schedule it when you’re ready.'}</NoticeBanner>;
  if (post?.status === 'in_review')
    return <NoticeBanner lead="With the client.">Waiting for their approval. Send a new link if the first one is lost.</NoticeBanner>;
  return null;
}

/** Where a published (or failed) post went, per account. */
function Results({ post, accounts }: { post: SocialPost; accounts: readonly SocialAccount[] }) {
  return (
    <ul className={styles.results} aria-label="Publishing results">
      {post.targets.map((target) => {
        const account = accounts.find((candidate) => candidate.id === target.accountId);
        return (
          <li key={target.id} className={styles.result}>
            <span className={styles.resultAccount}>{account ? `${SOCIAL_NETWORK_INFO[account.network].label} · ${account.name}` : 'Disconnected account'}</span>
            {target.status === 'published' ? (
              target.externalUrl ? (
                <a href={target.externalUrl} target="_blank" rel="noreferrer noopener" className={styles.resultOk}>
                  Published — view post
                </a>
              ) : (
                <span className={styles.resultOk}>Published</span>
              )
            ) : target.status === 'failed' ? (
              <span className={styles.resultFailed}>{target.error || 'Failed'}</span>
            ) : (
              <span className={styles.resultPending}>Waiting</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Tomorrow 9:00 (or 9:00 on the chosen calendar day, if that's still ahead). */
function defaultTime(day: Date | null): Date {
  const target = day ? new Date(day) : new Date(Date.now() + 86_400_000);
  target.setHours(9, 0, 0, 0);
  return target.getTime() > Date.now() ? target : new Date(Date.now() + 60 * 60_000);
}
