import {
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
} from '@angular/core';
import { PromptSession } from './prompt-session';
import {
  PromptApiUnsupportedError,
  PromptAvailability,
  PromptAvailabilityOptions,
  PromptSessionOptions,
} from './types';

/** Default options for every session `PromptApi` creates. Set them with `providePromptApi()`. */
export const PROMPT_API_DEFAULTS =
  new InjectionToken<LanguageModelCreateOptions>('PROMPT_API_DEFAULTS', {
    providedIn: 'root',
    factory: () => ({}),
  });

/** Sets default session options for the app, for example `expectedInputs` or `initialPrompts`. */
export function providePromptApi(
  defaults: LanguageModelCreateOptions = {},
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: PROMPT_API_DEFAULTS, useValue: defaults },
  ]);
}

/** True when the browser has the Prompt API. Safe to call on the server. */
export function isPromptApiSupported(): boolean {
  return typeof globalThis !== 'undefined' && 'LanguageModel' in globalThis;
}

/** Entry point to the browser's Prompt API. */
@Injectable({ providedIn: 'root' })
export class PromptApi {
  private readonly defaults = inject(PROMPT_API_DEFAULTS);

  /** True when the browser has the Prompt API. */
  isSupported(): boolean {
    return isPromptApiSupported();
  }

  /** Tells whether the model can run with these options, and whether it must be downloaded first. */
  async availability(
    options?: PromptAvailabilityOptions,
  ): Promise<PromptAvailability> {
    if (!isPromptApiSupported()) return 'unsupported';
    const { expectedInputs, expectedOutputs, tools } = this.defaults;
    return LanguageModel.availability({
      expectedInputs,
      expectedOutputs,
      tools,
      ...options,
    });
  }

  /**
   * Creates a session. When the availability is `downloadable`, this starts the model download,
   * and the browser requires a user gesture (a click) for that.
   */
  async create(options: PromptSessionOptions = {}): Promise<PromptSession> {
    if (!isPromptApiSupported()) throw new PromptApiUnsupportedError();
    const { onDownloadProgress, ...createOptions } = {
      ...this.defaults,
      ...options,
    } as PromptSessionOptions;
    const monitor = createOptions.monitor;
    const native = await LanguageModel.create({
      ...createOptions,
      monitor: (m) => {
        monitor?.(m);
        if (onDownloadProgress)
          m.addEventListener('downloadprogress', (e) =>
            onDownloadProgress(e.loaded),
          );
      },
    });
    return new PromptSession(native);
  }
}
