import { createVoteStore, VoteError } from '../src/services/voteService.js';

describe('voteService - recordVote', () => {
  test('records a valid vote (happy path)', () => {
    const store = createVoteStore();
    const result = store.recordVote('user-1', 'Yes');
    expect(result).toEqual({ userId: 'user-1', choice: 'yes' });
    expect(store.getVote('user-1')).toBe('yes');
    expect(store.getTally()).toEqual({ yes: 1, no: 0, abstain: 0 });
  });

  test('rejects invalid votes and duplicates (edge/failure cases)', () => {
    const store = createVoteStore();
    expect(() => store.recordVote('', 'yes')).toThrowError(new VoteError('Invalid userId', 'INVALID_USER'));
    expect(() => store.recordVote('u1', 'maybe')).toThrowError(new VoteError('Invalid vote choice', 'INVALID_CHOICE'));

    store.recordVote('u1', 'no');
    expect(() => store.recordVote('u1', 'yes')).toThrowError(new VoteError('User has already voted', 'DUPLICATE_VOTE'));
  });
});


