import { z } from "zod";
import { normalizeDigits } from "../utils/normalizeDigits.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[\d\s().-]+$/;

export function getIdentifierType(identifier) {
  return emailPattern.test(identifier.trim()) ? "email" : "phone";
}

export function normalizeIdentifier(identifier, identifierType) {
  const trimmedIdentifier = identifier.trim();
  return identifierType === "phone"
    ? normalizeDigits(trimmedIdentifier).replace(/[\s().-]/g, "")
    : trimmedIdentifier;
}

export const identifierSchema = z
  .string()
  .trim()
  .min(1, "يرجى إدخال البريد الإلكتروني أو رقم الهاتف المحمول.")
  .refine((value) => {
    if (emailPattern.test(value)) return true;
    const normalizedValue = normalizeDigits(value);
    const digitCount = normalizedValue.replace(/\D/g, "").length;
    return (
      phonePattern.test(normalizedValue) && digitCount >= 7 && digitCount <= 15
    );
  }, "يرجى إدخال بريد إلكتروني صحيح أو رقم هاتف يتكون من 7 إلى 15 رقماً.");

export const verificationSchema = z.object({
  challengeId: z.uuid(),
  code: z.string().regex(/^\d{6}$/, "أدخل رمز التحقق من ست خانات."),
});

export const resendVerificationSchema = z.object({
  challengeId: z.uuid(),
});

const registrationVerificationSchema = z
  .object({
    challengeId: z.uuid(),
    expiresAt: z.iso.datetime({ offset: true }),
    retryAfterSeconds: z.number().int(),
    requiresOtp: z.literal(true),
    channel: z.enum(["email", "whatsapp"]),
  })
  .passthrough();

export const registrationResultSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    email: z.email().nullable(),
    phoneNumber: z.string().nullable(),
    role: z.enum(["USER", "ADMIN", "DELIVERY_WORKER"]),
    locale: z.string(),
    city: z.string().nullable(),
    theme: z.enum(["light", "dark", "system"]),
    verification: registrationVerificationSchema.nullable(),
  })
  .passthrough();

const requiredPasswordSchema = z
  .string()
  .refine((value) => value.trim().length > 0, "يرجى إدخال كلمة المرور.");

export const registrationPasswordHint =
  "8 خانات على الأقل، فيها حرف إنجليزي كبير وحرف صغير ورقم ورمز مثل ! أو @.";

export const registrationPasswordSchema = requiredPasswordSchema
  .min(8, registrationPasswordHint)
  .regex(/[A-Z]/, registrationPasswordHint)
  .regex(/[a-z]/, registrationPasswordHint)
  .regex(/[0-9]/, registrationPasswordHint)
  .regex(/[\p{P}\p{S}]/u, registrationPasswordHint);

export const loginSchema = z.object({
  identifier: identifierSchema,
  password: requiredPasswordSchema,
  rememberMe: z.boolean().optional(),
});

export const recoverySchema = z.object({
  identifier: identifierSchema,
});

export const passwordResetRequestSchema = z.union([
  z
    .object({
      email: z.string().email().max(255),
    })
    .strict(),
  z
    .object({
      phoneNumber: z.string().min(1),
    })
    .strict(),
]);

export const resetPasswordRequestSchema = z
  .object({
    challengeId: z.uuid(),
    code: z.string().regex(/^\d{6}$/, "أدخل رمز التحقق من ست خانات."),
    newPassword: requiredPasswordSchema
      .min(8, "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")
      .max(128),
  })
  .strict();

export const resetPasswordSchema = resetPasswordRequestSchema
  .extend({ confirmPassword: z.string() })
  .refine(
    ({ newPassword, confirmPassword }) => newPassword === confirmPassword,
    {
      path: ["confirmPassword"],
      message: "كلمتا المرور غير متطابقتين.",
    },
  );

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "يرجى إدخال الاسم الكامل.")
      .min(2, "يجب ألا يقل الاسم الكامل عن حرفين.")
      .max(80, "يجب ألا يتجاوز الاسم الكامل 80 حرفاً."),
    identifier: identifierSchema,
    password: registrationPasswordSchema,
    confirmPassword: z.string(),
    acceptedTerms: z.boolean().refine(Boolean, {
      message: "يرجى الموافقة على الشروط والأحكام وسياسة الخصوصية.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "كلمتا المرور غير متطابقتين.",
  });

function getHelpfulBackendDetail(error, status) {
  if (![400, 409, 422, 429].includes(status)) return "";

  const detail = error.response?.data?.message ?? error.response?.data?.detail;
  if (
    typeof detail === "string" &&
    detail.length <= 180 &&
    /[\u0600-\u06FF]/.test(detail) &&
    !/[\r\n]/.test(detail)
  ) {
    return ` ${detail}`;
  }
  return "";
}

export function getAuthError(error, mode, identifierType) {
  const status = error.status ?? error.response?.status;
  if (
    [
      "ACCOUNT_UNVERIFIED",
      "INVALID_VERIFICATION_CODE",
      "VERIFICATION_UNAVAILABLE",
      "INVALID_RESET_TOKEN",
    ].includes(error.code)
  )
    return error.message;
  const detail = getHelpfulBackendDetail(error, status);
  if (!status) {
    if (error.message?.includes("VITE_API_BASE_URL")) {
      return "خدمة المصادقة غير مهيأة. تحقق من VITE_API_BASE_URL أو فعّل وضع المحاكاة.";
    }
    if (error.message?.includes("did not include an access token")) {
      return "لم تُرجع خدمة المصادقة بيانات الجلسة المطلوبة. يرجى المحاولة لاحقاً.";
    }
    return "تعذر الاتصال بخدمة المصادقة. تحقق من اتصالك بالإنترنت ثم حاول مجدداً.";
  }
  if (mode === "verify" && [400, 401, 422].includes(status)) {
    return `تعذّر تأكيد الرمز. تحقق منه أو اطلب رمزاً جديداً.${detail}`;
  }
  if (status === 401) {
    return mode === "register"
      ? "تعذر التحقق من بيانات التسجيل. يرجى مراجعتها والمحاولة مجدداً."
      : `${identifierType === "email" ? "البريد الإلكتروني" : "رقم الهاتف"} أو كلمة المرور غير صحيحة.`;
  }
  if (status === 403) {
    return "لا يمكن استخدام هذا الحساب حالياً. يرجى التواصل مع الدعم عند الحاجة.";
  }
  if (status === 404) {
    return "خدمة المصادقة غير متاحة حالياً. يرجى المحاولة لاحقاً.";
  }
  if (status === 409) {
    return `يوجد حساب مسجل بهذا ${identifierType === "email" ? "البريد الإلكتروني" : "رقم الهاتف"}. جرّب تسجيل الدخول بدلاً من ذلك.${detail}`;
  }
  if (status === 423) {
    return "تم إيقاف هذا الحساب مؤقتاً. يرجى المحاولة لاحقاً أو التواصل مع الدعم.";
  }
  if (status === 429) {
    return `تجاوزت عدد المحاولات المسموح به. انتظر قليلاً ثم حاول مجدداً.${detail}`;
  }
  if (status === 400 || status === 422) {
    return `تعذر قبول بعض البيانات. تحقق من الحقول وحاول مجدداً.${detail}`;
  }
  if (status >= 500) {
    return "خدمة المصادقة غير متاحة مؤقتاً. يرجى المحاولة بعد قليل.";
  }
  return "تعذر إكمال الطلب. يرجى المحاولة مجدداً.";
}
