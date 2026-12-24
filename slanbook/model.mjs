// Small, offline model of two design decisions. The input is trusted local
// state. Only the adapter response crosses a trust boundary in this example.
const fields = new Map([
  ['exam', ['stem']],
  ['handout', ['stem', 'solution']],
  ['personal', ['stem', 'solution', 'note']],
]);

/** A topic is an ordered list of IDs. Export only the declared text fields. */
export function compose(bank, ids, edition) {
  const columns = fields.get(edition);
  if (!columns) throw new RangeError('Unknown edition');
  return ids.map(id => {
    const row = bank.get(id);
    if (!row || row.id !== id) throw new Error('Unresolved question: ' + id);
    return Object.fromEntries(columns.map(key => {
      if (typeof row[key] !== 'string') throw new TypeError('Expected text: ' + key);
      return [key, row[key]];
    }));
  });
}

const vocabulary = new Set(['三角恒等式', '函数极限', '泰勒展开', '矩阵求逆']);

/**
 * The caller supplies an async adapter and decides whether to accept its output.
 * Each suggestion is bound to the version captured before awaiting the adapter.
 * The model never gets to choose the target row, revision or decision.
 */
export async function requestTag({ id, revision, stem }, suggest) {
  let response;
  try {
    response = await suggest({ stem });
  } catch {
    return { status: 'unavailable' };
  }
  const { tag, quote } = response ?? {};
  if (!vocabulary.has(tag) || typeof quote !== 'string' ||
      !quote.trim() || !stem.includes(quote)) {
    return { status: 'invalid' };
  }

  return Object.freeze({
    status: 'pending', tag, quote,
    // Pure transition. A persistent store would also need an atomic version check.
    decide(current, choice) {
      if (choice === 'reject') return { status: 'rejected', question: current };
      if (choice !== 'approve') throw new RangeError('Explicit decision required');
      if (current.id !== id || current.revision !== revision || current.stem !== stem) {
        return { status: 'stale', question: current };
      }
      if (current.tags.includes(tag)) return { status: 'unchanged', question: current };
      return {
        status: 'applied',
        question: { ...current, revision: revision + 1, tags: [...current.tags, tag] }
      };
    }
  });
}
