import { render, screen, fireEvent } from '@testing-library/react';
import VoteRecorder from '../src/components/VoteRecorder.jsx';

describe('VoteRecorder integration', () => {
  test('records a vote and updates UI; shows errors for invalid/duplicate', () => {
    render(<VoteRecorder />);

    // initial tally
    expect(screen.getByText(/Yes: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/No: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/Abstain: 0/i)).toBeInTheDocument();

    const userIdInput = screen.getByLabelText(/User ID/i);
    const choiceSelect = screen.getByLabelText(/Choice/i);
    const submitBtn = screen.getByRole('button', { name: /Record Vote/i });

    // failure: empty user id
    fireEvent.change(userIdInput, { target: { value: '' } });
    fireEvent.change(choiceSelect, { target: { value: 'yes' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('Error: INVALID_USER');

    // happy: valid vote
    fireEvent.change(userIdInput, { target: { value: 'alice' } });
    fireEvent.change(choiceSelect, { target: { value: 'no' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('Recorded no for alice');
    expect(screen.getByText(/Yes: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/No: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Abstain: 0/i)).toBeInTheDocument();

    // failure: duplicate vote
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('Error: DUPLICATE_VOTE');
  });
});


