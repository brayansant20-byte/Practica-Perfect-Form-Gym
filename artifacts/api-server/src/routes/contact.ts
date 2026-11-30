import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, contactMessagesTable } from "@workspace/db";
import { SubmitContactBody, SubmitContactResponse } from "@workspace/api-zod";

const router: IRouter = Router();

type EmailStatus = "sent" | "not_configured" | "failed";
const CONTACT_RATE_LIMIT = 10;
const CONTACT_RATE_WINDOW_MS = 10 * 60 * 1000;
const contactRequests = new Map<string, number[]>();
let requestsSinceCleanup = 0;

function isRateLimited(ipAddress: string): boolean {
  const now = Date.now();
  const recentRequests = (contactRequests.get(ipAddress) ?? []).filter(
    (timestamp) => now - timestamp < CONTACT_RATE_WINDOW_MS,
  );

  recentRequests.push(now);
  contactRequests.set(ipAddress, recentRequests);
  requestsSinceCleanup += 1;

  if (requestsSinceCleanup >= 100) {
    for (const [ip, timestamps] of contactRequests) {
      const active = timestamps.filter(
        (timestamp) => now - timestamp < CONTACT_RATE_WINDOW_MS,
      );
      if (active.length === 0) {
        contactRequests.delete(ip);
      } else {
        contactRequests.set(ip, active);
      }
    }
    requestsSinceCleanup = 0;
  }

  return recentRequests.length > CONTACT_RATE_LIMIT;
}

function normalizeContactInput(input: unknown): unknown {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return input;
  }

  const values = input as Record<string, unknown>;
  return {
    ...values,
    name: typeof values.name === "string" ? values.name.trim() : values.name,
    email:
      typeof values.email === "string"
        ? values.email.trim().toLowerCase()
        : values.email,
    phone: typeof values.phone === "string" ? values.phone.trim() : values.phone,
    message:
      typeof values.message === "string"
        ? values.message.trim()
        : values.message,
  };
}

function isValidMexicanPhone(phone: string): boolean {
  if (!/^\+?[0-9\s-]+$/.test(phone)) {
    return false;
  }

  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 || (digits.length === 12 && digits.startsWith("52"));
}

async function sendEmailNotification(input: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<EmailStatus> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    return "not_configured";
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: "Nuevo mensaje de contacto — Perfect Form Gym",
        text: [
          `Nombre: ${input.name}`,
          `Correo: ${input.email}`,
          `Teléfono: ${input.phone}`,
          "",
          "Mensaje:",
          input.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(8_000),
    });

    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

router.post("/contact", async (req, res): Promise<void> => {
  const ipAddress = req.ip || req.socket.remoteAddress || "unknown";
  if (isRateLimited(ipAddress)) {
    res.status(429).json({
      error: "Recibimos demasiadas solicitudes desde esta conexión. Intenta más tarde.",
    });
    return;
  }

  const parsed = SubmitContactBody.safeParse(normalizeContactInput(req.body));
  if (!parsed.success || !isValidMexicanPhone(parsed.data?.phone ?? "")) {
    res.status(400).json({
      error: "Los datos no son válidos. Revisa el formulario e inténtalo de nuevo.",
    });
    return;
  }

  const [savedMessage] = await db
    .insert(contactMessagesTable)
    .values(parsed.data)
    .returning({
      id: contactMessagesTable.id,
      createdAt: contactMessagesTable.createdAt,
    });

  const emailStatus = await sendEmailNotification(parsed.data);

  try {
    await db
      .update(contactMessagesTable)
      .set({ emailStatus })
      .where(eq(contactMessagesTable.id, savedMessage.id));
  } catch (error) {
    req.log.error(
      { err: error, contactMessageId: savedMessage.id },
      "Could not update contact email status",
    );
  }

  const response = SubmitContactResponse.parse({
    id: savedMessage.id,
    createdAt: savedMessage.createdAt.toISOString(),
    emailStatus,
  });

  req.log.info(
    { contactMessageId: savedMessage.id, emailStatus },
    "Contact message received",
  );
  res.status(201).json(response);
});

export default router;
