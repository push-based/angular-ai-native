import { PromptSession } from './prompt-session';
import {
  FakeLanguageModel,
  asNative,
  installFakeLanguageModel,
} from './testing/fake-language-model';

describe('PromptSession', () => {
  beforeEach(() => installFakeLanguageModel());

  it('prompts and updates the context usage', async () => {
    const session = new PromptSession(asNative(new FakeLanguageModel()));
    expect(session.contextWindow).toBe(1000);

    expect(await session.prompt('Hi')).toBe('Hello, world');
    expect(session.contextUsage()).toBe(10);
  });

  it('streams the answer chunk by chunk', async () => {
    const session = new PromptSession(asNative(new FakeLanguageModel()));
    const chunks: string[] = [];
    for await (const chunk of session.promptStreaming('Hi')) chunks.push(chunk);

    expect(chunks).toEqual(['Hello', ', ', 'world']);
    expect(session.contextUsage()).toBe(10);
  });

  it('stops the stream when the loop is left early', async () => {
    const session = new PromptSession(asNative(new FakeLanguageModel()));
    const chunks: string[] = [];
    for await (const chunk of session.promptStreaming('Hi')) {
      chunks.push(chunk);
      break;
    }
    expect(chunks).toEqual(['Hello']);
  });

  it('parses JSON answers and passes the schema as responseConstraint', async () => {
    const native = new FakeLanguageModel();
    const spy = vi
      .spyOn(native, 'prompt')
      .mockResolvedValue('{"title":"Heat","year":1995}');
    const session = new PromptSession(asNative(native));
    const schema = { type: 'object' };

    const movie = await session.promptJson<{ title: string; year: number }>(
      'Extract',
      schema,
    );

    expect(movie).toEqual({ title: 'Heat', year: 1995 });
    expect(spy).toHaveBeenCalledWith('Extract', { responseConstraint: schema });
  });

  it('flags a context overflow', () => {
    const native = new FakeLanguageModel();
    const session = new PromptSession(asNative(native));
    native.dispatchEvent(new Event('contextoverflow'));
    expect(session.contextOverflowed()).toBe(true);
  });

  it('clones into a new session and destroys once', async () => {
    const native = new FakeLanguageModel();
    const session = new PromptSession(asNative(native));
    await session.append('A document');

    const copy = await session.clone();
    expect(copy.contextUsage()).toBe(5);

    const destroy = vi.spyOn(native, 'destroy');
    session.destroy();
    session.destroy();
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(session.destroyed()).toBe(true);
  });
});
