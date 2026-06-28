import { google } from 'googleapis';
import { getAuthenticatedClient } from './oauth.service.js';
import { MAX_EMAIL_FETCH } from '../../config/constants.js';
import type { GmailMessage, SendEmailRequest } from '../../types/index.js';

async function getGmailClient(userId: string) {
  const auth = await getAuthenticatedClient(userId);
  return google.gmail({ version: 'v1', auth });
}

function parseEmailHeaders(headers: { name?: string | null; value?: string | null }[]): {
  subject: string;
  from: string;
  fromEmail: string;
  to: string;
  date: string;
} {
  const get = (name: string) =>
    headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? '';

  const from = get('from');
  const emailMatch = from.match(/<(.+?)>/);
  return {
    subject: get('subject') || '(no subject)',
    from: from.replace(/<.+?>/, '').trim() || from,
    fromEmail: emailMatch ? emailMatch[1] : from,
    to: get('to'),
    date: get('date'),
  };
}

function decodeBase64Body(encoded?: string | null): string {
  if (!encoded) return '';
  try {
    const decoded = Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
      'utf-8',
    );
    return decoded;
  } catch {
    return '';
  }
}

function extractBody(payload: {
  mimeType?: string | null;
  body?: { data?: string | null } | null;
  parts?: { mimeType?: string | null; body?: { data?: string | null } | null }[] | null;
}): string {
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Body(payload.body.data);
  }
  if (payload.mimeType === 'text/html' && payload.body?.data) {
    const html = decodeBase64Body(payload.body.data);
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (payload.parts) {
    for (const part of payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64Body(part.body.data);
      }
    }
    for (const part of payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        const html = decodeBase64Body(part.body.data);
        return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
  }
  return '';
}

export const gmailService = {
  async getUnreadEmails(userId: string, maxResults = MAX_EMAIL_FETCH): Promise<GmailMessage[]> {
    const gmail = await getGmailClient(userId);
    const list = await gmail.users.messages.list({
      userId: 'me',
      q: 'is:unread',
      maxResults,
    });

    if (!list.data.messages?.length) return [];

    const messages = await Promise.all(
      list.data.messages.map(async (m) => {
        const msg = await gmail.users.messages.get({
          userId: 'me',
          id: m.id!,
          format: 'full',
        });
        const headers = parseEmailHeaders(msg.data.payload?.headers ?? []);
        return {
          id: msg.data.id!,
          threadId: msg.data.threadId!,
          ...headers,
          snippet: msg.data.snippet ?? '',
          body: extractBody(msg.data.payload ?? {}),
          isUnread: (msg.data.labelIds ?? []).includes('UNREAD'),
          labels: msg.data.labelIds ?? [],
        } as GmailMessage;
      }),
    );

    return messages;
  },

  async searchEmails(userId: string, query: string, maxResults = 10): Promise<GmailMessage[]> {
    const gmail = await getGmailClient(userId);
    const list = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults,
    });

    if (!list.data.messages?.length) return [];

    const messages = await Promise.all(
      list.data.messages.map(async (m) => {
        const msg = await gmail.users.messages.get({
          userId: 'me',
          id: m.id!,
          format: 'full',
        });
        const headers = parseEmailHeaders(msg.data.payload?.headers ?? []);
        return {
          id: msg.data.id!,
          threadId: msg.data.threadId!,
          ...headers,
          snippet: msg.data.snippet ?? '',
          body: extractBody(msg.data.payload ?? {}),
          isUnread: (msg.data.labelIds ?? []).includes('UNREAD'),
          labels: msg.data.labelIds ?? [],
        } as GmailMessage;
      }),
    );

    return messages;
  },

  async getThread(userId: string, threadId: string): Promise<GmailMessage[]> {
    const gmail = await getGmailClient(userId);
    const thread = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      format: 'full',
    });

    return (thread.data.messages ?? []).map((msg) => {
      const headers = parseEmailHeaders(msg.payload?.headers ?? []);
      return {
        id: msg.id!,
        threadId: msg.threadId!,
        ...headers,
        snippet: msg.snippet ?? '',
        body: extractBody(msg.payload ?? {}),
        isUnread: (msg.labelIds ?? []).includes('UNREAD'),
        labels: msg.labelIds ?? [],
      } as GmailMessage;
    });
  },

  async sendEmail(userId: string, data: SendEmailRequest): Promise<string> {
    const gmail = await getGmailClient(userId);

    const profile = await gmail.users.getProfile({ userId: 'me' });
    const fromEmail = profile.data.emailAddress!;

    const emailContent = [
      `From: ${fromEmail}`,
      `To: ${data.to}`,
      `Subject: ${data.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: ${data.isHtml ? 'text/html' : 'text/plain'}; charset=utf-8`,
      '',
      data.body,
    ].join('\r\n');

    const encoded = Buffer.from(emailContent)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const sent = await gmail.users.messages.send({
      userId: 'me',
      requestBody: { raw: encoded },
    });

    return sent.data.id!;
  },

  async draftReply(userId: string, threadId: string, body: string): Promise<string> {
    const gmail = await getGmailClient(userId);
    const thread = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
    });

    const lastMessage = thread.data.messages?.at(-1);
    const headers = parseEmailHeaders(lastMessage?.payload?.headers ?? []);

    const profile = await gmail.users.getProfile({ userId: 'me' });
    const fromEmail = profile.data.emailAddress!;

    const emailContent = [
      `From: ${fromEmail}`,
      `To: ${headers.fromEmail}`,
      `Subject: Re: ${headers.subject}`,
      `In-Reply-To: ${lastMessage?.id}`,
      `References: ${lastMessage?.id}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=utf-8`,
      '',
      body,
    ].join('\r\n');

    const encoded = Buffer.from(emailContent)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const draft = await gmail.users.drafts.create({
      userId: 'me',
      requestBody: {
        message: { raw: encoded, threadId },
      },
    });

    return draft.data.id!;
  },

  async markAsRead(userId: string, messageId: string): Promise<void> {
    const gmail = await getGmailClient(userId);
    await gmail.users.messages.modify({
      userId: 'me',
      id: messageId,
      requestBody: { removeLabelIds: ['UNREAD'] },
    });
  },

  async archiveEmail(userId: string, messageId: string): Promise<void> {
    const gmail = await getGmailClient(userId);
    await gmail.users.messages.modify({
      userId: 'me',
      id: messageId,
      requestBody: { removeLabelIds: ['INBOX'] },
    });
  },

  async getEmailCount(userId: string): Promise<{ unread: number; total: number }> {
    const gmail = await getGmailClient(userId);
    const profile = await gmail.users.getProfile({ userId: 'me' });
    const unreadList = await gmail.users.messages.list({
      userId: 'me',
      q: 'is:unread',
      maxResults: 1,
    });
    return {
      unread: unreadList.data.resultSizeEstimate ?? 0,
      total: profile.data.messagesTotal ?? 0,
    };
  },
};
