jest.mock('./apiClient');

const { fetchWithRetry } = require('./fetchWithRetry');
const { getData } = require('./apiClient');

beforeEach(() => jest.clearAllMocks());

describe('fetchWithRetry', () => {

  // Test 1
  test('succeeds on first attempt and returns data', async () => {
    getData.mockResolvedValueOnce({ id: 1, name: 'item' });

    const result = await fetchWithRetry('http://api.test/data');

    expect(result).toEqual({ id: 1, name: 'item' });
    expect(getData).toHaveBeenCalledTimes(1);
  });

  // Test 2
  test('retries after first failure and succeeds on second attempt', async () => {
    getData
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce({ id: 2, name: 'item' });

    const result = await fetchWithRetry('http://api.test/data');

    expect(result).toEqual({ id: 2, name: 'item' });
    expect(getData).toHaveBeenCalledTimes(2);
  });

  // Test 3
  test('throws after all 3 attempts fail', async () => {
    getData
      .mockRejectedValueOnce(new Error('timeout'))
      .mockRejectedValueOnce(new Error('timeout'))
      .mockRejectedValueOnce(new Error('timeout'));

    await expect(fetchWithRetry('http://api.test/data'))
      .rejects.toThrow('Failed after 3 attempts: timeout');

    expect(getData).toHaveBeenCalledTimes(3);
  });

});