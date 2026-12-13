export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; where: string; code: string }
  | { kind: 'table'; head: string[]; rows: string[][] };

export interface DocPage {
  slug: string;
  title: string;
  group: 'Guide' | 'API';
  intro: string;
  blocks: Block[];
}

export const PAGES: DocPage[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    group: 'Guide',
    intro:
      'ngx-prompt-api wraps the browser’s built-in Prompt API (LanguageModel) for Angular: signals for the model state, a streaming resource, and typed JSON answers. The model runs on the device, so prompts never leave the browser.',
    blocks: [
      { kind: 'h2', text: 'Install' },
      { kind: 'code', where: 'terminal', code: 'npm install ngx-prompt-api' },
      {
        kind: 'p',
        text: 'The package brings the LanguageModel types (@types/dom-chromium-ai) with it, so the global LanguageModel is typed in your app too.',
      },
      { kind: 'h2', text: 'Set defaults (optional)' },
      {
        kind: 'code',
        where: 'app.config.ts',
        code: `import { providePromptApi } from 'ngx-prompt-api';

export const appConfig: ApplicationConfig = {
  providers: [
    providePromptApi({
      initialPrompts: [{ role: 'system', content: 'Answer briefly.' }],
    }),
  ],
};`,
      },
      { kind: 'h2', text: 'Use the model in a component' },
      {
        kind: 'code',
        where: 'summary.ts',
        code: `@Component({
  selector: 'app-summary',
  template: \`
    @switch (model.status()) {
      @case ('downloadable') {
        <button (click)="model.create()">Download the model</button>
      }
      @case ('ready') {
        <button (click)="text.set(article)">Summarize</button>
        <p>{{ summary.value() }}</p>
      }
    }
  \`,
})
export class Summary {
  protected readonly model = injectLanguageModel();
  protected readonly text = signal<string | undefined>(undefined);
  protected readonly summary = promptResource({
    session: this.model.session,
    input: () => this.text() && 'Summarize: ' + this.text(),
    fresh: true,
  });
  protected readonly article = '…';
}`,
      },
      {
        kind: 'p',
        text: 'injectLanguageModel() checks availability, creates the session when the model is on the device, and destroys it with the component. promptResource() streams the answer into a signal.',
      },
    ],
  },
  {
    slug: 'browser-setup',
    title: 'Browser setup',
    group: 'Guide',
    intro:
      'The Prompt API runs Gemini Nano inside Chrome on desktop. Support and requirements change from release to release: Chrome’s Prompt API guide (developer.chrome.com/docs/ai/prompt-api) has the current state.',
    blocks: [
      { kind: 'h2', text: 'Turn it on' },
      {
        kind: 'list',
        items: [
          'Use a recent Chrome on Windows, macOS, Linux or ChromeOS, on a device that meets the hardware requirements in Chrome’s guide.',
          'If LanguageModel is not defined, open chrome://flags/#prompt-api-for-gemini-nano, set it to Enabled, and restart Chrome.',
          'Open chrome://on-device-internals to see whether the model is downloaded.',
        ],
      },
      { kind: 'h2', text: 'What availability() returns' },
      {
        kind: 'table',
        head: ['Value', 'Meaning', 'What to do'],
        rows: [
          [
            'unsupported',
            'No LanguageModel global (added by this library)',
            'Show a fallback.',
          ],
          [
            'unavailable',
            'The device or options are not supported',
            'Show a fallback.',
          ],
          [
            'downloadable',
            'The model must be downloaded',
            'Call create() from a click: the download needs a user gesture.',
          ],
          ['downloading', 'A download is running', 'Show the progress.'],
          ['available', 'The model is ready', 'Create a session.'],
        ],
      },
    ],
  },
  {
    slug: 'prompt-api',
    title: 'PromptApi',
    group: 'API',
    intro:
      'An injectable service, provided in root: feature detection, availability and session creation.',
    blocks: [
      {
        kind: 'code',
        where: 'any service or component',
        code: `const api = inject(PromptApi);

if (await api.availability() === 'available') {
  const session = await api.create({
    onDownloadProgress: (p) => console.log(Math.round(p * 100) + '%'),
  });
}`,
      },
      {
        kind: 'table',
        head: ['Member', 'Description'],
        rows: [
          [
            'isSupported(): boolean',
            'True when the browser has LanguageModel. Safe on the server.',
          ],
          [
            'availability(options?)',
            "Resolves with 'unsupported', 'unavailable', 'downloadable', 'downloading' or 'available'.",
          ],
          [
            'create(options?)',
            'Resolves with a PromptSession. Takes the native create options plus onDownloadProgress(0…1).',
          ],
        ],
      },
      { kind: 'h2', text: 'Providers and helpers' },
      {
        kind: 'table',
        head: ['Export', 'Description'],
        rows: [
          [
            'providePromptApi(defaults)',
            'Default create options for every session, for example initialPrompts or expectedInputs.',
          ],
          [
            'PROMPT_API_DEFAULTS',
            'The injection token behind providePromptApi().',
          ],
          [
            'isPromptApiSupported()',
            'The same check as isSupported(), without injection.',
          ],
          [
            'PromptApiUnsupportedError',
            'Thrown by create() when there is no Prompt API.',
          ],
        ],
      },
    ],
  },
  {
    slug: 'prompt-session',
    title: 'PromptSession',
    group: 'API',
    intro:
      'Wraps a native LanguageModel. The session keeps the conversation; context usage is a signal.',
    blocks: [
      {
        kind: 'code',
        where: 'chat.ts',
        code: `for await (const chunk of session.promptStreaming(text, { signal })) {
  answer.update((a) => a + chunk);
}

const movie = await session.promptJson<Movie>(text, movieSchema);`,
      },
      {
        kind: 'table',
        head: ['Member', 'Description'],
        rows: [
          ['prompt(input, options?)', 'Resolves with the whole answer.'],
          [
            'promptStreaming(input, options?)',
            'An async iterable of answer chunks. Leaving the loop early cancels the answer.',
          ],
          [
            'promptJson<T>(input, schema, options?)',
            'Passes the schema as responseConstraint and parses the answer.',
          ],
          [
            'append(input)',
            'Adds messages to the context without asking for an answer.',
          ],
          [
            'measureContextUsage(input)',
            'Counts the tokens an input would use.',
          ],
          ['clone()', 'A new session with a copy of the conversation.'],
          ['destroy()', 'Frees the model’s memory.'],
          ['contextUsage: Signal<number>', 'Tokens the conversation uses now.'],
          [
            'contextWindow: number',
            'The most tokens the conversation can hold.',
          ],
          [
            'contextOverflowed: Signal<boolean>',
            'True after the browser dropped old messages.',
          ],
          ['native: LanguageModel', 'The native session, for anything else.'],
        ],
      },
    ],
  },
  {
    slug: 'inject-language-model',
    title: 'injectLanguageModel()',
    group: 'API',
    intro:
      'Model state as signals for a component or service. Call it in an injection context, or pass an injector.',
    blocks: [
      {
        kind: 'code',
        where: 'component',
        code: `readonly model = injectLanguageModel({
  initialPrompts: [{ role: 'system', content: 'Answer briefly.' }],
  autoCreate: true, // the default
});`,
      },
      {
        kind: 'table',
        head: ['Member', 'Description'],
        rows: [
          [
            'status',
            "'checking', 'unsupported', 'unavailable', 'downloadable', 'downloading', 'available', 'creating', 'ready' or 'error'.",
          ],
          ['downloadProgress', 'Model download progress, from 0 to 1.'],
          ['session', 'The PromptSession, once status is ready.'],
          ['error', "The error, when status is 'error'."],
          [
            'create()',
            'Creates the session, and downloads the model first if needed. Call it from a click when the model is downloadable.',
          ],
          [
            'destroy()',
            'Destroys the session. Runs on its own with the injector.',
          ],
        ],
      },
    ],
  },
  {
    slug: 'prompt-resource',
    title: 'promptResource()',
    group: 'API',
    intro:
      'An Angular streaming resource for one prompt at a time. A new input cancels the answer before it; value() grows as the model writes.',
    blocks: [
      {
        kind: 'code',
        where: 'component',
        code: `readonly question = signal<string | undefined>(undefined);
readonly answer = promptResource({
  session: this.model.session,
  input: this.question,
  fresh: true,
});`,
      },
      {
        kind: 'table',
        head: ['Option', 'Description'],
        rows: [
          [
            'session',
            'A signal or function of the session. Idle while it is undefined.',
          ],
          [
            'input',
            'A signal or function of the prompt. Idle while it is undefined or empty.',
          ],
          [
            'promptOptions',
            'Options for each prompt, for example responseConstraint.',
          ],
          [
            'fresh',
            'Prompt a copy of the session, so answers don’t add up in its context. Default: false.',
          ],
          ['injector', 'For use outside an injection context.'],
        ],
      },
      {
        kind: 'p',
        text: "The result is a ResourceRef<string> with two more members: streaming (a signal, true while the model writes) and stop(), which cancels the answer and keeps the text so far. status() is 'loading' until the first chunk arrives.",
      },
    ],
  },
];
