import * as migration_20261201_120352_initial_schema from './20261201_120352_initial_schema';
import * as migration_20261202_062456_add_media_object_key from './20261202_062456_add_media_object_key';

export const migrations = [
  {
    up: migration_20261201_120352_initial_schema.up,
    down: migration_20261201_120352_initial_schema.down,
    name: '20261201_120352_initial_schema',
  },
  {
    up: migration_20261202_062456_add_media_object_key.up,
    down: migration_20261202_062456_add_media_object_key.down,
    name: '20261202_062456_add_media_object_key',
  },
];
