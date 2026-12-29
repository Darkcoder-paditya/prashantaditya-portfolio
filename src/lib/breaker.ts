/**
 * Stops calling a service that keeps failing, then lets one trial call through to see if it's back.
 * Closed: calls go through. Open: calls are refused. After the cooldown, one trial decides which.
 * Each allowed call gets a ticket. Its result only counts if the breaker hasn't opened or started a trial since.
 */
export class Breaker {
  #limit: number;
  #cooldown: number;
  #now: () => number;
  #failures = 0;
  #openedAt: number | null = null;
  #trial = false;
  #ticket = 0;

  constructor({ limit = 3, cooldown = 400, now = () => performance.now() } = {}) {
    this.#limit = limit;
    this.#cooldown = cooldown;
    this.#now = now;
  }

  get open() {
    return this.#openedAt !== null;
  }

  /** A ticket if this call may go through, or null. Taking a trial's ticket claims it, so only one runs at a time. */
  allow() {
    if (this.#openedAt === null) return this.#ticket;
    if (this.#trial || this.#now() - this.#openedAt < this.#cooldown) return null;
    this.#trial = true;
    return ++this.#ticket;
  }

  success(ticket: number) {
    if (ticket !== this.#ticket) return;
    this.#failures = 0;
    this.#openedAt = null;
    this.#trial = false;
  }

  failure(ticket: number) {
    if (ticket !== this.#ticket) return;
    this.#failures += 1;
    if (this.#trial || this.#failures >= this.#limit) {
      this.#openedAt = this.#now();
      this.#ticket += 1;
    }
    this.#trial = false;
  }
}
