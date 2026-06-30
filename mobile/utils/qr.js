export function parseFriendQr(data) {
  if (!data) return null;
  const trimmed = String(data).trim();
  const match = trimmed.match(/^changliao:\/\/friend\/([a-fA-F0-9]{24})$/);
  if (match) return match[1];
  try {
    const obj = JSON.parse(trimmed);
    if (obj.type === 'changliao_friend' && obj.userId) return obj.userId;
  } catch {
    // ignore
  }
  return null;
}
