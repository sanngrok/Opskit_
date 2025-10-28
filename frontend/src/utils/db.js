import Dexie from 'dexie';

const db = new Dexie('OpsKitDB');

db.version(1).stores({
  events: '++id, title, start, end',
  templates: '++id, name',
  members: '++id, email, name'
});

export default db;
