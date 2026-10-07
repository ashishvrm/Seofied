import { Button, Card, CardHeader, DataTable, ProgressBar, type DataTableColumn } from '@/components/ui';
import { consistencyScore, type BusinessLocation, type DirectoryListing } from '@/domain/citations/citations';
import { consistencyColor } from './CitationOverviewTab';
import styles from './CitationLocationsTab.module.scss';

type CitationLocationsTabProps = {
  locations: readonly BusinessLocation[];
  listings: readonly DirectoryListing[];
  locationLimit: number;
  canEdit: boolean;
  onAudit: (locationId: string) => void;
  onEdit: (location: BusinessLocation) => void;
  onAdd: () => void;
};

/** Every location's master details and consistency, with room to add more up to the plan limit. */
export function CitationLocationsTab({ locations, listings, locationLimit, canEdit, onAudit, onEdit, onAdd }: CitationLocationsTabProps) {
  const isAtLimit = locations.length >= locationLimit;
  const columns: DataTableColumn<BusinessLocation>[] = [
    { key: 'name', header: 'Location', width: 'minmax(150px, 1fr)', render: (location) => <span className={styles.name}>{location.name}</span> },
    { key: 'address', header: 'Address', width: 'minmax(220px, 1.8fr)', render: (location) => location.address },
    { key: 'phone', header: 'Phone', width: '150px', render: (location) => location.phone },
    {
      key: 'consistency',
      header: 'Consistency',
      width: '150px',
      render: (location) => {
        const score = consistencyScore(listings.filter((listing) => listing.locationId === location.id));
        return (
          <span className={styles.consistency}>
            <span className={styles.score}>{score}</span>
            <ProgressBar value={score} color={consistencyColor(score)} thickness="thin" label={`${location.name} consistency`} className={styles.bar} />
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: '',
      label: 'Actions',
      width: '150px',
      align: 'end',
      render: (location) => (
        <span className={styles.actions}>
          {canEdit ? (
            <Button size="sm" variant="ghost" onClick={() => onEdit(location)}>
              Edit
            </Button>
          ) : null}
          <Button size="sm" onClick={() => onAudit(location.id)}>
            Audit
          </Button>
        </span>
      ),
    },
  ];

  return (
    <Card padding="list" stacked={false}>
      <div className={styles.header}>
        <CardHeader
          title={`Locations · ${locations.length} of ${locationLimit} on your plan`}
          action={
            canEdit ? (
              <Button size="sm" variant="primary" disabled={isAtLimit} onClick={onAdd}>
                {isAtLimit ? 'Plan limit reached' : 'Add location +'}
              </Button>
            ) : undefined
          }
        />
      </div>
      <DataTable label="Locations" columns={columns} rows={locations} rowKey={(location) => location.id} minWidth={860} emptyMessage="No locations yet." />
    </Card>
  );
}
