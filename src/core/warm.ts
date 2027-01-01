// Drawings prepared in advance, one at a time in idle moments: no waiting at start-up and no stutter in play

const warmQueue: Job[] = [];
let warming = false;

/** soon: the job is half done and the next step is short, so wait at most one frame even if the game is busy */
const whenIdle =
  'requestIdleCallback' in window
    ? (fn: () => void, soon?: boolean) => requestIdleCallback(fn, { timeout: soon ? 16 : 500 })
    : (fn: () => void, soon?: boolean) => setTimeout(fn, soon ? 16 : 60); // Safari has no requestIdleCallback

/** One function for each drawing of a collection that is painted on first use */
const posesOf = (art: Record<string, unknown>): Job[] => Object.keys(art).map((pose) => () => art[pose]);

/** jobs: functions that draw one thing each; if one returns false it has not finished, and is called again soon */
function warm(jobs: Job[]) {
  warmQueue.push(...jobs);
  if (warming || !warmQueue.length) return;
  warming = true;
  whenIdle(warmNext);
}

/** Removes from the queue a job that is no longer needed */
function cool(job: Job) {
  const at = warmQueue.indexOf(job);
  if (at >= 0) warmQueue.splice(at, 1);
}

function warmNext() {
  warming = warmQueue.length > 0;
  if (!warming) return;
  const job = warmQueue.shift() as Job; // the queue is not empty, see above
  const unfinished = job() === false;
  if (unfinished) warmQueue.unshift(job);
  if (warmQueue.length) whenIdle(warmNext, unfinished);
  else warming = false;
}
