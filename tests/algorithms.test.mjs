import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import lessons from '../site/algorithms.json' with { type: 'json' };

for (const lesson of lessons) {
  test(lesson.title + ' prints the published result', () => {
    const lines = [];
    const console = { log: (...args) => lines.push(args.join(' ')) };
    runInNewContext(lesson.code, { console }, { timeout: 1000 });
    assert.equal(lines.join('\n'), lesson.output);
  });
}
