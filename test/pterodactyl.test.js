// Pterodactyl: the defaults Mendil picks when its daemon starts it, and keeping a standalone
// yt-dlp file current (the egg installs yt-dlp that way, without pip).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadConfig } from '../src/config.js';
import { YtdlpUpdater } from '../src/ytdlp-update.js';

function withEnv(vars, fn) {
  const saved = {};
  for (const [k, v] of Object.entries(vars)) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return fn();
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

const UNSET = { VOICE_BACKEND: undefined, PREFETCH_DIR: undefined, PANEL_PORT: undefined, TS3_CONFIG_DIR: undefined, MENDIL_DATA_DIR: undefined };

test('under Pterodactyl: native engine, data in the server folder, panel on the server port', () => {
  const home = '/home/container';
  const config = withEnv({ ...UNSET, TS3_HOST: 'ts.example', P_SERVER_UUID: 'abc', SERVER_PORT: '27015', HOME: home }, loadConfig);
  assert.equal(config.voice.backend, 'native');
  assert.equal(config.ts3.configDir, path.join(home, '.ts3client'));
  assert.equal(config.player.prefetchDir, path.join(home, 'cache'));
  assert.equal(config.panel.port, 27015);
});

test('under Pterodactyl, settings still win over its defaults', () => {
  const config = withEnv({ ...UNSET, TS3_HOST: 'ts.example', P_SERVER_UUID: 'abc', SERVER_PORT: '27015', PANEL_PORT: '0', VOICE_BACKEND: 'classic' }, loadConfig);
  assert.equal(config.panel.port, 0);
  assert.equal(config.voice.backend, 'classic');
});

test('elsewhere the defaults are unchanged', () => {
  const config = withEnv({ ...UNSET, TS3_HOST: 'ts.example', P_SERVER_UUID: undefined, SERVER_PORT: '27015' }, loadConfig);
  assert.equal(config.voice.backend, 'classic');
  assert.equal(config.player.prefetchDir, '/tmp/mendil-cache');
  assert.equal(config.panel.port, 8080);
});

const quietLog = { debug() {}, info() {}, warn() {}, error() {} };

/**
 * A stand-in for the standalone yt-dlp. Its version is written in the file itself, and
 * --update-to rewrites the file the way yt-dlp replaces itself. --simulate fails when ./broken
 * exists. Padded past 1 MB, since the updater tells a standalone file from a pip launcher by size.
 */
function fakeYtdlp(dir, version) {
  const file = path.join(dir, 'yt-dlp');
  const script = `#!/bin/sh
VERSION=${version}
case "$1" in
  --version) echo "$VERSION" ;;
  --update-to) sed "s/^VERSION=.*/VERSION=2026.12.01/" "$0" > "$0.new" && chmod 755 "$0.new" && mv "$0.new" "$0" ;;
  *) for a in "$@"; do [ "$a" = --simulate ] && [ -e "$(dirname "$0")/broken" ] && exit 1; done; exit 0 ;;
esac
`;
  fs.writeFileSync(file, script + `#${'x'.repeat(63)}\n`.repeat(17_000), { mode: 0o755 });
  return file;
}

test('the updater finds a standalone yt-dlp on PATH, but not a pip launcher', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mendil-ytdlp-'));
  const updater = (searchPath) => new YtdlpUpdater({ enabled: true, venv: path.join(dir, 'no-venv'), log: quietLog, searchPath });

  assert.equal(updater(dir).detect(), null, 'nothing installed');
  const file = fakeYtdlp(dir, '2026.10.26');
  assert.deepEqual(updater(`/nonexistent${path.delimiter}${dir}`).detect(), { kind: 'file', ytdlp: file });

  fs.writeFileSync(file, '#!/usr/bin/python3\nfrom yt_dlp import main\nmain()\n');
  assert.equal(updater(dir).detect(), null, 'a pip launcher is updated through pip, not here');
});

test('a standalone yt-dlp is updated in place, and rolled back when the new one fails', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mendil-ytdlp-'));
  fakeYtdlp(dir, '2026.10.26');
  const updater = new YtdlpUpdater({
    enabled: true, venv: path.join(dir, 'no-venv'), log: quietLog, searchPath: dir,
    smokeTestUrl: () => 'https://www.youtube.com/watch?v=x',
  });
  updater.mode = updater.detect();

  await updater.run('test');
  assert.equal(await updater.version(), '2026.12.01');

  // The next update breaks extraction, so the version before it comes back.
  fakeYtdlp(dir, '2026.11.15');
  fs.writeFileSync(path.join(dir, 'broken'), '');
  await updater.run('test');
  assert.equal(await updater.version(), '2026.11.15');
});
