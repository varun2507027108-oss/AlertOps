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
    const payload = {
      username: 'AlertOps Middleware',
      avatar_url: 'https://cdn-icons-png.flaticon.com/512/1157/1157000.png',
      embeds: [
        {
          title: `🚨 Critical Alert: ${alert.serviceName} (Code ${alert.errorCode})`,
          description: `\`\`\`\n${alert.message}\n\`\`\``,
          color: 0xe74c3c, // Red
          fields: [
            {
              name: 'Service Name',
              value: `\`${alert.serviceName}\``,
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
              value: alert.reason || 'Deduplicated & Rate Limited',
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
