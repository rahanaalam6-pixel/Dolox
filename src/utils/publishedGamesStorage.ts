import { BrickInstance, GameGenre, PublishedGame, RobloxYear } from '../types/roblox';

const STORAGE_KEY = 'dolox_published_games_v1';

export interface PublishGameInput {
  id?: string;
  title: string;
  description: string;
  creator: string;
  creatorId?: string;
  year: RobloxYear;
  genre: GameGenre;
  skyColor: string;
  fogColor: string;
  skyPresetId?: string;
  baseplateColor: string;
  thumbnailDataUrl?: string;
  bricks: BrickInstance[];
}

export function isPublishedGameId(mapId: string): boolean {
  return typeof mapId === 'string' && /^pub_[a-zA-Z0-9_-]{3,48}$/.test(mapId);
}

export function loadLocalPublishedGames(): PublishedGame[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (g): g is PublishedGame =>
        Boolean(g) &&
        typeof g === 'object' &&
        typeof g.id === 'string' &&
        typeof g.title === 'string' &&
        Array.isArray(g.bricks)
    );
  } catch {
    return [];
  }
}

export function saveLocalPublishedGames(games: PublishedGame[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(games.slice(0, 120)));
  } catch {
    // Ignore storage quota errors
  }
}

export function getPublishedGameById(id: string): PublishedGame | undefined {
  if (!isPublishedGameId(id)) return undefined;
  return loadLocalPublishedGames().find(g => g.id === id);
}

export function upsertLocalPublishedGame(game: PublishedGame): PublishedGame[] {
  const existing = loadLocalPublishedGames();
  const next = [game, ...existing.filter(g => g.id !== game.id)];
  next.sort((a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt));
  saveLocalPublishedGames(next);
  return next;
}

export function removeLocalPublishedGame(id: string): PublishedGame[] {
  const next = loadLocalPublishedGames().filter(g => g.id !== id);
  saveLocalPublishedGames(next);
  return next;
}

export async function fetchPublishedGames(): Promise<PublishedGame[]> {
  const local = loadLocalPublishedGames();
  try {
    const res = await fetch('/api/games');
    if (!res.ok) return local;
    const data = (await res.json()) as { games?: PublishedGame[] };
    const serverGames = Array.isArray(data.games) ? data.games : [];

    // Merge server games + any local-only games
    const mergedMap = new Map<string, PublishedGame>();
    for (const g of local) {
      mergedMap.set(g.id, g);
    }
    for (const g of serverGames) {
      mergedMap.set(g.id, g);
    }
    const merged = Array.from(mergedMap.values()).sort(
      (a, b) => Date.parse(b.updatedAt || b.createdAt) - Date.parse(a.updatedAt || a.createdAt)
    );
    saveLocalPublishedGames(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function fetchPublishedGameById(id: string): Promise<PublishedGame | undefined> {
  if (!isPublishedGameId(id)) return undefined;
  try {
    const res = await fetch(`/api/games/${encodeURIComponent(id)}`);
    if (res.ok) {
      const data = (await res.json()) as { game?: PublishedGame };
      if (data.game) {
        upsertLocalPublishedGame(data.game);
        return data.game;
      }
    }
  } catch {
    // Fall back to local cache
  }
  return getPublishedGameById(id);
}

export async function publishGameToServer(input: PublishGameInput): Promise<{
  game: PublishedGame;
  games: PublishedGame[];
}> {
  const nowIso = new Date().toISOString();
  const existing = input.id ? getPublishedGameById(input.id) : undefined;
  const fallbackId =
    input.id && isPublishedGameId(input.id)
      ? input.id
      : `pub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  const optimisticGame: PublishedGame = {
    id: fallbackId,
    title: input.title.trim() || 'Untitled Place',
    description: input.description.trim() || 'A custom DOLOX place built in Studio.',
    creator: input.creator.trim() || 'Player1',
    creatorId: input.creatorId,
    year: input.year,
    genre: input.genre,
    skyColor: input.skyColor,
    fogColor: input.fogColor,
    skyPresetId: input.skyPresetId || undefined,
    baseplateColor: input.baseplateColor,
    thumbnailDataUrl: input.thumbnailDataUrl || existing?.thumbnailDataUrl,
    bricks: JSON.parse(JSON.stringify(input.bricks)) as BrickInstance[],
    visits: existing?.visits ?? 0,
    likes: existing?.likes ?? 1,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso
  };

  try {
    const res = await fetch('/api/games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(optimisticGame)
    });
    if (res.ok) {
      const data = (await res.json()) as { game?: PublishedGame };
      if (data.game) {
        const games = upsertLocalPublishedGame(data.game);
        return { game: data.game, games };
      }
    }
  } catch {
    // Fall back to local persistence cleanly
  }

  const games = upsertLocalPublishedGame(optimisticGame);
  return { game: optimisticGame, games };
}

export async function deletePublishedGameFromServer(id: string): Promise<PublishedGame[]> {
  const games = removeLocalPublishedGame(id);
  try {
    await fetch(`/api/games/${encodeURIComponent(id)}`, { method: 'DELETE' });
  } catch {
    // Ignore network error; local copy already removed
  }
  return games;
}

export async function recordPublishedGameVisit(id: string): Promise<PublishedGame | undefined> {
  if (!isPublishedGameId(id)) return undefined;
  const local = getPublishedGameById(id);
  if (local) {
    upsertLocalPublishedGame({ ...local, visits: local.visits + 1 });
  }
  try {
    const res = await fetch(`/api/games/${encodeURIComponent(id)}/visit`, {
      method: 'POST'
    });
    if (res.ok) {
      const data = (await res.json()) as { game?: PublishedGame };
      if (data.game) {
        upsertLocalPublishedGame(data.game);
        return data.game;
      }
    }
  } catch {
    // Keep optimistic visit count
  }
  return getPublishedGameById(id);
}

export async function updatePublishedGameThumbnail(
  gameId: string,
  thumbnailDataUrl: string
): Promise<PublishedGame | null> {
  const existing = getPublishedGameById(gameId);
  if (existing) {
    upsertLocalPublishedGame({
      ...existing,
      thumbnailDataUrl,
      updatedAt: new Date().toISOString()
    });
  }
  try {
    const res = await fetch(`/api/games/${encodeURIComponent(gameId)}/thumbnail`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ thumbnailDataUrl })
    });
    if (res.ok) {
      const data = (await res.json()) as { game?: PublishedGame };
      if (data.game) {
        upsertLocalPublishedGame(data.game);
        return data.game;
      }
    }
  } catch {
    // Fallback to local cache
  }
  return getPublishedGameById(gameId) || null;
}

