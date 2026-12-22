/**
 * Text anchors for one logical document (a chapter or stable content block).
 * All ranges are half-open UTF-16 offsets, as in String.slice and DOM text nodes.
 * No parsing, whitespace folding or case folding: formula source is significant.
 */
const CONTEXT = 32;

function validOffset(text, n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > text.length) return false;
  // A boundary between a high surrogate and a low surrogate splits one character.
  return !(n > 0 && n < text.length &&
    /[\uD800-\uDBFF]/.test(text[n - 1]) && /[\uDC00-\uDFFF]/.test(text[n]));
}

function contextAt(text, start, end) {
  let left = Math.max(0, start - CONTEXT);
  let right = Math.min(text.length, end + CONTEXT);
  if (!validOffset(text, left)) left++;
  if (!validOffset(text, right)) right--;
  return { before: text.slice(left, start), after: text.slice(end, right) };
}

function occurrences(text, quote) {
  const positions = [];
  // Step by one so that "aa" occurs twice in "aaa".
  for (let i = text.indexOf(quote); i !== -1; i = text.indexOf(quote, i + 1)) {
    positions.push(i);
  }
  return positions;
}

/**
 * Return a batch of migration results, in input order. 'review' never has a
 * selected destination. Consumers must keep the source document for review.
 * @param {string} previous original text
 * @param {string} next revised text belonging to the same logical document
 * @param {{start:number, end:number}[]} notes ranges with optional metadata
 */
export function migrate(previous, next, notes) {
  if (typeof previous !== 'string' || typeof next !== 'string' || !Array.isArray(notes)) {
    throw new TypeError('Expected two strings and an array of ranges');
  }
  const unchanged = previous === next;
  const counts = new Map();
  const jobs = notes.map((note, index) => {
    const {start, end} = note ?? {};
    if (!validOffset(previous, start) || !validOffset(previous, end) || start >= end) {
      throw new RangeError('Invalid selection at index ' + index);
    }
    const quote = previous.slice(start, end);
    if (!quote.trim()) throw new RangeError('Empty selection at index ' + index);
    counts.set(quote, (counts.get(quote) ?? 0) + 1);
    return {note, quote};
  });

  // Share scans between annotations of the same term. Release large lists
  // after their last consumer instead of retaining every term for the batch.
  const cache = new Map();
  return jobs.map(({note, quote}) => {
    const {start, end} = note;
    const base = {source: note, quote};
    if (unchanged) return {...base, status: 'unchanged', target: {start, end}};
    let matches = cache.get(quote);
    if (!matches) {
      matches = {
        repeated: previous.indexOf(quote) !== previous.lastIndexOf(quote),
        positions: occurrences(next, quote)
      };
      cache.set(quote, matches);
    }
    counts.set(quote, counts.get(quote) - 1);
    if (counts.get(quote) === 0) cache.delete(quote);

    const {repeated, positions} = matches;
    if (!positions.length) return {...base, status: 'review', reason: 'not-found', count: 0};
    const resolved = (offset, method) => ({
      ...base, status: 'matched', method,
      target: {start: offset, end: offset + quote.length}
    });
    if (!repeated && positions.length === 1) return resolved(positions[0], 'unique');

    // Never use the nearest offset as a tie-breaker. A repeated passage may
    // have been deleted, leaving only an unrelated copy of the same formula.
    const {before, after} = contextAt(previous, start, end);
    const fits = (text, i) =>
      (before ? text.slice(Math.max(0, i - before.length), i) === before : i === 0) &&
      (after ? text.startsWith(after, i + quote.length) : i + quote.length === text.length);
    // If the old context itself is duplicated, a lone survivor is ambiguous.
    const signature = before + quote + after;
    const oldAmbiguous = before && after &&
      previous.indexOf(signature) !== previous.lastIndexOf(signature);
    const candidates = oldAmbiguous ? [] : positions.filter(i => fits(next, i));
    if (candidates.length === 1) return resolved(candidates[0], 'context');
    return {
      ...base, status: 'review', reason: 'ambiguous', count: positions.length,
      // Only retain a bounded preview for terms with thousands of occurrences.
      offsets: positions.slice(0, 8)
    };
  });
}
