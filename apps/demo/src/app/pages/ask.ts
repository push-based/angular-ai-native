import { Component, inject, signal } from '@angular/core';
import { promptResource } from 'ngx-prompt-api';
import { DemoModel } from '../model';
import { Example, Examples } from '../examples';

@Component({
  selector: 'demo-ask',
  imports: [Examples],
  template: `
    <h1>Streaming resource</h1>
    <p class="lead">
      <code>promptResource()</code> is an Angular resource: a new question
      cancels the old answer, and <code>value()</code> grows as the model
      writes.
    </p>

    <demo-examples [items]="examples" (pick)="draft.set($event)" />
    <form (submit)="ask($event)">
      <input
        placeholder="Ask a question"
        [value]="draft()"
        (input)="draft.set($any($event.target).value)"
      />
      <button type="submit" [disabled]="!model.session()">Ask</button>
      @if (answer.streaming()) {
        <button type="button" (click)="answer.stop()">Stop</button>
      }
    </form>

    <p class="meta">
      status: <code>{{ answer.status() }}</code> · streaming:
      <code>{{ answer.streaming() }}</code>
    </p>
    @if (answer.error(); as error) {
      <p class="error">{{ error.message }}</p>
    } @else {
      <article>{{ answer.value() }}</article>
    }
  `,
  styles: `
    form {
      display: flex;
      gap: 0.5rem;
    }
    input {
      flex: 1;
    }
    .meta {
      color: var(--muted);
      font-size: 0.85rem;
    }
    article {
      white-space: pre-wrap;
      padding: 1rem;
      border-radius: 0.5rem;
      background: var(--surface);
      min-height: 4rem;
    }
    .error {
      color: var(--bad);
    }
  `,
})
export class AskPage {
  protected readonly model = inject(DemoModel).model;
  protected readonly draft = signal(
    "Explain Angular's resource API in three sentences.",
  );
  protected readonly examples: Example[] = [
    {
      label: 'Resource API',
      text: "Explain Angular's resource API in three sentences.",
    },
    {
      label: 'Zoneless',
      text: 'What changes for an Angular app without zone.js?',
    },
    { label: 'Privacy', text: 'List three privacy benefits of on-device AI.' },
    {
      label: 'Long answer',
      text: 'Write a 300-word story about a browser that learned to think.',
    },
  ];
  private readonly question = signal<string | undefined>(undefined);

  protected readonly answer = promptResource({
    session: this.model.session,
    input: this.question,
    fresh: true,
  });

  protected ask(event: Event): void {
    event.preventDefault();
    const text = this.draft().trim();
    if (!text) return;
    if (text === this.question()) this.answer.reload();
    else this.question.set(text);
  }
}
