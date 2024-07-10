export function generateSessionId() {
  const session = Math.random().toString(36).substr(2, 9);
  console.log(session);
  return session;
}
