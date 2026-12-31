import { patternOf, patterns } from './pattern';

test('an id always gives the same pattern', () => {
  expect(patternOf('507f1f77bcf86cd799439011')).toBe(patternOf('507f1f77bcf86cd799439011'));
});

test('all four are used, about equally', () => {
  const counts = new Map(patterns.map((pattern) => [pattern, 0]));
  for (let id = 1; id <= 400; id += 1) {
    const pattern = patternOf(`${id}`);
    counts.set(pattern, (counts.get(pattern) ?? 0) + 1);
  }
  counts.forEach((count) => expect(count).toBeGreaterThan(60));
});
