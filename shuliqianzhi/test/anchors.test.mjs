import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {migrate} from '../anchors.mjs';

function select(text, quote, from = 0) {
  const start = text.indexOf(quote, from);
  assert.notEqual(start, -1);
  return {start, end: start + quote.length};
}
function one(old, revised, quote, from = 0) {
  return migrate(old, revised, [select(old, quote, from)])[0];
}

test('reflow alone preserves the selected occurrence, including duplicates', () => {
  const text = 'x + x';
  const r = one(text, text, 'x', 1);
  assert.equal(r.status, 'unchanged');
  assert.deepEqual(r.target, {start:4, end:5});
});

test('handles CJK, emoji, CRLF and an insertion before a formula', () => {
  const a = '标题\r\n📐 公式 $x^2$';
  const b = '第 2 章\n' + a;
  const r = one(a, b, '$x^2$');
  assert.equal(r.method, 'unique');
  assert.deepEqual(r.target, select(b, '$x^2$'));
});

test('changed formula is not silently normalized or guessed', () => {
  const r = one('A $x^2$', 'A $x^3$', '$x^2$');
  assert.equal(r.reason, 'not-found');
  assert.equal('target' in r, false);
});

test('keeps metadata and ordering without mutating annotations', () => {
  const notes = Object.freeze([Object.freeze({id:7,start:1,end:2,body:'定义'}),{start:0,end:1}]);
  const batch = migrate('AB','-AB',notes);
  assert.deepEqual(batch.map(r => r.target.start),[2,1]);
  assert.deepEqual(batch[0].source,notes[0]);
});

test('a unique context can distinguish identical terms after sections move', () => {
  const a = 'a'.repeat(36) + '条件' + 'b'.repeat(36);
  const b = 'c'.repeat(36) + '条件' + 'd'.repeat(36);
  const r = migrate(a+b,b+a,[select(a+b,'条件'),select(a+b,'条件',a.length)]);
  assert.deepEqual(r.map(x=>x.method),['context','context']);
  assert.deepEqual(r.map(x=>x.target.start),[b.length+36,36]);
});

test('new duplicate with the same surroundings is ambiguous', () => {
  const a = 'a'.repeat(40)+'X'+'b'.repeat(40);
  const r = one(a,a+a,'X');
  assert.equal(r.reason,'ambiguous');
  assert.equal(r.count,2);
  assert.equal('target' in r,false);
});

test('surviving copy does not inherit an annotation of a deleted copy', () => {
  const r = one('第一节：定义。第二节：定义。','第二节：定义。','定义');
  assert.equal(r.status,'review');
  assert.equal(r.count,1);
});

test('even identical contexts in the old document require review', () => {
  const block = 'a'.repeat(40)+'X'+'b'.repeat(40);
  const r = one(block+block,block,'X',block.length);
  assert.equal(r.reason,'ambiguous');
});

test('overlapping occurrences are counted', () => {
  const r = one('zaaz','aaa','aa');
  assert.deepEqual(r.offsets,[0,1]);
});

test('review preview is bounded for common tokens', () => {
  const r = one('x+y','+'.repeat(5000),'+');
  assert.equal(r.count,5000);
  assert.equal(r.offsets.length,8);
});

test('rejects invalid ranges, whitespace-only selections and split emoji', () => {
  for (const [start,end] of [[-1,1],[2,2],[0,1],[1,2],[2,3],[0,3.5],[0,6],[4,3]]) {
    assert.throws(()=>migrate('📐 AB','',[{start,end}]),RangeError);
  }
  assert.throws(()=>migrate('X','Y',null),TypeError);
});

test('all deletions require review, empty batches work', () => {
  assert.equal(one('abc','','abc').status,'review');
  assert.deepEqual(migrate('','',[]),[]);
});

test('exhaustive short binary texts: every accepted range is an exact match', () => {
  const texts = Array.from({length:62},(_,i)=>(i+2).toString(2).slice(1));
  for (const old of texts) {
    const notes=[];
    for(let i=0;i<old.length;i++) for(let j=i+1;j<=old.length;j++) notes.push({start:i,end:j});
    for(const revised of texts) {
      for(const {source,target,status} of migrate(old,revised,notes)) {
        if(status==='review') assert.equal(target,undefined);
        else assert.equal(revised.slice(target.start,target.end),old.slice(source.start,source.end));
      }
    }
  }
});

function run(...args) {
  return spawnSync(process.execPath,['migrate.mjs',...args],{
    encoding:'utf8',cwd:fileURLToPath(new URL('..',import.meta.url))
  });
}

test('CLI emits parseable JSON for the sample chapter', () => {
  const p=run('examples/before.md','examples/after.md','examples/notes.json');
  assert.equal(p.status,0);
  assert.deepEqual(JSON.parse(p.stdout).results[0].target,{start:26,end:31});
});

test('CLI distinguishes manual review from bad input', () => {
  const p=run('examples/before.md','examples/notes.json','examples/notes.json');
  assert.equal(p.status,2);
  assert.equal(JSON.parse(p.stdout).review,1);
  const bad=run('examples/before.md','examples/after.md','examples/after.md');
  assert.equal(bad.status,1);
  assert.equal(bad.stdout,'');
});
