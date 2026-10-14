'use client';

import { useState } from 'react';
import { Button, Modal, TagInput, Text } from '@/components/ui';
import { MAX_KEYWORD_TAGS, normalizeTag, withTag } from '@/domain/rankings/trackedKeyword';
import styles from './TrackedKeywordsPanel.module.scss';

type KeywordTagEditorProps = {
  keyword: string;
  tags: readonly string[];
  /** Tags used on the client's other keywords, offered with one click. */
  knownTags: readonly string[];
  onChange: (tags: string[]) => void;
};

/** A small "Tag" button that opens a dialog to add or remove a keyword's tags; each change saves straight away. */
export function KeywordTagEditor({ keyword, tags, knownTags, onChange }: KeywordTagEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const suggestions = knownTags.filter((tag) => !tags.some((existing) => existing.toLowerCase() === tag.toLowerCase()));
  const isFull = tags.length >= MAX_KEYWORD_TAGS;
  return (
    <span className={styles.tagEditor}>
      <button type="button" className={styles.tagButton} onClick={() => setIsOpen(true)} aria-haspopup="dialog" aria-label={`Edit tags for ${keyword}`}>
        {tags.length ? 'Edit tags' : '+ Tag'}
      </button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} label={`Tags for ${keyword}`} width="sm">
        <div className={styles.tagPanel}>
          <h2 className={styles.dialogTitle}>Tags for “{keyword}”</h2>
          <Text variant="caption">Tags group keywords for filtering and reports. Changes save straight away.</Text>
          <TagInput
            values={tags}
            onChange={onChange}
            label="Tags"
            placeholder={isFull ? `Up to ${MAX_KEYWORD_TAGS} tags` : 'Type a tag, press Enter'}
            normalize={(raw) => normalizeTag(raw) || null}
            max={MAX_KEYWORD_TAGS}
          />
          {suggestions.length && !isFull ? (
            <div className={styles.tagSuggestions}>
              <Text variant="caption">Used on other keywords</Text>
              <span className={styles.tags}>
                {suggestions.slice(0, 12).map((tag) => (
                  <Button key={tag} size="sm" variant="subtle" onClick={() => onChange(withTag(tags, tag))}>
                    + {tag}
                  </Button>
                ))}
              </span>
            </div>
          ) : null}
          <div className={styles.tagActions}>
            <Button variant="primary" onClick={() => setIsOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </span>
  );
}
