import { readSaved, save } from './saved';
import { phoneStorage } from './storage';

test('what was saved is read back', () => {
  save('a', { pages: [[]] });
  expect(readSaved('a')).toEqual({ pages: [[]] });
  expect(readSaved('b')).toBeUndefined();
});

test('damaged data counts as nothing saved', () => {
  phoneStorage.setItem('saved-1-c', '{"pages":[[');
  expect(readSaved('c')).toBeUndefined();
});

test('a full phone is not an error', () => {
  const setItem = jest.spyOn(phoneStorage, 'setItem').mockImplementation(() => {
    throw new Error('database or disk is full');
  });
  expect(() => save('d', {})).not.toThrow();
  setItem.mockRestore();
});
