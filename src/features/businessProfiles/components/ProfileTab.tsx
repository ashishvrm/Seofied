'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Card, CardHeader, CardRow, Checkbox, Field, FilterChips, FormError, ScoreRing, Text, TextArea, TextInput } from '@/components/ui';
import {
  DESCRIPTION_LIMIT,
  openingHoursSchema,
  PROFILE_ATTRIBUTES,
  profileCompleteness,
  WEEKDAY_LABELS,
  WEEKDAYS,
  type DayHours,
  type LocationProfile,
  type Weekday,
} from '@/domain/businessProfiles/locationProfile';
import { routes, type ClientLinkTarget } from '@/domain/navigation/routes';
import { classNames } from '@/lib/ui/classNames';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './ProfileTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

type ProfileTabProps = {
  profiles: readonly LocationProfile[];
  locationName: (locationId: string | null) => string;
  initialLocationId: string | null;
  client: ClientLinkTarget;
  canEdit: boolean;
  actions: BusinessProfileActions;
};

/** One location's public profile: category, description, hours and attributes, with how complete it is. */
export function ProfileTab({ profiles, locationName, initialLocationId, client, canEdit, actions }: ProfileTabProps) {
  const [locationId, setLocationId] = useState(initialLocationId ?? profiles[0]?.locationId ?? '');
  const profile = profiles.find((candidate) => candidate.locationId === locationId) ?? profiles[0];
  if (!profile) return <Text variant="caption">Add a location in Citations to build its profile.</Text>;

  return (
    <>
      <FilterChips
        label="Location"
        options={profiles.map((candidate) => ({ value: candidate.locationId, label: locationName(candidate.locationId) }))}
        value={profile.locationId}
        onChange={setLocationId}
      />
      <ProfileEditor key={profile.locationId} profile={profile} client={client} canEdit={canEdit} actions={actions} />
    </>
  );
}

type EditableHours = Record<Weekday, { isOpen: boolean; opens: string; closes: string }>;

function toEditableHours(hours: readonly DayHours[]): EditableHours {
  const byDay = new Map(hours.map((entry) => [entry.day, entry]));
  return Object.fromEntries(
    WEEKDAYS.map((day) => {
      const entry = byDay.get(day);
      if (!entry) return [day, { isOpen: false, opens: '', closes: '' }];
      return [day, 'closed' in entry ? { isOpen: false, opens: '', closes: '' } : { isOpen: true, opens: entry.opens, closes: entry.closes }];
    }),
  ) as EditableHours;
}

/** Days that are neither open nor marked closed stay unset, so the profile shows them as missing. */
function toOpeningHours(hours: EditableHours, closedDays: ReadonlySet<Weekday>): DayHours[] {
  return WEEKDAYS.flatMap((day): DayHours[] => {
    const entry = hours[day];
    if (entry.isOpen) return [{ day, opens: entry.opens, closes: entry.closes }];
    return closedDays.has(day) ? [{ day, closed: true }] : [];
  });
}

