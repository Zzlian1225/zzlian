import { compose, requestTag } from './model.mjs';

const original = {
  id: 'limit-01', revision: 1, stem: '求极限 (1-cos x)/x²，x → 0。',
  solution: '用半角公式，得 1/2。', note: '相减时保留二阶项。', tags: []
};
const bank = new Map([[original.id, original]]);
const limits = [original.id];
const finalReview = [original.id];
const printed = compose(bank, limits, 'handout');

// A fixed response makes this example deterministic, with no model or API key.
const mock = async () => ({ tag: '三角恒等式', quote: '1-cos x' });
const pending = requestTag(original, mock);
bank.set(original.id, { ...original, revision: 2, solution: '补充泰勒展开，二阶项系数为 1/2。' });
console.log('已导出的讲义', printed[0]);
console.log('再次打开专题', compose(bank, limits, 'handout')[0]);
console.log('考前自测', compose(bank, finalReview, 'exam')[0]);
console.log('个人复习', compose(bank, finalReview, 'personal')[0]);

const latest = bank.get(original.id);
const previous = await pending;
console.log('采纳旧版本建议', previous.decide(latest, 'approve').status);
const fresh = await requestTag(latest, mock);
console.log('重新请求', fresh.status, fresh.tag, fresh.quote);
const approved = fresh.decide(latest, 'approve');
bank.set(original.id, approved.question);
console.log('确认后', approved.status, bank.get(original.id).tags);
