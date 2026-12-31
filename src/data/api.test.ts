import { ApiError, fetchUpcoming, request } from './api';
import { mergePages } from './useUpcoming';

const answer = (status: number, body: unknown) => {
  globalThis.fetch = jest.fn(async () => ({
    ok: status < 400,
    status,
    json: async () => {
      if (body === undefined) throw new SyntaxError('not JSON');
      return body;
    },
  })) as never;
};

const codeOf = async (promise: Promise<unknown>) => {
  const error = await promise.catch((caught: unknown) => caught);
  return error instanceof ApiError ? error.code : error;
};

test.each([
  ['errors with status 200', 200, 'UNAUTHENTICATED'],
  ['errors with status 400', 400, 'BAD_USER_INPUT'],
])('%s give the API’s own code', async (_, status, code) => {
  answer(status, { data: null, errors: [{ extensions: { code } }] });
  expect(await codeOf(request('', {}))).toBe(code);
});

test('other failures give the status', async () => {
  answer(503, undefined);
  expect(await codeOf(request('', {}))).toBe('HTTP_503');
  answer(200, undefined);
  expect(await codeOf(request('', {}))).toBe('HTTP_200');
});

test('values are sent as variables, and a missing description becomes empty', async () => {
  const event = { id: '1', name: 'A', startDay: '2027-01-01', endDay: '2027-01-01', category: null };
  answer(200, { data: { getUpcomingEvents: [{ ...event, description: null }] } });
  expect(await fetchUpcoming(25, 50, '2026-12-31')).toEqual([{ ...event, description: '' }]);

  const { body } = jest.mocked(fetch).mock.calls[0][1] as { body: string };
  expect(JSON.parse(body).variables).toEqual({ startIndex: 25, endIndex: 50, today: '2026-12-31' });
});

test('overlapping pages give each event once', () => {
  const event = (id: string) => ({
    id,
    name: id,
    description: '',
    startDay: '2027-01-01',
    endDay: '2027-01-01',
  });
  const pages = [
    [event('a'), event('b')],
    [event('b'), event('c')],
  ];
  expect(mergePages({ pages, pageParams: [0, 25] }).map(({ id }) => id)).toEqual(['a', 'b', 'c']);
});
