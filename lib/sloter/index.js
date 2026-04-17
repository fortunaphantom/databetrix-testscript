'use strict';

const DEFAULT_LANGUAGE = 'en';
const DEFAULT_CURRENCY = 'USD';

/**
 * POST {baseUri}/api/game/start-game
 *
 * @param {string} baseUri - API base URL (trailing slash optional)
 * @param {object} body
 * @param {string} [body.userId]
 * @param {string|null} [body.gameId]
 * @param {string|null} [body.language] - default `en`
 * @param {string|null} [body.userName]
 * @param {string|null} [body.userEmail]
 * @param {string} [body.currency] - default `USD`
 * @returns {Promise<unknown>}
 * @remarks Sends `x-agent-name` / `x-agent-token` from `AGENT_NAME` / `AGENT_TOKEN`.
 */
async function startGame(baseUri, body = {}) {
  const url = `${String(baseUri).replace(/\/$/, '')}/api/game/start-game`;
  const payload = {
    userId: body.userId ?? '',
    gameId: body.gameId ?? null,
    language: body.language ?? DEFAULT_LANGUAGE,
    userName: body.userName ?? null,
    userEmail: body.userEmail ?? null,
    currency: body.currency ?? DEFAULT_CURRENCY,
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'x-agent-name': process.env.AGENT_NAME ?? '',
      'x-agent-token': process.env.AGENT_TOKEN ?? '',
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const err = new Error(`start-game failed: ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

module.exports = { startGame };
