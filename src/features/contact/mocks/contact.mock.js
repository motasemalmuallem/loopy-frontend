export function saveMockContactMessage(message) {
  const key = "loopie-requests";
  const requests = JSON.parse(localStorage.getItem(key) ?? "[]");
  localStorage.setItem(
    key,
    JSON.stringify([
      { ...message, kind: "رسالة تواصل", date: new Date().toISOString() },
      ...requests,
    ]),
  );
  return { saved: true };
}
