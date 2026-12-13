import { TestBed } from '@angular/core/testing';
import { PromptApi, providePromptApi } from './prompt-api';
import { PromptApiUnsupportedError } from './types';
import {
  FakeLanguageModel,
  installFakeLanguageModel,
  uninstallFakeLanguageModel,
} from './testing/fake-language-model';

describe('PromptApi', () => {
  afterEach(() => uninstallFakeLanguageModel());

  it('reports unsupported browsers', async () => {
    uninstallFakeLanguageModel();
    const api = TestBed.inject(PromptApi);

    expect(api.isSupported()).toBe(false);
    expect(await api.availability()).toBe('unsupported');
    await expect(api.create()).rejects.toBeInstanceOf(
      PromptApiUnsupportedError,
    );
  });

  it('merges the app defaults into create options', async () => {
    installFakeLanguageModel();
    TestBed.configureTestingModule({
      providers: [
        providePromptApi({
          initialPrompts: [{ role: 'system', content: 'Be brief' }],
        }),
      ],
    });
    const api = TestBed.inject(PromptApi);

    const session = await api.create({ samplingMode: 'creative' });

    expect(session.native).toBe(FakeLanguageModel.created[0]);
    expect(FakeLanguageModel.lastCreateOptions).toMatchObject({
      initialPrompts: [{ role: 'system', content: 'Be brief' }],
      samplingMode: 'creative',
    });
  });

  it('reports the download progress', async () => {
    installFakeLanguageModel();
    const api = TestBed.inject(PromptApi);
    const progress: number[] = [];

    await api.create({ onDownloadProgress: (p) => progress.push(p) });
    const monitor = new EventTarget();
    FakeLanguageModel.lastCreateOptions?.monitor?.(monitor as CreateMonitor);
    monitor.dispatchEvent(
      Object.assign(new Event('downloadprogress'), { loaded: 0.5 }),
    );

    expect(progress).toEqual([0.5]);
  });
});
