import { Injector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PromptSession } from './prompt-session';
import { promptResource } from './prompt-resource';
import {
  FakeLanguageModel,
  asNative,
  installFakeLanguageModel,
} from './testing/fake-language-model';

const settle = async () => {
  for (let i = 0; i < 10; i++) {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  }
};

describe('promptResource', () => {
  beforeEach(() => installFakeLanguageModel());

  const setup = (fresh = false) => {
    const native = new FakeLanguageModel();
    const session = signal<PromptSession | undefined>(
      new PromptSession(asNative(native)),
    );
    const input = signal<string | undefined>(undefined);
    const answer = promptResource({
      session,
      input,
      fresh,
      injector: TestBed.inject(Injector),
    });
    return { native, input, answer };
  };

  it('stays idle without input', async () => {
    const { answer } = setup();
    await settle();
    expect(answer.status()).toBe('idle');
    expect(answer.value()).toBe('');
  });

  it('streams the answer into value()', async () => {
    const { input, answer, native } = setup();
    input.set('Hi');
    await settle();

    expect(answer.value()).toBe('Hello, world');
    expect(answer.streaming()).toBe(false);
    expect(native.prompts).toEqual(['Hi']);
  });

  it('keeps the text written so far on stop()', async () => {
    const { input, answer, native } = setup();
    let controller!: ReadableStreamDefaultController<string>;
    vi.spyOn(native, 'promptStreaming').mockImplementation(
      (_input, options) => {
        options?.signal?.addEventListener('abort', () =>
          controller.error(new DOMException('Aborted', 'AbortError')),
        );
        return new ReadableStream<string>({
          start: (c) => void (controller = c),
        });
      },
    );

    input.set('Count');
    await settle();
    expect(answer.status()).toBe('loading');

    controller.enqueue('one ');
    await settle();
    expect(answer.value()).toBe('one ');
    expect(answer.streaming()).toBe(true);

    answer.stop();
    await settle();

    expect(answer.streaming()).toBe(false);
    expect(answer.value()).toBe('one ');
    expect(answer.status()).not.toBe('error');
  });

  it('prompts a copy of the session when fresh is set', async () => {
    const { input, answer, native } = setup(true);
    input.set('Hi');
    await settle();

    expect(answer.value()).toBe('Hello, world');
    expect(native.prompts).toEqual([]);
    expect(FakeLanguageModel.created.at(-1)?.destroyed).toBe(true);
  });
});
