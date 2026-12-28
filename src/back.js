// The back button of an Android phone. Without this it would close the whole game from the yard or in the middle of a race.
// away(): are we somewhere other than the start screen? go(): one step back. Browsers that cannot do it stay as they were.
export function createBack({ away, go, on = true, Watcher = globalThis.CloseWatcher }) {
  let watch = null;
  function update() {
    if (!on || !Watcher) return;
    if (!away()) { const w = watch; watch = null; w?.destroy(); return; }
    if (watch) return;
    const w = watch = new Watcher();
    w.onclose = () => { if (watch !== w) return; watch = null; go(); update(); };   // each one is good for a single press
  }
  return { update };
}
