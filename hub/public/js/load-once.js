// Run an async loader once and share its result; if it fails, forget the failure so the next call tries again.
export function loadOnce(fn) {
  let pending = null;
  return () => (pending ??= Promise.resolve().then(fn).catch((e) => { pending = null; throw e; }));
}
