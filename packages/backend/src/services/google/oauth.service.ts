import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../../config/env.js';
import { GOOGLE_SCOPES } from '../../config/constants.js';
import { tokenRepository } from '../../repositories/token.repository.js';
import { userRepository } from '../../repositories/user.repository.js';
import type { User, AuthTokens } from '../../types/index.js';

export function createOAuthClient(): OAuth2Client {
  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_REDIRECT_URI,
  );
}

export function getAuthorizationUrl(): string {
  const oauth2Client = createOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: GOOGLE_SCOPES,
    prompt: 'consent',
    include_granted_scopes: true,
  });
}

export async function exchangeCodeForTokens(code: string): Promise<{
  user: User;
  tokens: AuthTokens;
}> {
  const oauth2Client = createOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);

  // Get user profile
  const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
  const { data: profile } = await oauth2.userinfo.get();

  if (!profile.id || !profile.email) {
    throw new Error('Failed to get user profile from Google');
  }

  // Upsert user
  const user = userRepository.upsert({
    email: profile.email,
    name: profile.name ?? profile.email,
    picture: profile.picture ?? undefined,
    googleId: profile.id,
  });

  // Store encrypted tokens
  tokenRepository.upsert({
    userId: user.id,
    accessToken: tokens.access_token!,
    refreshToken: tokens.refresh_token ?? undefined,
    expiresAt: tokens.expiry_date ?? Date.now() + 3600_000,
    scope: tokens.scope ?? GOOGLE_SCOPES.join(' '),
  });

  return {
    user,
    tokens: {
      accessToken: tokens.access_token!,
      refreshToken: tokens.refresh_token ?? '',
      expiresIn: 3600,
    },
  };
}

export async function getAuthenticatedClient(userId: string): Promise<OAuth2Client> {
  const tokenRecord = tokenRepository.findByUserId(userId);
  if (!tokenRecord) {
    throw new Error('No OAuth tokens found for user. Please re-authenticate.');
  }

  const oauth2Client = createOAuthClient();
  oauth2Client.setCredentials({
    access_token: tokenRecord.accessToken,
    refresh_token: tokenRecord.refreshToken,
    expiry_date: tokenRecord.expiresAt,
  });

  // Auto-refresh if expired
  if (tokenRecord.expiresAt < Date.now() + 60_000) {
    const { credentials } = await oauth2Client.refreshAccessToken();
    tokenRepository.upsert({
      userId,
      accessToken: credentials.access_token!,
      refreshToken: credentials.refresh_token ?? tokenRecord.refreshToken,
      expiresAt: credentials.expiry_date ?? Date.now() + 3600_000,
      scope: credentials.scope ?? tokenRecord.scope,
    });
    oauth2Client.setCredentials(credentials);
  }

  return oauth2Client;
}

export function revokeTokens(userId: string): void {
  tokenRepository.deleteByUserId(userId);
}
