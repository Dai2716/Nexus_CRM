// Test-only preload: Windows child.kill('SIGTERM') force-terminates the process.
// Invoke the real CLI's registered handler via IPC instead; no application API is added.
if (process.env.NODE_ENV !== 'test' || !process.connected) {
  throw new Error('The Windows shutdown test helper requires test mode and an IPC channel');
}

process.once('message', (message) => {
  if (message !== 'runtime-test:SIGTERM') throw new Error('Unexpected shutdown test message');
  if (process.listenerCount('SIGTERM') === 0) throw new Error('Server SIGTERM handler was not registered');
  process.disconnect();
  process.emit('SIGTERM');
});
