# angular-ai-native

Angular wrappers for the browser's built-in AI APIs. The first one is **ngx-prompt-api**, for the
[Prompt API](https://developer.chrome.com/docs/ai/prompt-api) (`LanguageModel`): a language model that
runs on the user's device, inside the browser.

| Project          | Path                                       | What it is                                                             |
| ---------------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| `ngx-prompt-api` | [libs/ngx-prompt-api](libs/ngx-prompt-api) | The library, published to npm                                          |
| `demo`           | [apps/demo](apps/demo)                     | Chat, structured output and a streaming resource, built on the library |
| `docs`           | [apps/docs](apps/docs)                     | Guide and API reference                                                |

## Quick look

```ts
@Component({
  template: `
    @if (model.status() === 'downloadable') {
      <button (click)="model.create()">Download the model</button>
    }
    <p>{{ answer.value() }}</p>
  `,
})
export class Ask {
  protected readonly model = injectLanguageModel();
  protected readonly question = signal<string | undefined>(undefined);
  protected readonly answer = promptResource({
    session: this.model.session,
    input: this.question,
  });
}
```

## Commands

```bash
pnpm install
pnpm start      # the demo, http://localhost:4200
pnpm docs       # the docs, http://localhost:4300
pnpm build      # every project
pnpm test
pnpm lint
```

The demo needs a browser with the Prompt API. The docs app's "Browser setup" page says how to turn it on.

## License

MIT
