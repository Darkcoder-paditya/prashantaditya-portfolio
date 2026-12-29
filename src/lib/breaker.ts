/**
 * Stops calling a service that keeps failing, then lets one trial call through to see if it's back.
 * Closed: calls go through. Open: calls are refused. After the cooldown, one trial decides which.
 */
export class Breaker {
  #limit: number;
  #cooldown: number;
  #now: () => number;
  #failures = 0;
  #openedAt: number | null = null;
  #trial = false;

  constructor({ limit = 3, cooldown = 400, now = () => performance.now() } = {}) {
    this.#limit = limit;
    this.#cooldown = cooldown;
    this.#now = now;
  }

  get open() {
    return this.#openedAt !== null;
  }

  /** Whether this call may go through. Letting a trial through claims it, so only one runs at a time. */
  allow() {
    if (this.#openedAt === null) return true;
    if (this.#trial || this.#now() - this.#openedAt < this.#cooldown) return false;
    this.#trial = true;
    return true;
  }

  success() {
    this.#failures = 0;
    this.#openedAt = null;
    this.#trial = false;
  }

  failure() {
    this.#failures += 1;
    if (this.#trial || this.#failures >= this.#limit) this.#openedAt = this.#now();
    this.#trial = false;
  }
}
