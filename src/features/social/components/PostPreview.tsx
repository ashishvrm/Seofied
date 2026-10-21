import { Avatar, Badge } from '@/components/ui';
import { bodyForNetwork, SOCIAL_NETWORK_INFO, type SocialNetwork } from '@/domain/social/socialNetworks';
import styles from './PostPreview.module.scss';

type PostPreviewProps = { network: SocialNetwork; accountName: string; body: string; linkUrl: string; imageUrl: string };

/** Roughly how the post will look on the network: account, text, image and link card. */
export function PostPreview({ network, accountName, body, linkUrl, imageUrl }: PostPreviewProps) {
  const info = SOCIAL_NETWORK_INFO[network];
  const text = bodyForNetwork(network, { body, linkUrl, imageUrl });
  return (
    <article className={styles.preview} aria-label={`${info.label} preview for ${accountName}`}>
      <header className={styles.header}>
        <Avatar name={accountName.replace(/^@/, '')} size="sm" />
        <span className={styles.account}>{accountName}</span>
        <Badge color={info.color}>{info.label}</Badge>
      </header>
      {text ? <p className={styles.text}>{text}</p> : <p className={styles.placeholder}>Your text appears here.</p>}
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- previews show the uploaded image as-is, at any size
        <img className={styles.image} src={imageUrl} alt="" />
      ) : null}
      {linkUrl && info.supportsLinks && !imageUrl ? <span className={styles.link}>{hostOf(linkUrl)}</span> : null}
    </article>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
