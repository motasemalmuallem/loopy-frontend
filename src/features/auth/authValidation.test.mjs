import assert from "node:assert/strict";
import test from "node:test";
import { recoverySchema, registerSchema } from "./authValidation.js";

const registration = {
  fullName: "اسم تجريبي",
  identifier: "test@example.com",
  password: "password123",
  confirmPassword: "password123",
};

test("registration requires acceptance of the terms and privacy policy", () => {
  const result = registerSchema.safeParse({
    ...registration,
    acceptedTerms: false,
  });

  assert.equal(result.success, false);
  assert.equal(result.error.issues[0].path[0], "acceptedTerms");
});

test("registration accepts terms when checked", () => {
  assert.equal(
    registerSchema.safeParse({ ...registration, acceptedTerms: true }).success,
    true,
  );
});

test("password recovery uses the shared email or phone validation", () => {
  assert.equal(
    recoverySchema.safeParse({ identifier: "test@example.com" }).success,
    true,
  );
  assert.equal(
    recoverySchema.safeParse({ identifier: "invalid" }).success,
    false,
  );
});
