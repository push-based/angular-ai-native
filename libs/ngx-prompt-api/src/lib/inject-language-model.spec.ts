import { Injector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectLanguageModel } from './inject-language-model';
import {
  FakeLanguageModel,
  installFakeLanguageModel,
  uninstallFakeLanguageModel,
} from './testing/fake-language-model';

const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('injectLanguageModel', () => {
  beforeEach(() => installFakeLanguageModel());
  afterEach(() => uninstallFakeLanguageModel());

  const create = (options = {}) =>
    runInInjectionContext(TestBed.inject(Injector), () =>
      injectLanguageModel(options),
    );

  it('creates the session when the model is available', async () => {
    const model = create();
    expect(model.status()).toBe('checking');

    await settle();

    expect(model.status()).toBe('ready');
    expect(model.session()?.native).toBe(FakeLanguageModel.created[0]);
  });

  it('waits for create() when the model must be downloaded', async () => {
    FakeLanguageModel.availabilityValue = 'downloadable';
    const model = create();
    await settle();

    expect(model.status()).toBe('downloadable');
    expect(model.session()).toBeUndefined();

    await model.create();
    expect(model.status()).toBe('ready');
  });

  it('reports unsupported browsers', async () => {
    uninstallFakeLanguageModel();
    const model = create();
    await settle();
    expect(model.status()).toBe('unsupported');
  });

  it('destroys the session with the injector', async () => {
    const model = create();
    await settle();
    const native = FakeLanguageModel.created[0];

    TestBed.resetTestingModule();

    expect(native.destroyed).toBe(true);
    expect(model.session()).toBeUndefined();
  });
});
