# ngx-prompt-api

Angular wrapper for the browser's built-in [Prompt API](https://developer.chrome.com/docs/ai/prompt-api)
(`LanguageModel`). The model runs on the user's device, so prompts never leave the browser.

```bash
npm install ngx-prompt-api
```

- `PromptApi`: feature detection, `availability()`, and `create()` with download progress.
- `PromptSession`: `prompt()`, `promptStreaming()` as an async iterable, `promptJson<T>()` with a JSON schema,
  `append()`, `clone()`, and context usage as signals.
- `injectLanguageModel()`: status, download progress and session as signals, destroyed with the component.
- `promptResource()`: an Angular streaming resource; a new input cancels the answer before it, `stop()` keeps the text so far.
- `providePromptApi(defaults)`: default session options for the app.

```ts
export class Ask {
  protected readonly model = injectLanguageModel();
  protected readonly question = signal<string | undefined>(undefined);
  protected readonly answer = promptResource({
    session: this.model.session,
    input: this.question,
  });
}
```

The package brings the `LanguageModel` types (`@types/dom-chromium-ai`) with it.

## License

MIT
