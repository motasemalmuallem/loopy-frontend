import { AxiosError } from "axios";

const demoUser = {
  id: "user-1",
  fullName: "ريم حسن",
  email: "reem@example.com",
  phone: "+963900000011",
  role: "user",
  isSeller: false,
};
const accounts = new Map([
  ["email:reem@example.com", { password: "LoopieDemo2026!", user: demoUser }],
]);
let nextUserId = 1;

function authError(status, code, message) {
  const data = { error: { code, message } };
  const response = {
    data,
    status,
    statusText: status === 401 ? "Unauthorized" : "Conflict",
    headers: {},
    config: {},
  };
  return new AxiosError(
    message,
    status === 401 ? AxiosError.ERR_BAD_REQUEST : AxiosError.ERR_BAD_RESPONSE,
    {},
    undefined,
    response,
  );
}

export async function signInMock(identifier, password, identifierType) {
  const account = accounts.get(`${identifierType}:${identifier}`);
  if (!account || account.password !== password) {
    throw authError(401, "INVALID_CREDENTIALS", "بيانات الدخول غير صحيحة.");
  }
  return {
    data: {
      accessToken: `mock-access-${account.user.id}`,
      refreshToken: `mock-refresh-${account.user.id}`,
      user: account.user,
    },
  };
}

export async function registerMock({
  fullName,
  identifier,
  identifierType,
  password,
}) {
  const key = `${identifierType}:${identifier}`;
  if (accounts.has(key)) {
    throw authError(409, "ACCOUNT_EXISTS", "يوجد حساب بهذه البيانات.");
  }
  const user = {
    id: `mock-user-${nextUserId++}`,
    fullName,
    email: identifierType === "email" ? identifier : null,
    phone: identifierType === "phone" ? identifier : null,
    role: "user",
    isSeller: false,
  };
  accounts.set(key, { password, user });
  return { data: { user } };
}
