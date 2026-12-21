import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';

const go = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

test('home shows welcome and trending games', () => {
  go('/');
  expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
  expect(screen.getAllByText('Valorant').length).toBeGreaterThan(0);
  fireEvent.click(screen.getAllByRole('button', { name: /Invite/i })[0]);
  expect(screen.getByText(/Squad invite sent/i)).toBeInTheDocument();
});

test('game room sends a message', async () => {
  go('/rooms?game=valorant');
  const input = screen.getByPlaceholderText(/Message #general/i);
  fireEvent.change(input, { target: { value: 'hello squad' } });
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(await screen.findByText('hello squad')).toBeInTheDocument();
});

test('lfg board creates a post and joins a squad', async () => {
  go('/lfg');
  fireEvent.click(screen.getAllByRole('button', { name: /Join/i })[0]);
  expect(screen.getByText(/Joined .* squad/i)).toBeInTheDocument();
  fireEvent.click(screen.getAllByRole('button', { name: /Create Post/i })[0]);
  fireEvent.change(screen.getByPlaceholderText(/Need 2 for ranked/i), { target: { value: 'Late night duo' } });
  fireEvent.click(screen.getByRole('button', { name: /Post to LFG Board/i }));
  expect(await screen.findByText('Late night duo')).toBeInTheDocument();
});

test('players search filters results', () => {
  go('/players?q=apex');
  expect(screen.getByText('ApexPred')).toBeInTheDocument();
  expect(screen.queryByText('BlockMaster')).not.toBeInTheDocument();
});

test('profile edits and saves username', async () => {
  go('/profile');
  fireEvent.click(screen.getByRole('button', { name: /Edit Profile/i }));
  fireEvent.change(screen.getByDisplayValue('NovaStrike'), { target: { value: 'ForgeKing' } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: /Save/i })));
  expect(screen.getAllByText('ForgeKing').length).toBeGreaterThan(0);
});
