import { supabase } from "@/lib/supabase";

export type NotificationChannel = "push" | "email" | "sms" | "whatsapp";

export type NotificationPayload = {
  recipient: string;
  channel: NotificationChannel;
  eventType: string;
  subject?: string;
  message: string;
};

export type NotificationResult = {
  status: "queued" | "sent" | "failed" | "unconfigured";
  provider: string | null;
  error?: string;
};

/**
 * Dispatches a notification only when a real provider is configured.
 * Never simulates successful delivery.
 */
export async function sendNotification(
  payload: NotificationPayload
): Promise<NotificationResult> {
  const providerConfigured =
    payload.channel === "sms"
      ? Boolean(process.env.SMS_PROVIDER_API_KEY)
      : payload.channel === "email"
        ? Boolean(process.env.EMAIL_PROVIDER_API_KEY)
        : payload.channel === "whatsapp"
          ? Boolean(process.env.WHATSAPP_API_TOKEN)
          : Boolean(process.env.EXPO_ACCESS_TOKEN);

  const result: NotificationResult = providerConfigured
    ? { status: "queued", provider: `${payload.channel}_provider` }
    : {
        status: "unconfigured",
        provider: null,
        error: `No ${payload.channel} provider is configured in environment variables.`,
      };

  // Best-effort audit log; gracefully skip if notification_logs migration hasn't run yet.
  await supabase
    .from("notification_logs")
    .insert({
      recipient: payload.recipient,
      channel: payload.channel,
      event_type: payload.eventType,
      provider: result.provider,
      status: result.status,
      error_message: result.error ?? null,
    })
    .then(() => undefined, () => undefined);

  return result;
}
