'use client';

import { useState, type ChangeEvent } from 'react';
import { Accent, Button, DialogForm, DialogFormColumns, Field, FormError, Modal, TextInput } from '@/components/ui';
import type { BusinessLocation, LocationDetails } from '@/domain/citations/citations';

type LocationDialogProps = {
  /** The location to edit, a blank form for a new one, or null when closed. */
  location: BusinessLocation | LocationDetails | null;
  isSaving: boolean;
  onSave: (details: LocationDetails) => void;
  onClose: () => void;
};

/** Edits a location's master details: what every directory listing should match. */
export function LocationDialog({ location, isSaving, onSave, onClose }: LocationDialogProps) {
  const isEditing = location !== null && 'id' in location;
  return (
    <Modal isOpen={location !== null} onClose={onClose} label={isEditing ? 'Edit location' : 'Add location'} width="md">
      {location ? (
        <LocationForm key={isEditing ? location.id : 'new'} initial={location} isEditing={isEditing} isSaving={isSaving} onSave={onSave} onClose={onClose} />
      ) : null}
    </Modal>
  );
}

type LocationFormProps = Omit<LocationDialogProps, 'location'> & { initial: LocationDetails; isEditing: boolean };

function LocationForm({ initial, isEditing, isSaving, onSave, onClose }: LocationFormProps) {
  const [details, setDetails] = useState<LocationDetails>({
    name: initial.name,
    businessName: initial.businessName,
    address: initial.address,
    phone: initial.phone,
    website: initial.website,
  });
  const [error, setError] = useState('');
  const update = (field: keyof LocationDetails) => (event: ChangeEvent<HTMLInputElement>) => setDetails({ ...details, [field]: event.target.value });

  const submit = () => {
    if (!details.name.trim()) return setError('Name the location, like “Midtown”.');
    if (!details.businessName.trim()) return setError('Add the business name exactly as customers see it.');
    if (!details.address.trim()) return setError('Add the full street address.');
    if (details.phone.replace(/\D/g, '').length < 7) return setError('Add a phone number with the area code.');
    setError('');
    onSave(details);
  };

  return (
    <DialogForm
      title={
        isEditing ? (
          <>
            Edit <Accent>master details</Accent>
          </>
        ) : (
          <>
            Add a <Accent>location</Accent>
          </>
        )
      }
      description="Every directory listing is checked against these details, so they must match the sign on the door."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            {isEditing ? 'Save details' : 'Add location'}
          </Button>
        </>
      }
    >
      <DialogFormColumns>
        <Field label="Location name">
          <TextInput appearance="pill" value={details.name} onChange={update('name')} placeholder="Midtown Manhattan" />
        </Field>
        <Field label="Business name">
          <TextInput appearance="pill" value={details.businessName} onChange={update('businessName')} />
        </Field>
      </DialogFormColumns>
      <Field label="Address">
        <TextInput appearance="pill" value={details.address} onChange={update('address')} placeholder="Street, suite, city, postcode" />
      </Field>
      <DialogFormColumns>
        <Field label="Phone">
          <TextInput appearance="pill" type="tel" value={details.phone} onChange={update('phone')} />
        </Field>
        <Field label="Website">
          <TextInput appearance="pill" value={details.website} onChange={update('website')} placeholder="example.com" />
        </Field>
      </DialogFormColumns>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
