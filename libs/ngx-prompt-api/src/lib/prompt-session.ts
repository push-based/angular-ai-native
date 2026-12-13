import { signal } from '@angular/core';
import { PromptInput, PromptOptions } from './types';

/**
 * A Prompt API session. Wraps a native `LanguageModel` and keeps its context usage in signals.
 * The session keeps the conversation: every prompt and answer is added to its context.
 */
export class PromptSession {
  private readonly usage = signal(0);
  private readonly overflow = signal(false);
  private readonly destroyedState = signal(false);

  /** Tokens the conversation uses now. Updated after each prompt, append and clone. */
  readonly contextUsage = this.usage.asReadonly();
  /** True after the browser dropped old messages because the context window was full. */
  readonly contextOverflowed = this.overflow.asReadonly();
  /** True after `destroy()`. */
  readonly destroyed = this.destroyedState.asReadonly();
  /** The most tokens the conversation can hold. */
  readonly contextWindow: number;

  constructor(
    /** The native session, for anything this wrapper does not cover. */
    readonly native: LanguageModel,
  ) {
    this.contextWindow = native.contextWindow ?? native.inputQuota ?? 0;
    this.syncUsage();
    native.addEventListener('contextoverflow', () => this.overflow.set(true));
  }

  /** Sends the input and resolves with the whole answer. */
  async prompt(input: PromptInput, options?: PromptOptions): Promise<string> {
    try {
      return await this.native.prompt(input, options);
    } finally {
      this.syncUsage();
    }
  }

  /**
   * Sends the input with a JSON schema as `responseConstraint` and resolves with the parsed answer.
   * The browser makes the model answer with JSON that matches the schema.
   */
  async promptJson<T>(
    input: PromptInput,
    schema: Record<string, unknown>,
    options?: Omit<PromptOptions, 'responseConstraint'>,
  ): Promise<T> {
    const answer = await this.prompt(input, {
      ...options,
      responseConstraint: schema,
    });
    return JSON.parse(answer) as T;
  }

  /**
   * Sends the input and yields the answer in chunks as the model writes it.
   * Leaving the loop early (`break`) cancels the answer.
   */
  async *promptStreaming(
    input: PromptInput,
    options?: PromptOptions,
  ): AsyncGenerator<string, void, undefined> {
    const reader = this.native.promptStreaming(input, options).getReader();
    let done = false;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) {
          done = true;
          return;
        }
        yield chunk.value;
      }
    } finally {
      if (!done) await reader.cancel().catch(() => undefined);
      reader.releaseLock();
      this.syncUsage();
    }
  }

  /** Adds messages to the context without asking for an answer, for example a document to ask about later. */
  async append(
    input: PromptInput,
    options?: LanguageModelAppendOptions,
  ): Promise<void> {
    try {
      await this.native.append(input, options);
    } finally {
      this.syncUsage();
    }
  }

  /** Counts the tokens the input would use, without sending it. */
  measureContextUsage(
    input: PromptInput,
    options?: PromptOptions,
  ): Promise<number> {
    return this.native.measureContextUsage
      ? this.native.measureContextUsage(input, options)
      : this.native.measureInputUsage(input, options);
  }

  /** A new session with the same options and a copy of the conversation so far. */
  async clone(options?: LanguageModelCloneOptions): Promise<PromptSession> {
    return new PromptSession(await this.native.clone(options));
  }

  /** Frees the model's memory. The session can't be used after this. */
  destroy(): void {
    if (this.destroyedState()) return;
    this.destroyedState.set(true);
    this.native.destroy();
  }

  private syncUsage(): void {
    this.usage.set(this.native.contextUsage ?? this.native.inputUsage ?? 0);
  }
}
