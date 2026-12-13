/** A stand-in for the browser's `LanguageModel`, for tests. */
export class FakeLanguageModel extends EventTarget {
  static availabilityValue: Availability = 'available';
  static created: FakeLanguageModel[] = [];
  static lastCreateOptions: LanguageModelCreateOptions | undefined;
  /** The chunks every new session streams back. */
  static chunks = ['Hello', ', ', 'world'];

  contextUsage = 0;
  readonly contextWindow = 1000;
  destroyed = false;
  prompts: LanguageModelPrompt[] = [];

  static async availability(): Promise<Availability> {
    return FakeLanguageModel.availabilityValue;
  }

  static async create(
    options: LanguageModelCreateOptions = {},
  ): Promise<FakeLanguageModel> {
    FakeLanguageModel.lastCreateOptions = options;
    const model = new FakeLanguageModel();
    FakeLanguageModel.created.push(model);
    return model;
  }

  async prompt(input: LanguageModelPrompt): Promise<string> {
    this.prompts.push(input);
    this.contextUsage += 10;
    return FakeLanguageModel.chunks.join('');
  }

  promptStreaming(
    input: LanguageModelPrompt,
    options?: LanguageModelPromptOptions,
  ): ReadableStream<string> {
    this.prompts.push(input);
    const chunks = [...FakeLanguageModel.chunks];
    return new ReadableStream<string>({
      pull: async (controller) => {
        await Promise.resolve();
        if (options?.signal?.aborted) {
          controller.error(new DOMException('Aborted', 'AbortError'));
          return;
        }
        const next = chunks.shift();
        if (next === undefined) {
          this.contextUsage += 10;
          controller.close();
        } else {
          controller.enqueue(next);
        }
      },
    });
  }

  async append(input: LanguageModelPrompt): Promise<undefined> {
    this.prompts.push(input);
    this.contextUsage += 5;
    return undefined;
  }

  async measureContextUsage(input: LanguageModelPrompt): Promise<number> {
    return typeof input === 'string' ? input.length : input.length * 10;
  }

  async clone(): Promise<FakeLanguageModel> {
    const copy = new FakeLanguageModel();
    copy.contextUsage = this.contextUsage;
    FakeLanguageModel.created.push(copy);
    return copy;
  }

  destroy(): undefined {
    this.destroyed = true;
    return undefined;
  }
}

export function installFakeLanguageModel(): void {
  FakeLanguageModel.availabilityValue = 'available';
  FakeLanguageModel.created = [];
  FakeLanguageModel.lastCreateOptions = undefined;
  FakeLanguageModel.chunks = ['Hello', ', ', 'world'];
  (globalThis as Record<string, unknown>)['LanguageModel'] = FakeLanguageModel;
}

export function uninstallFakeLanguageModel(): void {
  delete (globalThis as Record<string, unknown>)['LanguageModel'];
}

export function asNative(model: FakeLanguageModel): LanguageModel {
  return model as unknown as LanguageModel;
}
