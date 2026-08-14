import { PlayStoreApp, SearchPageContext } from './app';
import { ExtensionSettings } from './settings';

export type MessageType =
  | 'GET_APP_METADATA'
  | 'APP_METADATA_RESPONSE'
  | 'GET_CURRENT_PAGE_STATUS'
  | 'PAGE_STATUS_RESPONSE'
  | 'CLEAR_CACHE'
  | 'CACHE_CLEARED'
  | 'GET_SETTINGS'
  | 'SETTINGS_RESPONSE'
  | 'UPDATE_SETTINGS'
  | 'SETTINGS_UPDATED';

export interface BaseMessage {
  type: MessageType;
}

export interface GetAppMetadataMessage extends BaseMessage {
  type: 'GET_APP_METADATA';
  packageName: string;
  forceRefresh?: boolean;
}

export interface AppMetadataResponseMessage extends BaseMessage {
  type: 'APP_METADATA_RESPONSE';
  packageName: string;
  data: PlayStoreApp | null;
  error?: string;
}

export interface GetCurrentPageStatusMessage extends BaseMessage {
  type: 'GET_CURRENT_PAGE_STATUS';
}

export interface PageStatusResponseMessage extends BaseMessage {
  type: 'PAGE_STATUS_RESPONSE';
  mode: 'search' | 'app_detail' | 'unsupported';
  context?: SearchPageContext;
  appsCount?: number;
  analyzedCount?: number;
}

export interface ClearCacheMessage extends BaseMessage {
  type: 'CLEAR_CACHE';
}

export interface CacheClearedMessage extends BaseMessage {
  type: 'CACHE_CLEARED';
  success: boolean;
}

export interface GetSettingsMessage extends BaseMessage {
  type: 'GET_SETTINGS';
}

export interface SettingsResponseMessage extends BaseMessage {
  type: 'SETTINGS_RESPONSE';
  settings: ExtensionSettings;
}

export interface UpdateSettingsMessage extends BaseMessage {
  type: 'UPDATE_SETTINGS';
  settings: Partial<ExtensionSettings>;
}

export interface SettingsUpdatedMessage extends BaseMessage {
  type: 'SETTINGS_UPDATED';
  settings: ExtensionSettings;
}

export type ExtensionMessage =
  | GetAppMetadataMessage
  | AppMetadataResponseMessage
  | GetCurrentPageStatusMessage
  | PageStatusResponseMessage
  | ClearCacheMessage
  | CacheClearedMessage
  | GetSettingsMessage
  | SettingsResponseMessage
  | UpdateSettingsMessage
  | SettingsUpdatedMessage;
