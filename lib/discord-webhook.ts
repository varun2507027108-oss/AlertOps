import { CriticalAlert } from './types';

/**
 * Sends a Discord Webhook notification for forwarded critical alerts.
 */
export async function sendDiscordWebhook(
  webhookUrl: string,
  alert: CriticalAlert
): Promise<{ success: boolean; error?: string }> {
  if (!webhookUrl || webhookUrl.includes('dummy')) {
    // Simulated successful dispatch for dummy URLs
    return { success: true };
  }

  try {
    // Discord hard limits: title 256, description 4096, field values 1024
    const truncated = (text: string, max: number) =>
      text.length > max ? `${text.slice(0, max - 3)}...` : text;
    const serviceName = truncated(alert.serviceName, 200);
    const description = truncated(alert.message, 4000);
    const reason = truncated(alert.reason || 'Deduplicated & Rate Limited', 1000);

    const payload = {
      username: 'AlertOps Middleware',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/1157/1157000.png',
      embeds: [
        {
          title: truncated(`🚨 Critical Alert: ${serviceName} (Code ${alert.errorCode})`, 256),
          description: `\`\`\`\n${description}\n\`\`\``,
          color: 0xe74c3c, // Red
          fields: [
            {
              name: 'Service Name',
              value: `\`${serviceName}\``,
              inline: true,
            },
            {
              name: 'Error Code',
              value: `\`${alert.errorCode}\``,
              inline: true,
            },
            {
              name: 'Suppressed Duplicates',
              value: `${alert.duplicateCount} logs filtered`,
              inline: true,
            },
            {
              name: 'Pass Reason',
              value: reason,
              inline: false,
            },
          ],
          timestamp: new Date(alert.timestamp).toISOString(),
          footer: {
            text: 'AlertOps Intelligent Noise Reducer',
          },
        },
      ],
    };

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      return { success: true };
    } else {
      const errText = await res.text();
      return { success: false, error: `Discord HTTP ${res.status}: ${errText}` };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}
