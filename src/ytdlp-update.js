import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { baseArgs, ytdlpEvents } from './ytdlp.js';
import { AUDIO_FORMAT } from './prefetch.js';

const execFileAsync = promisify(execFile);

const STARTUP_DELAY_MS = 2 * 60_000;
const PERIOD_MS = 24 * 60 * 60_000;
const MIN_INTERVAL_MS = 6 * 60 * 60_000; // for updates triggered by failures

// Errors that a newer yt-dlp usually fixes (YouTube changed something).
const OUTDATED_HINTS = [
  /Unable to extract/i,
  /nsig extraction failed/i,
  /Signature extraction failed/i,
  /Precondition check failed/i,
  /Requested format is not available/i,
  /Please report this issue/i,
];

/**
 * Keeps yt-dlp current without blocking startup: runs in the background after the bot is up,
 * once a day, and when extraction fails in a way an update typically fixes. A new version is
 * smoke-tested and rolled back to the previous one if it doesn't work.
 *
 * Two installs can be updated: the Python venv of the Docker image (pip), and a standalone
 * yt-dlp file on PATH that Mendil may write to, as the Pterodactyl egg installs it
 * (`yt-dlp --update-to stable`, keeping the previous file for a rollback). Otherwise the updater
 * does nothing.
 */
export class YtdlpUpdater {
  #running = false;
  #lastRun = 0;
  #timers = [];

  constructor({ enabled, venv, ytOpts = {}, smokeTestUrl = () => null, log, searchPath = process.env.PATH }) {
    this.enabled = enabled;
    this.venv = venv;
    this.searchPath = searchPath;
    this.ytOpts = ytOpts;
    this.smokeTestUrl = smokeTestUrl;
    this.log = log;
    this.mode = null; // { kind: 'pip', pip, ytdlp } | { kind: 'file', ytdlp }
  }

  /** How the installed yt-dlp can be updated, or null. Public for tests. */
  detect() {
    const pip = path.join(this.venv, 'bin', 'pip');
    if (fs.existsSync(pip)) return { kind: 'pip', pip, ytdlp: path.join(this.venv, 'bin', 'yt-dlp') };
    for (const dir of String(this.searchPath ?? '').split(path.delimiter).filter(Boolean)) {
      const file = path.join(dir, 'yt-dlp');
      let stat;
      try {
        stat = fs.statSync(file);
      } catch {
        continue;
      }
      // The first yt-dlp on PATH is the one Mendil runs. A pip launcher script is a few hundred
      // bytes; the standalone zipapp or binary is megabytes and can replace itself.
      if (!stat.isFile() || stat.size < 1024 * 1024) return null;
      try {
        fs.accessSync(file, fs.constants.W_OK);
        fs.accessSync(dir, fs.constants.W_OK);
      } catch {
        return null;
      }
      return { kind: 'file', ytdlp: file };
    }
    return null;
  }

  get ytdlp() {
    return this.mode?.ytdlp ?? 'yt-dlp';
  }

  start() {
    if (!this.enabled) return;
    this.mode = this.detect();
    if (!this.mode) {
      this.log.debug(`no yt-dlp venv at ${this.venv} and no writable standalone yt-dlp on PATH; auto-update disabled`);
      return;
    }
    this.#timers.push(setTimeout(() => this.run('scheduled'), STARTUP_DELAY_MS));
    this.#timers.push(setInterval(() => this.run('daily'), PERIOD_MS));
    for (const t of this.#timers) t.unref?.();
    ytdlpEvents.on('failure', (stderr) => {
      if (OUTDATED_HINTS.some((re) => re.test(stderr)) && Date.now() - this.#lastRun > MIN_INTERVAL_MS) {
        this.run('extraction failed');
      }
    });
  }

  stop() {
    for (const t of this.#timers) clearTimeout(t);
  }

  async version() {
    try {
      const { stdout } = await execFileAsync(this.ytdlp, ['--version'], { timeout: 30_000 });
      return stdout.trim();
    } catch {
      return null;
    }
  }

  async run(reason) {
    if (this.#running) return;
    this.#running = true;
    this.#lastRun = Date.now();
    const before = await this.version();
    try {
      await this.#install();
      const after = await this.version();
      if (after === before) {
        this.log.debug(`yt-dlp is up to date (${after})`);
        return;
      }
      if (!after || !(await this.#smokeTest())) throw new Error(`yt-dlp ${after ?? '?'} failed its self-test`);
      this.log.info(`yt-dlp updated ${before} -> ${after} (${reason})`);
    } catch (err) {
      this.log.warn(`yt-dlp update failed: ${err.message.split('\n')[0]}`);
      if (before && (await this.version()) !== before) {
        try {
          await this.#rollback(before);
          this.log.warn(`rolled yt-dlp back to ${before}`);
        } catch (rollbackErr) {
          this.log.error(`yt-dlp rollback to ${before} failed: ${rollbackErr.message.split('\n')[0]}`);
        }
      }
    } finally {
      this.#running = false;
    }
  }

  get #previous() {
    return `${this.mode.ytdlp}.previous`;
  }

  async #install() {
    if (this.mode.kind === 'pip') {
      await execFileAsync(this.mode.pip, ['install', '--upgrade', '--quiet', '--disable-pip-version-check', 'yt-dlp[default]'], { timeout: 5 * 60_000 });
      return;
    }
    fs.copyFileSync(this.mode.ytdlp, this.#previous);
    await execFileAsync(this.mode.ytdlp, ['--update-to', 'stable'], { timeout: 5 * 60_000 });
  }

  async #rollback(version) {
    if (this.mode.kind === 'pip') {
      await execFileAsync(this.mode.pip, ['install', '--quiet', '--disable-pip-version-check', `yt-dlp[default]==${version}`], { timeout: 5 * 60_000 });
      return;
    }
    fs.copyFileSync(this.#previous, this.mode.ytdlp);
  }

  /** Can the new version still extract a track that worked recently? */
  async #smokeTest() {
    const url = this.smokeTestUrl();
    if (!url) return true;
    try {
      await execFileAsync(this.ytdlp, [...baseArgs(this.ytOpts), '--simulate', '--no-playlist', '-f', AUDIO_FORMAT, url], { timeout: 2 * 60_000 });
      return true;
    } catch {
      return false;
    }
  }
}
