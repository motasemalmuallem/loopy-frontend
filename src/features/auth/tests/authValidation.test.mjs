import assert from "node:assert/strict";
import test from "node:test";
import {
  getAuthError,
  recoverySchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordRequestSchema,
  resetPasswordSchema,
  verificationSchema,
} from "../schemas/authValidation.js";

const registration = {
  fullName: "اسم تجريبي",
  identifier: "test@example.com",
  password: "Password123!",
  confirmPassword: "Password123!",
};

test("registration passwords require eight characters and all character groups", () => {
  for (const password of [
    "Ab1!xyz",
    "abcd123!",
    "ABCD123!",
    "Abcdefg!",
    "Abcd1234",
    "Abcd123 ",
  ]) {
    assert.equal(
      registerSchema.safeParse({
        ...registration,
        password,
        confirmPassword: password,
        acceptedTerms: true,
      }).success,
      false,
      password,
    );
  }
  assert.equal(
    registerSchema.shape.password.safeParse("Abcd123!").success,
    true,
  );
});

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

test("password reset validates the challenge and API payload fields", () => {
  const reset = {
    challengeId: "98ea6d1d-c67c-4c0d-a742-63653ff3b0ef",
    code: "123456",
    newPassword: "changed123",
    confirmPassword: "changed123",
  };
  assert.equal(resetPasswordSchema.safeParse(reset).success, true);
  assert.equal(
    resetPasswordSchema.safeParse({ ...reset, challengeId: undefined })
      .success,
    false,
  );
  assert.equal(
    resetPasswordSchema.safeParse({ ...reset, confirmPassword: "different" })
      .success,
    false,
  );
  assert.deepEqual(
    resetPasswordRequestSchema.parse({
      challengeId: reset.challengeId,
      code: reset.code,
      newPassword: reset.newPassword,
    }),
    {
      challengeId: reset.challengeId,
      code: reset.code,
      newPassword: reset.newPassword,
    },
  );
});

test("OTP verification and resend require a UUID challenge ID", () => {
  const challengeId = "98ea6d1d-c67c-4c0d-a742-63653ff3b0ef";
  assert.equal(
    verificationSchema.safeParse({ challengeId, code: "123456" }).success,
    true,
  );
  assert.equal(
    verificationSchema.safeParse({ code: "123456" }).success,
    false,
  );
  assert.equal(
    verificationSchema.safeParse({ challengeId, code: "12345" }).success,
    false,
  );
  assert.equal(
    resendVerificationSchema.safeParse({ challengeId }).success,
    true,
  );
  assert.equal(resendVerificationSchema.safeParse({}).success, false);
});

test("missing authentication endpoints show a localized service message", () => {
  assert.match(
    getAuthError({ response: { status: 404 } }, "register", "email"),
    /خدمة المصادقة غير متاحة/,
  );
  assert.match(
    getAuthError(new Error("Missing VITE_API_BASE_URL"), "login", "email"),
    /وضع المحاكاة/,
  );
});
