'use strict';

require('dotenv').config();
const { expect } = require('chai');
const { startGame } = require('./lib/sloter');

describe('startGame', function () {
  this.timeout(30_000);

  it('POSTs JSON to /api/game/start-game and returns parsed body', async function () {
    const prevFetch = global.fetch;
    try {
      global.fetch = async (url, init) => {
        expect(String(url)).to.equal('https://api.test/api/game/start-game');
        expect(init.method).to.equal('POST');
        expect(init.headers['Content-Type']).to.equal('application/json');
        expect(init.headers['x-agent-name']).to.equal(process.env.AGENT_NAME ?? '');
        expect(init.headers['x-agent-token']).to.equal(process.env.AGENT_TOKEN ?? '');
        expect(JSON.parse(init.body)).to.deep.include({
          userId: 'u1',
          gameId: 'g1',
          language: 'en',
          userName: 'n',
          userEmail: 'e@x',
          currency: 'USD',
        });
        return new Response(JSON.stringify({ sessionId: 'abc' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      const result = await startGame('https://api.test/', {
        userId: 'u1',
        gameId: 'g1',
        language: 'en',
        userName: 'n',
        userEmail: 'e@x',
        currency: 'USD',
      });

      expect(result).to.deep.equal({ sessionId: 'abc' });
    } finally {
      global.fetch = prevFetch;
    }
  });

  it('live: POSTs using .env when LIVE_API=1', async function () {
    if (process.env.LIVE_API !== '1') {
      this.skip();
    }
    const baseUri = process.env.BASE_URI;
    if (!baseUri) {
      this.skip();
    }

    const result = await startGame(baseUri, {
      userId: process.env.USER_ID ?? '',
      gameId: process.env.GAME_ID || null,
      language: process.env.LANGUAGE || null,
      userName: process.env.USER_NAME || null,
      userEmail: process.env.USER_EMAIL || null,
      currency: process.env.CURRENCY || null,
    });

    expect(result).to.exist;
  });
});
