/**
 * state.js — the single source of truth for app state.
 *
 * A tiny observable store: read with `getState()`, change with `setState()`,
 * react with `subscribe()`. State objects are replaced, never mutated, so a
 * subscriber can compare `state` with `previous` to see what changed.
 *
 * Shape:
 *   view      'test' | 'results' | 'history'
 *   status    'idle' | 'running' | 'finished'
 *   settings  { mode, content, amounts: { time, words, quote } }
 *   lastResult   result of the most recent test (or null)
 *   lastWords    target words of the most recent test (used by "repeat test")
 */

/**
 * @param {object} initialState
 * @returns {{
 *   getState: () => object,
 *   setState: (patch: object) => void,
 *   updateSettings: (patch: object) => void,
 *   subscribe: (listener: (state: object, previous: object) => void) => () => void
 * }}
 */
export function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  function setState(patch) {
    const previous = state;
    state = { ...state, ...patch };
    for (const listener of listeners) listener(state, previous);
  }

  return {
    getState: () => state,
    setState,

    /** Merge a partial settings object (amounts are merged one level deep). */
    updateSettings(patch) {
      const { settings } = state;
      setState({
        settings: { ...settings, ...patch, amounts: { ...settings.amounts, ...patch.amounts } },
      });
    },

    /** @returns {() => void} Unsubscribe function. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
