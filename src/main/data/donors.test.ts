// node --test data/donors.test.ts  (Node ≥ 22.18: native TypeScript)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { donorKey, mergeDonors, parseDonorsCsv } from './donors.ts';

test('parseDonorsCsv: quoted commas, doubled quotes, and the header aliases', () => {
  const csv = [
    'name,amount,message,date,link',
    'A,5 RMB,"hello, world",2024-01-01,https://example.com',
    '"B ""the"" builder",,note,,',
  ].join('\n');

  assert.deepEqual(parseDonorsCsv(csv), [
    { name: 'A', amount: '5 RMB', message: 'hello, world', date: '2024-01-01', link: 'https://example.com' },
    { name: 'B "the" builder', amount: '', message: 'note', date: '', link: '' },
  ]);
  assert.deepEqual(parseDonorsCsv('nickname,value,note,time,url\n\nC,1 USD,,,\n'), [
    { name: 'C', amount: '1 USD', message: '', date: '', link: '' },
  ]);
});

test('mergeDonors: the first source wins a name, compared without case or extra spaces', () => {
  const csv = [{ name: 'Alice', amount: '10 RMB', message: '', date: '', link: '' }];
  const opencollective = [
    { name: '  alice ', amount: '5 USD', message: 'hi', date: '2024-01-01', link: 'https://opencollective.com/alice' },
    { name: 'Bob', amount: '5 USD', message: '', date: '2024-01-02', link: '' },
  ];
  const afdian = [
    { name: 'BOB', amount: '', message: '', date: '', link: 'https://afdian.com/u/x' },
    { name: 'Carol', amount: '', message: '', date: '', link: '' },
  ];

  assert.deepEqual(mergeDonors(csv, opencollective, afdian), [
    { name: 'Alice', amount: '10 RMB', message: '', date: '', link: '' },
    { name: 'Bob', amount: '5 USD', message: '', date: '2024-01-02', link: '' },
    { name: 'Carol', amount: '', message: '', date: '', link: '' },
  ]);
});

test('mergeDonors: one source\'s duplicate names are folded, and names are trimmed', () => {
  assert.deepEqual(
    mergeDonors([
      { name: ' Vinky ', amount: '5 USD', message: '', date: '', link: '' },
      { name: 'vinky', amount: '5 USD', message: '', date: '', link: '' },
      { name: '   ', amount: '', message: '', date: '', link: '' },
      { name: 'Anonymous', amount: '', message: '', date: '', link: '' },
      { name: 'anonymous', amount: '', message: '', date: '', link: '' },
    ]),
    [
      { name: 'Vinky', amount: '5 USD', message: '', date: '', link: '' },
      { name: 'Anonymous', amount: '', message: '', date: '', link: '' },
    ],
  );
});

test('donorKey: case and whitespace do not make two names', () => {
  assert.equal(donorKey('  Foo   Bar '), 'foo bar');
});
