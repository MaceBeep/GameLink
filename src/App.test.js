import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
import { GAMES } from './data/catalog';

const go = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
});

beforeEach(() => localStorage.clear());

test('profile has picture and banner upload controls', () => {
  go('/profile');
  expect(screen.getByRole('button', { name: /Change profile picture/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Upload banner/i })).toBeInTheDocument();
});

test('saved profile survives a reload', async () => {
  localStorage.setItem('forgelink:user', JSON.stringify({ username: 'Persisted', avatar: 'data:image/jpeg;base64,AAAA' }));
  go('/profile');
  expect(screen.getAllByText('Persisted').length).toBeGreaterThan(0);
  expect(screen.getAllByRole('img', { name: 'Persisted' }).length).toBeGreaterThan(0);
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

test('game library filters by genre via the URL', () => {
  go('/games?genre=horror');
  expect(screen.getByText('Phasmophobia')).toBeInTheDocument();
  expect(screen.getByText('Dead by Daylight')).toBeInTheDocument();
  expect(screen.queryByText('Rocket League')).not.toBeInTheDocument();
});

test('game library adds a game to your profile', () => {
  go('/games?genre=horror');
  fireEvent.click(screen.getByRole('button', { name: 'Add Phasmophobia' }));
  expect(screen.getByText(/Added Phasmophobia to your games/i)).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('forgelink:user')).games).toContain('phasmophobia');
});

test('switch is a supported platform', () => {
  go('/games');
  fireEvent.click(screen.getAllByRole('button', { name: /Switch/i })[0]);
  expect(screen.getByText('Mario Kart 8 Deluxe')).toBeInTheDocument();
  // Exit animations never finish in jsdom, so check the result count instead of removed cards.
  const onSwitch = GAMES.filter(g => g.platforms.includes('switch')).length;
  expect(screen.getByText(`${onSwitch} games`)).toBeInTheDocument();
  expect(onSwitch).toBeLessThan(GAMES.length);
});

test('profile edits and saves username', async () => {
  go('/profile');
  fireEvent.click(screen.getByRole('button', { name: /Edit Profile/i }));
  fireEvent.change(screen.getByDisplayValue('NovaStrike'), { target: { value: 'ForgeKing' } });
  await act(async () => fireEvent.click(screen.getByRole('button', { name: /Save/i })));
  expect(screen.getAllByText('ForgeKing').length).toBeGreaterThan(0);
});
