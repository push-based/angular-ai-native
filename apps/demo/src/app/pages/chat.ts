import {
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { PromptSession } from 'ngx-prompt-api';
import { DemoModel } from '../model';
import { Example, Examples } from '../examples';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

@Component({
  selector: 'demo-chat',
  imports: [DecimalPipe, Examples],
  template: `
    <h1>Chat</h1>
    <p class="lead">
      A session keeps the conversation. Answers stream in with
      <code>session.promptStreaming()</code>.
    </p>

    <ol class="messages" #list>
      @for (message of messages(); track $index) {
        <li [class]="message.role">{{ message.text }}</li>
      } @empty {
        <li class="hint">
          Ask something, for example “What is a signal in Angular?”
        </li>
      }
    </ol>

    <demo-examples [items]="examples" (pick)="draft.set($event)" />
    <form (submit)="send($event)">
      <textarea
        rows="2"
        placeholder="Your message"
        [value]="draft()"
        (input)="draft.set($any($event.target).value)"
        (keydown.enter)="send($event)"
        [disabled]="!chat()"
      ></textarea>
      @if (abort()) {
        <button type="button" (click)="abort()?.abort()">Stop</button>
      } @else {
        <button type="submit" [disabled]="!chat() || !draft().trim()">
          Send
        </button>
      }
      <button
        type="button"
        class="secondary"
        (click)="reset()"
        [disabled]="!chat()"
      >
        New chat
      </button>
    </form>

    @if (chat(); as session) {
      <p class="usage">
        Context: {{ session.contextUsage() | number }} of
        {{ session.contextWindow | number }} tokens
        @if (session.contextOverflowed()) {
          · old messages were dropped
        }
      </p>
    }
  `,
  styles: `
    .messages {
      list-style: none;
      padding: 0;
      display: grid;
      gap: 0.5rem;
      max-height: 55vh;
      overflow: auto;
    }
    .messages li {
      padding: 0.6rem 0.9rem;
      border-radius: 0.5rem;
      white-space: pre-wrap;
      max-width: 80%;
    }
    .user {
      background: var(--accent);
      color: var(--on-accent);
      justify-self: end;
    }
    .assistant {
      background: var(--surface);
    }
    .hint {
      color: var(--muted);
    }
    form {
      display: flex;
      gap: 0.5rem;
      align-items: start;
    }
    textarea {
      flex: 1;
    }
    .usage {
      color: var(--muted);
      font-size: 0.85rem;
    }
  `,
})
export class ChatPage {
  private readonly model = inject(DemoModel).model;
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  protected readonly chat = signal<PromptSession | undefined>(undefined);
  protected readonly messages = signal<Message[]>([]);
  protected readonly draft = signal('');
  protected readonly examples: Example[] = [
    { label: 'Signals', text: 'What is a signal in Angular?' },
    {
      label: 'On-device AI',
      text: 'Why run a language model in the browser instead of on a server?',
    },
    {
      label: 'Follow-up',
      text: 'Explain your last answer to a five-year-old.',
    },
    { label: 'Haiku', text: 'Write a haiku about change detection.' },
  ];
  protected readonly abort = signal<AbortController | undefined>(undefined);

  constructor() {
    // Start a chat from the shared session once it is ready.
    effect(() => {
      const base = this.model.session();
      if (base && !untracked(this.chat))
        base.clone().then((s) => this.chat.set(s));
    });
    effect(() => {
      this.messages();
      queueMicrotask(() => this.list().nativeElement.scrollTo({ top: 1e9 }));
    });
  }

  protected async send(event: Event): Promise<void> {
    event.preventDefault();
    const session = this.chat();
    const text = this.draft().trim();
    if (!session || !text || this.abort()) return;

    this.draft.set('');
    this.messages.update((m) => [
      ...m,
      { role: 'user', text },
      { role: 'assistant', text: '' },
    ]);
    const abort = new AbortController();
    this.abort.set(abort);
    try {
      for await (const chunk of session.promptStreaming(text, {
        signal: abort.signal,
      })) {
        this.messages.update((m) => [
          ...m.slice(0, -1),
          { role: 'assistant', text: m[m.length - 1].text + chunk },
        ]);
      }
    } catch (e) {
      if (!abort.signal.aborted) this.appendToLast(`\n[Error: ${String(e)}]`);
    } finally {
      this.abort.set(undefined);
    }
  }

  protected async reset(): Promise<void> {
    this.abort()?.abort();
    this.chat()?.destroy();
    this.chat.set(await this.model.session()?.clone());
    this.messages.set([]);
  }

  private appendToLast(text: string): void {
    this.messages.update((m) => [
      ...m.slice(0, -1),
      { role: 'assistant', text: m[m.length - 1].text + text },
    ]);
  }
}
