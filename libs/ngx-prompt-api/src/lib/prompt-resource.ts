import {
  Injector,
  ResourceRef,
  ResourceStreamItem,
  Signal,
  resource,
  signal,
} from '@angular/core';
import { PromptSession } from './prompt-session';
import { PromptInput, PromptOptions } from './types';

export interface PromptResourceOptions {
  /** The session to prompt. While it is `undefined`, the resource stays idle. */
  session: () => PromptSession | undefined;
  /** The prompt. Each new value starts a new answer and cancels the one before. While it is `undefined` or empty, the resource stays idle. */
  input: () => PromptInput | undefined;
  /** Options for each prompt, except `signal`: the resource cancels on its own. */
  promptOptions?: Omit<PromptOptions, 'signal'>;
  /** Prompt a copy of the session, so the answers don't add up in its context. Default: false. */
  fresh?: boolean;
  injector?: Injector;
}

export interface PromptResourceRef extends ResourceRef<string> {
  /** True while the model is still writing the answer. */
  readonly streaming: Signal<boolean>;
  /** Cancels the answer and keeps the text written so far. */
  stop(): void;
}

/**
 * A streaming resource for one prompt at a time: `value()` grows as the model writes the answer.
 * `status()` is `loading` until the first chunk arrives.
 */
export function promptResource(
  options: PromptResourceOptions,
): PromptResourceRef {
  const streaming = signal(false);
  let stopCurrent: (() => void) | undefined;

  const ref = resource({
    params: () => {
      const session = options.session();
      const input = options.input();
      return session && input && input.length > 0
        ? { session, input }
        : undefined;
    },
    defaultValue: '',
    injector: options.injector,
    stream: async ({ params, abortSignal }) => {
      const run = new AbortController();
      const cancel = () => run.abort();
      abortSignal.addEventListener('abort', cancel, { once: true });
      stopCurrent = cancel;

      const out = signal<ResourceStreamItem<string>>({ value: '' });
      let session = params.session;
      if (options.fresh) {
        try {
          session = await params.session.clone({ signal: run.signal });
        } catch (e) {
          abortSignal.removeEventListener('abort', cancel);
          if (run.signal.aborted) return out;
          throw e;
        }
      }
      const chunks = session.promptStreaming(params.input, {
        ...options.promptOptions,
        signal: run.signal,
      });
      let text = '';

      const finish = () => {
        abortSignal.removeEventListener('abort', cancel);
        if (stopCurrent === cancel) {
          stopCurrent = undefined;
          streaming.set(false);
        }
        if (options.fresh) session.destroy();
      };

      // Wait for the first chunk, so `status()` is `loading` until the model starts to answer.
      let first: IteratorResult<string, void>;
      try {
        first = await chunks.next();
      } catch (e) {
        finish();
        if (run.signal.aborted) return out;
        throw e;
      }
      if (first.done) {
        finish();
        return out;
      }
      text = first.value;
      out.set({ value: text });
      streaming.set(true);

      (async () => {
        try {
          for await (const chunk of chunks) {
            text += chunk;
            out.set({ value: text });
          }
        } catch (e) {
          if (!run.signal.aborted)
            out.set({ error: e instanceof Error ? e : new Error(String(e)) });
        } finally {
          finish();
        }
      })();

      return out;
    },
  });

  return Object.assign(ref, {
    streaming: streaming.asReadonly(),
    stop: () => stopCurrent?.(),
  });
}
