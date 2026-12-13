import {
  DestroyRef,
  Injector,
  Signal,
  assertInInjectionContext,
  inject,
  signal,
} from '@angular/core';
import { PromptApi } from './prompt-api';
import { PromptSession } from './prompt-session';
import { PromptAvailability, PromptSessionOptions } from './types';

/** Where the model is: still checking, one of the availability values, or ready with a session. */
export type LanguageModelStatus =
  'checking' | PromptAvailability | 'creating' | 'ready' | 'error';

export interface LanguageModelOptions extends Omit<
  PromptSessionOptions,
  'onDownloadProgress' | 'signal'
> {
  /** Create the session as soon as the model is `available`. Default: true. */
  autoCreate?: boolean;
  injector?: Injector;
}

export interface LanguageModelRef {
  /** Where the model is. */
  readonly status: Signal<LanguageModelStatus>;
  /** Model download progress, from 0 to 1. */
  readonly downloadProgress: Signal<number>;
  /** The session, once it is ready. */
  readonly session: Signal<PromptSession | undefined>;
  /** The error, when `status` is `error`. */
  readonly error: Signal<unknown>;
  /**
   * Creates the session, and downloads the model first if needed.
   * Call it from a click handler when `status` is `downloadable`: the browser needs a user gesture.
   */
  create(): Promise<PromptSession>;
  /** Destroys the session. Runs on its own when the component or service is destroyed. */
  destroy(): void;
}

/**
 * Model state as signals, for a component or service. Checks availability on start,
 * creates the session when the model is ready, and destroys it with the injector.
 */
export function injectLanguageModel(
  options: LanguageModelOptions = {},
): LanguageModelRef {
  if (!options.injector) assertInInjectionContext(injectLanguageModel);
  const injector = options.injector ?? inject(Injector);
  const api = injector.get(PromptApi);
  const { autoCreate = true, ...rest } = options;
  delete rest.injector;
  const createOptions = rest;

  const status = signal<LanguageModelStatus>('checking');
  const downloadProgress = signal(0);
  const session = signal<PromptSession | undefined>(undefined);
  const error = signal<unknown>(undefined);
  const abort = new AbortController();
  let pending: Promise<PromptSession> | undefined;

  const create = (): Promise<PromptSession> => {
    const current = session();
    if (current) return Promise.resolve(current);
    pending ??= api
      .create({
        ...createOptions,
        signal: abort.signal,
        onDownloadProgress: (p) => {
          status.set('downloading');
          downloadProgress.set(p);
        },
      } as PromptSessionOptions)
      .then(
        (s) => {
          if (abort.signal.aborted) {
            s.destroy();
            throw abort.signal.reason;
          }
          session.set(s);
          downloadProgress.set(1);
          status.set('ready');
          return s;
        },
        (e: unknown) => {
          pending = undefined;
          if (!abort.signal.aborted) {
            error.set(e);
            status.set('error');
          }
          throw e;
        },
      );
    if (status() !== 'downloading') status.set('creating');
    return pending;
  };

  const destroy = () => {
    abort.abort();
    session()?.destroy();
    session.set(undefined);
  };

  injector.get(DestroyRef).onDestroy(destroy);

  const { expectedInputs, expectedOutputs, tools } = createOptions;
  api.availability({ expectedInputs, expectedOutputs, tools }).then(
    (availability) => {
      if (abort.signal.aborted || status() !== 'checking') return;
      status.set(availability);
      if (availability === 'available' && autoCreate)
        create().catch(() => undefined);
    },
    (e: unknown) => {
      error.set(e);
      status.set('error');
    },
  );

  return {
    status: status.asReadonly(),
    downloadProgress: downloadProgress.asReadonly(),
    session: session.asReadonly(),
    error: error.asReadonly(),
    create,
    destroy,
  };
}
