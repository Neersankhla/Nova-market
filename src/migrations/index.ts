import * as migration_20261201_120352_initial_schema from './20261201_120352_initial_schema';

export const migrations = [
  {
    up: migration_20261201_120352_initial_schema.up,
    down: migration_20261201_120352_initial_schema.down,
    name: '20261201_120352_initial_schema'
  },
];
