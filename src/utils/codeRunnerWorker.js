/**
 * Executes user-written JavaScript inside an isolated Web Worker with a strict
 * timeout so infinite loops (e.g. `while(true){}`) cannot freeze the UI tab.
 */
export function runJsInWorker(code, fnName, testCases, timeoutMs = 2000) {
  return new Promise((resolve, reject) => {
    const workerSrc = `
      self.onmessage = function(e) {
        const { code, fnName, testCases } = e.data;
        try {
          const factory = new Function(code + "\\n; return typeof " + fnName + " === 'function' ? " + fnName + " : null;");
          const userFn = factory();
          if (!userFn) {
            self.postMessage({ ok: false, error: 'Function "' + fnName + '" not found. Keep signature function ' + fnName + '(...).' });
            return;
          }
          const t0 = performance.now();
          const results = testCases.map(function(tc, idx) {
            const clonedArgs = JSON.parse(JSON.stringify(tc.args));
            const actual = userFn.apply(null, clonedArgs);
            const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
            return {
              index: idx + 1,
              input: JSON.stringify(tc.args).slice(1, -1),
              expected: JSON.stringify(tc.expected),
              actual: JSON.stringify(actual),
              passed: passed
            };
          });
          const elapsedMs = (performance.now() - t0).toFixed(2);
          self.postMessage({ ok: true, results: results, elapsedMs: elapsedMs });
        } catch (err) {
          self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      };
    `;

    const blob = new Blob([workerSrc], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`Time Limit Exceeded (${timeoutMs}ms) — check for infinite loops.`));
    }, timeoutMs);

    worker.onmessage = (e) => {
      clearTimeout(timer);
      cleanup();
      if (e.data.ok) {
        resolve({ results: e.data.results, elapsedMs: e.data.elapsedMs });
      } else {
        reject(new Error(e.data.error));
      }
    };

    worker.onerror = (err) => {
      clearTimeout(timer);
      cleanup();
      reject(new Error(err.message || 'Worker execution error'));
    };

    worker.postMessage({ code, fnName, testCases });
  });
}
