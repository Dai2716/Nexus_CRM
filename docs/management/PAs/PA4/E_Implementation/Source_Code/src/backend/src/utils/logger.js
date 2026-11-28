// Only explicitly safe operational metadata is accepted; never serialize an Error/request/body.
export function log(event, metadata = {}, write = console.log) {
  const output = { event };
  for (const key of ['requestId', 'method', 'route', 'status', 'durationMs', 'port', 'errorCode']) {
    if (metadata[key] !== undefined) output[key] = metadata[key];
  }
  write(JSON.stringify(output));
}
