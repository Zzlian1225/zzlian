import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compose, requestTag } from './model.mjs';

const question = Object.freeze({
  id: 'q1', revision: 1, stem: '求极限 (1-cos x)/x²，x → 0。',
  solution: '半角公式', note: '私人笔记', tags: Object.freeze([])
});
const candidate = { tag: '三角恒等式', quote: '1-cos x' };
const propose = async () => candidate;

test('two topics follow one revision and an old export remains a snapshot', () => {
  const bank = new Map([['q1', question]]);
  const exam = ['q1'];
  const review = ['q1'];
  const saved = compose(bank, exam, 'handout');
  bank.set('q1', { ...question, solution: '泰勒展开', revision: 2 });
  assert.equal(compose(bank, exam, 'handout')[0].solution, '泰勒展开');
  assert.equal(compose(bank, review, 'personal')[0].solution, '泰勒展开');
  assert.equal(saved[0].solution, '半角公式');
});

test('export fields are opt-in and new private fields stay private', () => {
  const bank = new Map([['q1', { ...question, privateFile: 'draft.pdf' }]]);
  assert.deepEqual(compose(bank, ['q1'], 'exam'), [{ stem: question.stem }]);
  assert.deepEqual(compose(bank, ['q1'], 'handout'), [
    { stem: question.stem, solution: question.solution }
  ]);
  assert.deepEqual(compose(bank, ['q1'], 'personal'), [
    { stem: question.stem, solution: question.solution, note: question.note }
  ]);
  assert.throws(() => compose(bank, ['q1'], 'other'), RangeError);
});

test('a missing question stops export rather than silently dropping a page', () => {
  assert.throws(() => compose(new Map([['q1', question]]), ['q1', 'absent'], 'exam'), /absent/);
});

test('the adapter sees only the stem and review cannot change other fields', async () => {
  const review = await requestTag(question, async input => {
    assert.deepEqual(input, { stem: question.stem });
    return { ...candidate, id: 'other', solution: 'unexpected', approved: true };
  });
  assert.deepEqual(question.tags, []);
  assert.equal(review.status, 'pending');
  assert.deepEqual(review.decide(question, 'approve'), {
    status: 'applied', question: { ...question, revision: 2, tags: [candidate.tag] }
  });
  assert.deepEqual(question.tags, []);
});

test('a declined suggestion and a duplicate tag leave the revision alone', async () => {
  const review = await requestTag(question, propose);
  assert.equal(review.decide(question, 'reject').question, question);
  assert.throws(() => review.decide(question, 'auto'), RangeError);
  const tagged = { ...question, tags: [candidate.tag] };
  const again = await requestTag(tagged, propose);
  assert.equal(again.decide(tagged, 'approve').question, tagged);
});

test('a delayed response stays bound to the original ID, revision and text', async () => {
  const working = { ...question };
  const pending = requestTag(working, propose);
  working.revision++;
  const review = await pending;
  for (const current of [working, { ...question, id: 'q2' }, { ...question, stem: '求导' }]) {
    assert.deepEqual(review.decide(current, 'approve'), { status: 'stale', question: current });
  }
});

test('unknown tags, fabricated quotes, empty quotes and malformed output cannot reach review', async () => {
  for (const value of [null, {}, { ...candidate, tag: '自造标签' },
    { ...candidate, quote: 'sin x' }, { ...candidate, quote: ' ' }]) {
    assert.deepEqual(await requestTag(question, async () => value), { status: 'invalid' });
  }
});

test('valid evidence does not guarantee a relevant tag', async () => {
  const review = await requestTag(question, async () => ({ tag: '矩阵求逆', quote: 'cos x' }));
  assert.equal(review.status, 'pending');
  assert.equal(review.decide(question, 'reject').status, 'rejected');
});

test('adapter failure leaves the question available for manual use', async () => {
  const result = await requestTag(question, async () => { throw new Error('offline'); });
  assert.equal(result.status, 'unavailable');
  assert.deepEqual(question.tags, []);
});
