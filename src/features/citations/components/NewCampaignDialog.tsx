'use client';

import { useState } from 'react';
import { Accent, Button, Checkbox, DialogForm, DialogFormColumns, Field, FilterChips, FormError, Modal, Text, TextInput } from '@/components/ui';
import {
  CAMPAIGN_TYPE_LABELS,
  suggestedCampaignDirectories,
  type BusinessLocation,
  type CampaignType,
  type DirectoryListing,
  type NewCitationCampaign,
} from '@/domain/citations/citations';
import { DIRECTORY_CATALOG } from '@/domain/citations/directoryCatalog';
import { pluralize } from '@/lib/format/formatters';
import { classNames } from '@/lib/ui/classNames';
import styles from './NewCampaignDialog.module.scss';

const STEPS = ['Location', 'Directories', 'Review'] as const;
const CAMPAIGN_TYPES = Object.keys(CAMPAIGN_TYPE_LABELS) as CampaignType[];

type NewCampaignDialogProps = {
  isOpen: boolean;
  locations: readonly BusinessLocation[];
  listings: readonly DirectoryListing[];
  /** Initials of the person creating it, the default owner. */
  ownerInitials: string;
  isSaving: boolean;
  onCreate: (campaign: NewCitationCampaign) => void;
  onClose: () => void;
};

/** A three-step wizard: pick a location, choose directories (suggested from its audit), review and start. */
export function NewCampaignDialog({ isOpen, onClose, ...formProps }: NewCampaignDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="New citation campaign" width="lg">
      {isOpen ? <NewCampaignForm onClose={onClose} {...formProps} /> : null}
    </Modal>
  );
}

function NewCampaignForm({ locations, listings, ownerInitials, isSaving, onCreate, onClose }: Omit<NewCampaignDialogProps, 'isOpen'>) {
  const [step, setStep] = useState(0);
  const [locationId, setLocationId] = useState(locations[0]?.id ?? '');
  const [type, setType] = useState<CampaignType>('clean_up');
  const [directoryKeys, setDirectoryKeys] = useState<readonly string[]>(() => suggestFor('clean_up', locations[0]?.id ?? ''));
  const [name, setName] = useState('');
  const [owner, setOwner] = useState(ownerInitials);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const location = locations.find((candidate) => candidate.id === locationId);

  function suggestFor(campaignType: CampaignType, forLocationId: string): string[] {
    return suggestedCampaignDirectories(
      campaignType,
      listings.filter((listing) => listing.locationId === forLocationId),
    );
  }

  const chooseLocation = (nextLocationId: string) => {
    setLocationId(nextLocationId);
    setDirectoryKeys(suggestFor(type, nextLocationId));
  };

  const chooseType = (nextType: CampaignType) => {
    setType(nextType);
    setDirectoryKeys(suggestFor(nextType, locationId));
  };

  const toggleDirectory = (key: string, isIncluded: boolean) =>
    setDirectoryKeys((current) => (isIncluded ? [...current, key] : current.filter((included) => included !== key)));

  const next = () => {
    if (step === 0 && !location) return setError('Pick a location.');
    if (step === 1 && directoryKeys.length === 0) return setError('Pick at least one directory.');
    setError('');
    if (step === 1 && !name && location) setName(`${CAMPAIGN_TYPE_LABELS[type]} · ${location.name}`);
    setStep(step + 1);
  };

  const create = (status: NewCitationCampaign['status']) => {
    if (!location) return setStep(0);
    if (!name.trim()) return setError('Name the campaign.');
    if (!owner.trim()) return setError('Who owns this campaign? Add their initials.');
    onCreate({
      name: name.trim(),
      locationId: location.id,
      locationName: location.name,
      type,
      status,
      ownerInitials: owner.trim(),
      dueDate: dueDate || null,
      directoryKeys,
    });
  };

  return (
    <DialogForm
      title={
        <>
          New citation <Accent>campaign</Accent>
        </>
      }
      description={
        <span className={styles.steps}>
          {STEPS.map((label, index) => (
            <span key={label} className={classNames(styles.step, index === step && styles.currentStep, index < step && styles.doneStep)}>
              {index + 1} · {label}
            </span>
          ))}
        </span>
      }
      onSubmit={step < STEPS.length - 1 ? next : () => create('in_progress')}
      actions={
        <>
          <Button onClick={step === 0 ? onClose : () => setStep(step - 1)}>{step === 0 ? 'Cancel' : 'Back'}</Button>
          {step === STEPS.length - 1 ? (
            <>
              <Button onClick={() => create('draft')} disabled={isSaving}>
                Save as draft
              </Button>
              <Button type="submit" variant="primary" isBusy={isSaving}>
                Start campaign
              </Button>
            </>
          ) : (
            <Button type="submit" variant="primary">
              Next
            </Button>
          )}
        </>
      }
    >
      {step === 0 ? (
        <div className={styles.locations} role="radiogroup" aria-label="Location">
          {locations.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              role="radio"
              aria-checked={candidate.id === locationId}
              className={classNames(styles.option, candidate.id === locationId && styles.chosen)}
              onClick={() => chooseLocation(candidate.id)}
            >
              <span className={styles.optionTitle}>{candidate.name}</span>
              <Text variant="caption">{candidate.address}</Text>
            </button>
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <>
          <FilterChips
            label="Campaign type"
            options={CAMPAIGN_TYPES.map((campaignType) => ({ value: campaignType, label: CAMPAIGN_TYPE_LABELS[campaignType] }))}
            value={type}
            onChange={chooseType}
          />
          <Text variant="caption">
            {pluralize(directoryKeys.length, 'directory', 'directories')} selected — suggested from {location?.name ?? 'the location'}’s audit.
          </Text>
          <div className={styles.directories}>
            {DIRECTORY_CATALOG.map((directory) => (
              <label key={directory.key} className={styles.directory}>
                <Checkbox
                  checked={directoryKeys.includes(directory.key)}
                  onChange={(isIncluded) => toggleDirectory(directory.key, isIncluded)}
                  label={directory.name}
                />
                <span className={styles.directoryName}>{directory.name}</span>
                <Text variant="meta">{directory.category}</Text>
              </label>
            ))}
          </div>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <Field label="Campaign name">
            <TextInput appearance="pill" value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <DialogFormColumns>
            <Field label="Owner (initials)">
              <TextInput appearance="pill" value={owner} maxLength={4} onChange={(event) => setOwner(event.target.value)} />
            </Field>
            <Field label="Due date">
              <TextInput appearance="pill" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            </Field>
          </DialogFormColumns>
          <Text variant="caption">
            {CAMPAIGN_TYPE_LABELS[type]} for {location?.name} · {pluralize(directoryKeys.length, 'directory', 'directories')}
          </Text>
        </>
      ) : null}

      <FormError>{error}</FormError>
    </DialogForm>
  );
}
