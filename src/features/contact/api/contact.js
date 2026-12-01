export function saveContactMessage(message) {
  const key = "loopie-requests";
  const requests = JSON.parse(localStorage.getItem(key) ?? "[]");
  localStorage.setItem(
    key,
    JSON.stringify([
      { ...message, kind: "رسالة تواصل", date: new Date().toISOString() },
      ...requests,
    ]),
  );
}
