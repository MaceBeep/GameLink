import { render, screen, fireEvent, act, within } from '@testing-library/react';
import App from './App';
import { GAMES } from './data/catalog';

const go = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

const realFetch = global.fetch;
beforeEach(() => localStorage.clear());
afterEach(() => { global.fetch = realFetch; });

// A stand-in for Wikipedia's API: answers every request with these pages.
const fakeWikipedia = (pages) => jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ query: { pages } }) }));
const CHRONO_TRIGGER = {
  pageid: 6614,
  index: 1,
  title: 'Chrono Trigger',
  description: '1995 video game',
  extract: 'Chrono Trigger is a 1995 role-playing video game developed and published by Square for the Super Nintendo Entertainment System. It is the first game in the Chrono series.',
  thumbnail: { source: 'https://upload.wikimedia.org/wikipedia/en/a/a7/Chrono_Trigger.jpg?utm_source=en.wikipedia.org', width: 370, height: 270 },
};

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
  // The sidebar lists online friends too, so look only at the page itself.
  const page = within(screen.getByRole('main'));
  expect(page.getByText('ApexPred')).toBeInTheDocument();
  expect(page.queryByText('BlockMaster')).not.toBeInTheDocument();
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

test('nintendo is a supported platform', () => {
  go('/games');
  // Platforms live in a dropdown menu now.
  fireEvent.click(screen.getByRole('button', { name: /^Platform/ }));
  fireEvent.click(screen.getByRole('option', { name: /Nintendo/ }));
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

test('ctrl+k opens search and enter opens the top game', () => {
  go('/');
  fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
  expect(screen.getByRole('dialog', { name: 'Search ForgeLink' })).toBeInTheDocument();
  const input = screen.getByPlaceholderText(/Search games, players, genres/i);
  fireEvent.change(input, { target: { value: 'phasmo' } });
  // The game ranks first; players who play it are listed after.
  const first = screen.getAllByRole('option')[0];
  expect(first).toHaveTextContent('Phasmophobia');
  expect(first).toHaveAttribute('aria-selected', 'true');
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(window.location.pathname).toBe('/games/phasmophobia');
});

test('game page shows squads and adds the game', () => {
  go('/games/phasmophobia');
  expect(screen.getAllByText(/Phasmophobia/).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: /Post a squad/i })).toHaveAttribute('href', '/lfg?new=1&game=phasmophobia');
  fireEvent.click(screen.getByRole('button', { name: /Add to my games/i }));
  expect(screen.getByText(/Added Phasmophobia to your games/i)).toBeInTheDocument();
});

test('unknown game ids go back to the library', () => {
  go('/games/not-a-real-game');
  expect(window.location.pathname).toBe('/games');
});

test('sidebar collapses and remembers it', () => {
  go('/');
  fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
  expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
  expect(document.querySelector('.app-shell')).toHaveClass('is-collapsed');
  expect(localStorage.getItem('forgelink:sidebar')).toBe('collapsed');
});

test('lfg links filter the board and prefill a new post', () => {
  const { unmount } = go('/lfg?game=valorant');
  expect(screen.queryByText('Rocket League')).not.toBeInTheDocument();
  expect(screen.getAllByText('Valorant').length).toBeGreaterThan(0);
  unmount();

  go('/lfg?new=1&game=apex');
  expect(screen.getByText('New Squad Post')).toBeInTheDocument();
  expect(document.querySelector('.game-pick-name')).toHaveTextContent('Apex Legends');
});

test('library filters by release era via the URL', () => {
  go('/games?era=retro');
  const page = within(screen.getByRole('main'));
  expect(page.getByText('Super Mario 64')).toBeInTheDocument();
  expect(page.getByText('Pac-Man')).toBeInTheDocument();
  expect(page.queryByText('Valorant')).not.toBeInTheDocument();
  const retro = GAMES.filter(g => g.year > 0 && g.year < 2000).length;
  expect(page.getByText(`${retro} games · Retro (Before 2000)`)).toBeInTheDocument();
});

test('new releases are tagged on their cards', () => {
  go('/games?era=new');
  const page = within(screen.getByRole('main'));
  expect(page.getByText('ARC Raiders')).toBeInTheDocument();
  expect(page.getAllByText(/^new$/i).length).toBeGreaterThan(0);
});

test('search finds games outside the catalog and adds them', async () => {
  const vagrantStory = {
    ...CHRONO_TRIGGER,
    pageid: 300312,
    index: 1,
    title: 'Vagrant Story',
    description: '2000 video game',
    extract: 'Vagrant Story is a 2000 action role-playing game developed and published by Square for the PlayStation.',
  };
  // Chrono Trigger is already in the catalog, so it must not show up twice.
  global.fetch = fakeWikipedia([vagrantStory, { ...CHRONO_TRIGGER, index: 2 }]);
  go('/games?q=vagrant');
  expect(await screen.findByText('Vagrant Story', {}, { timeout: 3000 })).toBeInTheDocument();
  expect(global.fetch.mock.calls[0][0]).toContain('hastemplate');
  expect(screen.getByText(/Nothing in the catalog matches/i)).toBeInTheDocument();
  expect(screen.queryByText('Chrono Trigger')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Add Vagrant Story' }));
  expect(JSON.parse(localStorage.getItem('forgelink:user')).games).toContain('w300312');
});

test('encyclopedia games get a full game page', async () => {
  global.fetch = fakeWikipedia([{ ...CHRONO_TRIGGER, pageid: 7840, title: 'Chrono Cross', description: '1999 video game', extract: 'Chrono Cross is a 1999 role-playing video game developed and published by Square for the PlayStation video game console.' }]);
  go('/games/w7840');
  expect(await screen.findByRole('link', { name: /Read more on Wikipedia/i })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Chrono_Cross');
  expect(screen.getAllByText(/Chrono Cross/).length).toBeGreaterThan(0);
  // Shown in the stats row and the About box.
  expect(screen.getAllByText('1999').length).toBeGreaterThan(0);
  expect(screen.getByText('Platforms')).toBeInTheDocument();
});

test('profile shows this week\'s play time', () => {
  go('/profile');
  expect(screen.getByRole('img', { name: /Hours played this week/i })).toBeInTheDocument();
  expect(screen.getByText(/h played/i)).toBeInTheDocument();
});

test('players filter by platform from the menu', () => {
  go('/players');
  fireEvent.click(screen.getByRole('button', { name: /^Platform/ }));
  fireEvent.click(screen.getByRole('option', { name: /Mobile/ }));
  expect(screen.getByRole('button', { name: 'Platform: Mobile' })).toBeInTheDocument();
  expect(within(screen.getByRole('main')).getByText('MythicPush')).toBeInTheDocument();
});
