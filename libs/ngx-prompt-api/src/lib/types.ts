/// <reference types="dom-chromium-ai" />

/** What `LanguageModel.availability()` returns, plus `'unsupported'` when the browser has no Prompt API. */
export type PromptAvailability = Availability | 'unsupported';

/** Options for `availability()`: the subset of create options the browser checks. */
export type PromptAvailabilityOptions = LanguageModelCreateCoreOptions;

/** Options for `create()`: the native create options plus a download-progress callback. */
export type PromptSessionOptions = LanguageModelCreateOptions & {
  /** Called with the model download progress, from 0 to 1. */
  onDownloadProgress?: (progress: number) => void;
};

/** Input to `prompt()`, `promptStreaming()` and `append()`: a string or a list of messages. */
export type PromptInput = LanguageModelPrompt;

/** Options for `prompt()` and `promptStreaming()`. */
export type PromptOptions = LanguageModelPromptOptions;

/** Thrown when the browser has no `LanguageModel` global. */
export class PromptApiUnsupportedError extends Error {
  constructor() {
    super('The Prompt API (LanguageModel) is not available in this browser.');
    this.name = 'PromptApiUnsupportedError';
  }
}
