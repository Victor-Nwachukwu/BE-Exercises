const VALID_CHOICES = ['yes', 'no', 'abstain'];

export class VoteError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'VoteError';
    this.code = code;
  }
}

export function createVoteStore() {
  const store = new Map();

  function recordVote(userId, choice) {
    if (userId === undefined || userId === null || userId === '') {
      throw new VoteError('Invalid userId', 'INVALID_USER');
    }
    if (typeof choice !== 'string' || !VALID_CHOICES.includes(choice.toLowerCase())) {
      throw new VoteError('Invalid vote choice', 'INVALID_CHOICE');
    }
    if (store.has(userId)) {
      throw new VoteError('User has already voted', 'DUPLICATE_VOTE');
    }
    const normalizedChoice = choice.toLowerCase();
    store.set(userId, normalizedChoice);
    return { userId, choice: normalizedChoice };
  }

  function getVote(userId) {
    return store.get(userId) || null;
  }

  function getTally() {
    const tally = { yes: 0, no: 0, abstain: 0 };
    for (const c of store.values()) {
      tally[c] += 1;
    }
    return tally;
  }

  return { recordVote, getVote, getTally };
}