function ProfileEditor({
  profile,
  client,
  canEdit,
  actions,
}: {
  profile: LocationProfile;
  client: ClientLinkTarget;
  canEdit: boolean;
  actions: BusinessProfileActions;
}) {
  const [primaryCategory, setPrimaryCategory] = useState(profile.primaryCategory);
  const [description, setDescription] = useState(profile.description);
  const [hours, setHours] = useState(() => toEditableHours(profile.openingHours));
  const [closedDays, setClosedDays] = useState<ReadonlySet<Weekday>>(
    () => new Set(profile.openingHours.filter((entry) => 'closed' in entry).map((entry) => entry.day)),
  );
  const [attributes, setAttributes] = useState<readonly string[]>(profile.attributes);
  const [isImproving, setIsImproving] = useState(false);
  const [error, setError] = useState('');
  const openingHours = toOpeningHours(hours, closedDays);
  const completeness = profileCompleteness({ ...profile, primaryCategory, description, openingHours, attributes: [...attributes] });

  const setDay = (day: Weekday, changes: Partial<EditableHours[Weekday]>) => setHours((current) => ({ ...current, [day]: { ...current[day], ...changes } }));
  const markClosed = (day: Weekday, isClosed: boolean) => {
    setClosedDays((current) => {
      const next = new Set(current);
      if (isClosed) next.add(day);
      else next.delete(day);
      return next;
    });
    setDay(day, isClosed ? { isOpen: false } : { isOpen: true, opens: hours[day].opens || '09:00', closes: hours[day].closes || '17:00' });
  };

  const improveDescription = async () => {
    setIsImproving(true);
    const text = await actions.write({ kind: 'description', locationId: profile.locationId });
    setIsImproving(false);
    if (text) setDescription(text);
  };

  const save = () => {
    const parsed = openingHoursSchema.safeParse(openingHours);
    if (!parsed.success) return setError('Check the opening hours: each open day needs a closing time after its opening time.');
    setError('');
    actions.saveProfile(profile.locationId, { primaryCategory, description, openingHours: parsed.data, attributes: [...attributes] });
  };

  return (
    <CardRow align="start">
      <Card grow={2} basis={480}>
        <CardHeader title="Profile details" />
        <div className={styles.fields}>
          <Field
            label="Business name"
            hint={<Link href={routes.clientScreen(client, 'citations', { tab: 'locations' })}>Edit name, address and phone in Citations</Link>}
          >
            <TextInput appearance="pill" value={profile.businessName} readOnly />
          </Field>
          <Field label="Primary category">
            <TextInput
              appearance="pill"
              value={primaryCategory}
              onChange={(event) => setPrimaryCategory(event.target.value)}
              disabled={!canEdit}
              placeholder="Telehealth service"
            />
          </Field>
        </div>
        <Field label={`Description · ${description.length} / ${DESCRIPTION_LIMIT}`}>
          <TextArea value={description} maxLength={DESCRIPTION_LIMIT} onChange={(event) => setDescription(event.target.value)} rows={4} disabled={!canEdit} />
        </Field>
        {canEdit ? (
          <Button size="sm" className={styles.inlineAction} onClick={() => void improveDescription()} isBusy={isImproving}>
            ✦ Improve description
          </Button>
        ) : null}

        <Text variant="label">Hours</Text>
        <ul className={styles.hours}>
          {WEEKDAYS.map((day) => (
            <li key={day} className={styles.day}>
              <span className={styles.dayName}>{WEEKDAY_LABELS[day]}</span>
              <label className={styles.closed}>
                <Checkbox
                  checked={closedDays.has(day)}
                  onChange={(isClosed) => markClosed(day, isClosed)}
                  label={`Closed on ${WEEKDAY_LABELS[day]}`}
                  disabled={!canEdit}
                />
                Closed
              </label>
              {hours[day].isOpen ? (
                <span className={styles.times}>
                  <TextInput
                    appearance="pill"
                    type="time"
                    value={hours[day].opens}
                    onChange={(event) => setDay(day, { opens: event.target.value })}
                    aria-label={`${WEEKDAY_LABELS[day]} opens`}
                    disabled={!canEdit}
                  />
                  <span aria-hidden="true">–</span>
                  <TextInput
                    appearance="pill"
                    type="time"
                    value={hours[day].closes}
                    onChange={(event) => setDay(day, { closes: event.target.value })}
                    aria-label={`${WEEKDAY_LABELS[day]} closes`}
                    disabled={!canEdit}
                  />
                </span>
              ) : closedDays.has(day) ? (
                <Text variant="caption">Closed all day</Text>
              ) : (
                <span className={styles.unset}>
                  <Text variant="caption">Not set</Text>
                  {canEdit ? (
                    <Button size="sm" variant="ghost" onClick={() => markClosed(day, false)}>
                      Add hours
                    </Button>
                  ) : null}
                </span>
              )}
            </li>
          ))}
        </ul>

        <Text variant="label">Attributes</Text>
        <div className={styles.attributes}>
          {PROFILE_ATTRIBUTES.map((attribute) => {
            const isOn = attributes.includes(attribute);
            return (
              <button
                key={attribute}
                type="button"
                className={classNames(styles.attribute, isOn && styles.attributeOn)}
                aria-pressed={isOn}
                disabled={!canEdit}
                onClick={() => setAttributes(isOn ? attributes.filter((existing) => existing !== attribute) : [...attributes, attribute])}
              >
                {isOn ? '✓ ' : ''}
                {attribute}
              </button>
            );
          })}
        </div>
        <FormError>{error}</FormError>
        {canEdit ? (
          <div className={styles.saveRow}>
            <Button variant="primary" onClick={save} isBusy={actions.isSaving.profile}>
              Save profile
            </Button>
          </div>
        ) : null}
      </Card>

      <Card grow={1} basis={260}>
        <div className={styles.score}>
          <ScoreRing score={completeness.score} color={completeness.score >= 80 ? 'success' : 'chart-4'} size="lg" label="Profile completeness" />
          <Text variant="label">Profile completeness</Text>
          <Text variant="caption">Complete profiles get far more calls and direction requests.</Text>
        </div>
        <ul className={styles.checks}>
          {completeness.checks.map((check) => (
            <li key={check.label} className={classNames(styles.check, check.isDone && styles.checkDone)}>
              <span className={styles.mark} aria-hidden="true">
                {check.isDone ? '✓' : ''}
              </span>
              {check.label}
            </li>
          ))}
        </ul>
      </Card>
    </CardRow>
  );
}
