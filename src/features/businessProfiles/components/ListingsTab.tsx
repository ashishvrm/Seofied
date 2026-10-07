'use client';

import { useState } from 'react';
import {
  Accent,
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  DataTable,
  DialogForm,
  DialogFormColumns,
  Field,
  FormError,
  Modal,
  NoticeBanner,
  Select,
  TextInput,
  type DataTableColumn,
} from '@/components/ui';
import {
  LISTING_KIND_LABELS,
  LISTING_KINDS,
  LISTING_STATUS_INFO,
  type BusinessListing,
  type ListingKind,
  type NewBusinessListing,
} from '@/domain/businessProfiles/businessListings';
import type { BusinessLocation } from '@/domain/citations/citations';
import { formatNumber, pluralize } from '@/lib/format/formatters';
import type { useBusinessProfileActions } from '../useBusinessProfileActions';
import styles from './ListingsTab.module.scss';

type BusinessProfileActions = ReturnType<typeof useBusinessProfileActions>;

type ListingsTabProps = {
  listings: readonly BusinessListing[];
  locationName: (locationId: string | null) => string;
  canEdit: boolean;
  onAdd: () => void;
  actions: BusinessProfileActions;
};

/** Every connected profile: clinics, departments and practitioners, each with its own reviews and health. */
export function ListingsTab({ listings, locationName, canEdit, onAdd, actions }: ListingsTabProps) {
  const [disconnecting, setDisconnecting] = useState<BusinessListing | null>(null);
  const verified = listings.filter((listing) => listing.status === 'verified').length;

  const columns: DataTableColumn<BusinessListing>[] = [
    {
      key: 'name',
      header: 'Listing',
      width: 'minmax(220px, 1.6fr)',
      render: (listing) => (
        <span className={styles.listing}>
          <span className={styles.name}>{listing.name}</span>
          <Badge color="muted">{LISTING_KIND_LABELS[listing.kind]}</Badge>
        </span>
      ),
    },
    { key: 'location', header: 'Location', width: 'minmax(140px, 1fr)', render: (listing) => locationName(listing.locationId) },
    {
      key: 'status',
      header: 'Status',
      width: '170px',
      render: (listing) => <Badge color={LISTING_STATUS_INFO[listing.status].color}>{LISTING_STATUS_INFO[listing.status].label}</Badge>,
    },
    { key: 'rating', header: 'Rating', width: '70px', align: 'end', render: (listing) => (listing.reviewCount ? `★ ${listing.rating.toFixed(1)}` : '—') },
    { key: 'reviews', header: 'Reviews', width: '80px', align: 'end', render: (listing) => formatNumber(listing.reviewCount) },
    { key: 'health', header: 'Health', width: '70px', align: 'end', render: (listing) => listing.healthScore || '—' },
    {
      key: 'actions',
      header: '',
      label: 'Actions',
      width: '120px',
      align: 'end',
      render: (listing) =>
        canEdit ? (
          <Button size="sm" variant="ghost" onClick={() => setDisconnecting(listing)}>
            Disconnect
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <Card padding="list" stacked={false}>
        <div className={styles.header}>
          <CardHeader
            title="Connected listings"
            description={`${pluralize(listings.length, 'listing')} · ${verified} verified`}
            action={
              canEdit ? (
                <Button size="sm" variant="primary" onClick={onAdd}>
                  + Add listing
                </Button>
              ) : undefined
            }
          />
        </div>
        <DataTable
          label="Connected listings"
          columns={columns}
          rows={listings}
          rowKey={(listing) => listing.id}
          minWidth={860}
          emptyMessage="No listings yet."
        />
      </Card>
      <NoticeBanner>
        One business can have several listings — clinics, departments and individual practitioners. Each gets its own reviews, posts and insights, and rolls up
        to “All locations”.
      </NoticeBanner>
      <ConfirmDialog
        isOpen={disconnecting !== null}
        title={
          <>
            Disconnect <Accent>{disconnecting?.name}</Accent>?
          </>
        }
        description="Seofied stops tracking its reviews and posts. The profile itself stays on Google."
        confirmLabel="Disconnect"
        tone="danger"
        onConfirm={() => {
          if (disconnecting) actions.disconnectListing(disconnecting.id, disconnecting.name);
          setDisconnecting(null);
        }}
        onCancel={() => setDisconnecting(null)}
      />
    </>
  );
}

type AddListingDialogProps = {
  isOpen: boolean;
  locations: readonly BusinessLocation[];
  isSaving: boolean;
  onAdd: (listing: NewBusinessListing) => void;
  onClose: () => void;
};

/** Adds a clinic, department or practitioner listing at one of the client's locations. */
export function AddListingDialog({ isOpen, onClose, ...formProps }: AddListingDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} label="Add listing" width="md">
      {isOpen ? <AddListingForm onClose={onClose} {...formProps} /> : null}
    </Modal>
  );
}

function AddListingForm({ locations, isSaving, onAdd, onClose }: Omit<AddListingDialogProps, 'isOpen'>) {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<ListingKind>('clinic');
  const [locationId, setLocationId] = useState(locations[0]?.id ?? '');
  const [error, setError] = useState('');

  const submit = () => {
    if (!name.trim()) return setError('Name the listing exactly as it should appear on Google.');
    if (!locationId) return setError('Add a location in Citations first.');
    onAdd({ name: name.trim(), kind, locationId });
  };

  return (
    <DialogForm
      title={
        <>
          Add a <Accent>listing</Accent>
        </>
      }
      description="Practitioners and departments get their own listing at a location. Google verifies new listings before they show."
      onSubmit={submit}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" isBusy={isSaving}>
            Add listing
          </Button>
        </>
      }
    >
      <Field label="Listing name">
        <TextInput appearance="pill" value={name} onChange={(event) => setName(event.target.value)} placeholder="Dr. Lee Chen, DO" />
      </Field>
      <DialogFormColumns>
        <Field label="Kind">
          <Select options={LISTING_KINDS.map((value) => ({ value, label: LISTING_KIND_LABELS[value] }))} value={kind} onChange={setKind} />
        </Field>
        <Field label="Location">
          <Select options={locations.map((location) => ({ value: location.id, label: location.name }))} value={locationId} onChange={setLocationId} />
        </Field>
      </DialogFormColumns>
      <FormError>{error}</FormError>
    </DialogForm>
  );
}
