import { google } from 'googleapis';
import { getAuthenticatedClient } from './oauth.service.js';
import { MAX_DRIVE_FILES } from '../../config/constants.js';
import type { DriveFile } from '../../types/index.js';

async function getDriveClient(userId: string) {
  const auth = await getAuthenticatedClient(userId);
  return google.drive({ version: 'v3', auth });
}

const FIELDS = 'id,name,mimeType,size,modifiedTime,createdTime,webViewLink,iconLink,parents,owners,shared';

function mapFile(file: {
  id?: string | null;
  name?: string | null;
  mimeType?: string | null;
  size?: string | null;
  modifiedTime?: string | null;
  createdTime?: string | null;
  webViewLink?: string | null;
  iconLink?: string | null;
  parents?: string[] | null;
  owners?: { displayName?: string | null; emailAddress?: string | null }[] | null;
  shared?: boolean | null;
}): DriveFile {
  return {
    id: file.id ?? '',
    name: file.name ?? '',
    mimeType: file.mimeType ?? '',
    size: file.size ? parseInt(file.size) : undefined,
    modifiedTime: file.modifiedTime ?? '',
    createdTime: file.createdTime ?? '',
    webViewLink: file.webViewLink ?? undefined,
    iconLink: file.iconLink ?? undefined,
    parents: file.parents ?? undefined,
    owners: file.owners?.map((o) => ({
      displayName: o.displayName ?? '',
      emailAddress: o.emailAddress ?? '',
    })),
    shared: file.shared ?? false,
  };
}

export const driveService = {
  async listFiles(
    userId: string,
    folderId?: string,
    maxResults = MAX_DRIVE_FILES,
  ): Promise<DriveFile[]> {
    const drive = await getDriveClient(userId);
    const query = folderId ? `'${folderId}' in parents and trashed = false` : 'trashed = false';

    const response = await drive.files.list({
      q: query,
      fields: `files(${FIELDS})`,
      orderBy: 'modifiedTime desc',
      pageSize: maxResults,
    });

    return (response.data.files ?? []).map(mapFile);
  },

  async searchFiles(userId: string, query: string, maxResults = 20): Promise<DriveFile[]> {
    const drive = await getDriveClient(userId);
    const searchQuery = `name contains '${query.replace(/'/g, "\\'")}' and trashed = false`;

    const response = await drive.files.list({
      q: searchQuery,
      fields: `files(${FIELDS})`,
      orderBy: 'modifiedTime desc',
      pageSize: maxResults,
    });

    return (response.data.files ?? []).map(mapFile);
  },

  async getFileMetadata(userId: string, fileId: string): Promise<DriveFile> {
    const drive = await getDriveClient(userId);
    const response = await drive.files.get({
      fileId,
      fields: FIELDS,
    });
    return mapFile(response.data);
  },

  async getRecentFiles(userId: string, maxResults = 10): Promise<DriveFile[]> {
    const drive = await getDriveClient(userId);
    const response = await drive.files.list({
      q: "trashed = false and mimeType != 'application/vnd.google-apps.folder'",
      fields: `files(${FIELDS})`,
      orderBy: 'modifiedTime desc',
      pageSize: maxResults,
    });
    return (response.data.files ?? []).map(mapFile);
  },

  formatFileSize(bytes?: number): string {
    if (!bytes) return 'Unknown size';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  },

  getMimeTypeLabel(mimeType: string): string {
    const map: Record<string, string> = {
      'application/vnd.google-apps.document': 'Google Doc',
      'application/vnd.google-apps.spreadsheet': 'Google Sheet',
      'application/vnd.google-apps.presentation': 'Google Slides',
      'application/vnd.google-apps.folder': 'Folder',
      'application/pdf': 'PDF',
      'image/jpeg': 'Image',
      'image/png': 'Image',
      'video/mp4': 'Video',
    };
    return map[mimeType] ?? mimeType.split('/').pop() ?? 'File';
  },
};
