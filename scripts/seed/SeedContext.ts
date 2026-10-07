import { SampleClock } from './sql/SampleClock';
import { SqlStatementBuilder } from './sql/SqlStatementBuilder';

const WORKSPACE_ID = '00000000-0000-4000-8000-000000000001';

/** Stable ids so the seed is reproducible and statements can reference each other. */
export class SeedIds {
  readonly workspaceId = WORKSPACE_ID;

  clientId(index: number): string {
    return '00000000-0000-4000-8000-0000000001' + String(index).padStart(2, '0');
  }

  agentId(index: number): string {
    return '00000000-0000-4000-8000-0000000002' + String(index).padStart(2, '0');
  }

  teamMemberId(index: number): string {
    return '00000000-0000-4000-8000-0000000003' + String(index).padStart(2, '0');
  }

  locationId(index: number): string {
    return '00000000-0000-4000-8000-0000000004' + String(index).padStart(2, '0');
  }

  citationCampaignId(index: number): string {
    return '00000000-0000-4000-8000-0000000005' + String(index).padStart(2, '0');
  }
}

/** Shared tools handed to every seed module. */
export class SeedContext {
  readonly ids = new SeedIds();
  readonly clock = new SampleClock();
  readonly sql = new SqlStatementBuilder();
  /** Index of "Halcyon Health" in the prototype's client list: the fully populated sample client. */
  readonly sampleClientIndex = 3;

  get sampleClientId(): string {
    return this.ids.clientId(this.sampleClientIndex);
  }
}

/** A seed module contributes SQL statements for one area of the schema. */
export interface SeedModule {
  readonly name: string;
  statements(context: SeedContext): string[];
}
