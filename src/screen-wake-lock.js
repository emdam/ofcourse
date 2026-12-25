// Keep a screen lock only while the current activity and page need it.
// Serialize requests so late grants cannot outlive a finished round.
export function createScreenWakeLock({
  request,
  isVisible,
  onChange = () => {},
}) {
  let wanted = false;
  let suspended = false;
  let held = null;
  let pending = null;
  let revision = 0;
  let attemptedRevision = -1;
  let status = "idle";

  function report(next) {
    if (next === status) return;
    status = next;
    onChange(next);
  }

  function needed() {
    return wanted && !suspended && isVisible();
  }

  async function release(lock) {
    if (lock && !lock.released) {
      try {
        await lock.release();
      } catch {
        // The platform may have already released it as the page was hidden.
      }
    }
  }

  function reconcile() {
    if (!needed()) {
      const old = held;
      held = null;
      report("idle");
      return release(old);
    }
    if (held && !held.released) return Promise.resolve();
    if (pending || attemptedRevision === revision)
      return pending || Promise.resolve();

    attemptedRevision = revision;
    if (!request) {
      report("unavailable");
      return Promise.resolve();
    }

    report("requesting");
    pending = Promise.resolve()
      .then(() => request("screen"))
      .then(async (lock) => {
        if (!needed()) {
          await release(lock);
          return;
        }
        if (lock.released) {
          report("unavailable");
          return;
        }
        held = lock;
        lock.addEventListener("release", () => {
          if (held !== lock) return;
          held = null;
          report(needed() ? "unavailable" : "idle");
        });
        report("active");
      })
      .catch(() => {
        if (needed()) report("unavailable");
      })
      .finally(() => {
        pending = null;
        // Retry only for a new start/visibility event, never in a failure loop.
        if (needed() && !held && attemptedRevision !== revision)
          return reconcile();
      });
    return pending;
  }

  return {
    setActive(active) {
      if (wanted === active) return pending || Promise.resolve();
      wanted = active;
      revision++;
      return reconcile();
    },
    refresh() {
      revision++;
      return reconcile();
    },
    suspend() {
      suspended = true;
      revision++;
      return reconcile();
    },
    resume() {
      suspended = false;
      revision++;
      return reconcile();
    },
  };
}
