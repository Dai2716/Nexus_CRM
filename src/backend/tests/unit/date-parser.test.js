import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import '../../src/db/pool.js';

test('PostgreSQL DATE stays a calendar string in every timezone', () => {
  assert.equal(pg.types.getTypeParser(pg.types.builtins.DATE)('2010-05-20'), '2010-05-20');
});
