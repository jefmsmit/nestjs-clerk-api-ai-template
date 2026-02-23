import { TableColumn } from 'typeorm';

export const standardColumns: TableColumn[] = [
  new TableColumn({
    name: 'id',
    type: 'uuid',
    default: 'uuid_generate_v4()',
    isPrimary: true,
    generationStrategy: 'uuid',
    isNullable: false,
  }),
  new TableColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: 'CURRENT_TIMESTAMP',
    isNullable: false,
  }),
  new TableColumn({
    name: 'updated_at',
    type: 'timestamptz',
    default: 'CURRENT_TIMESTAMP',
    isNullable: false,
  }),
];
