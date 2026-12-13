import { Injectable } from '@angular/core';
import { injectLanguageModel } from 'ngx-prompt-api';

/** One model session for the whole demo. Pages clone it, so each starts from the system prompt. */
@Injectable({ providedIn: 'root' })
export class DemoModel {
  readonly model = injectLanguageModel({
    initialPrompts: [
      {
        role: 'system',
        content:
          'You are a helpful assistant in an Angular demo app. Answer briefly.',
      },
    ],
    expectedInputs: [{ type: 'text', languages: ['en'] }],
    expectedOutputs: [{ type: 'text', languages: ['en'] }],
  });
}
