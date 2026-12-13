import { Component, inject, signal } from '@angular/core';
import { DemoModel } from '../model';
import { Example, Examples } from '../examples';

interface Movie {
  title: string;
  year: number;
  director: string;
  genres: string[];
}

const MOVIE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    year: { type: 'integer' },
    director: { type: 'string' },
    genres: { type: 'array', items: { type: 'string' } },
  },
  required: ['title', 'year', 'director', 'genres'],
};

@Component({
  selector: 'demo-extract',
  imports: [Examples],
  template: `
    <h1>Structured output</h1>
    <p class="lead">
      <code>session.promptJson(input, schema)</code> passes a JSON schema as
      <code>responseConstraint</code>, so the answer always parses into the type
      you expect.
    </p>

    <demo-examples [items]="examples" (pick)="text.set($event)" />
    <textarea
      rows="5"
      [value]="text()"
      (input)="text.set($any($event.target).value)"
    ></textarea>
    <button (click)="extract()" [disabled]="!model.session() || busy()">
      {{ busy() ? 'Extracting…' : 'Extract the movie' }}
    </button>

    @if (movie(); as m) {
      <dl>
        <dt>Title</dt>
        <dd>{{ m.title }}</dd>
        <dt>Year</dt>
        <dd>{{ m.year }}</dd>
        <dt>Director</dt>
        <dd>{{ m.director }}</dd>
        <dt>Genres</dt>
        <dd>{{ m.genres.join(', ') }}</dd>
      </dl>
    }
    @if (error()) {
      <p class="error">{{ error() }}</p>
    }
  `,
  styles: `
    textarea {
      width: 100%;
    }
    button {
      margin-top: 0.5rem;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 0.4rem 1rem;
      padding: 1rem;
      border-radius: 0.5rem;
      background: var(--surface);
    }
    dt {
      color: var(--muted);
    }
    dd {
      margin: 0;
    }
    .error {
      color: var(--bad);
    }
  `,
})
export class ExtractPage {
  protected readonly model = inject(DemoModel).model;
  protected readonly text = signal(
    'Last night I finally watched Spirited Away, the 2001 animated fantasy film by Hayao Miyazaki. ' +
      'A girl named Chihiro gets trapped in a world of spirits and works in a bathhouse to save her parents.',
  );
  protected readonly examples: Example[] = [
    {
      label: 'Spirited Away',
      text:
        'Last night I finally watched Spirited Away, the 2001 animated fantasy film by Hayao Miyazaki. ' +
        'A girl named Chihiro gets trapped in a world of spirits and works in a bathhouse to save her parents.',
    },
    {
      label: 'Heat',
      text:
        "Michael Mann's Heat came out in 1995. Al Pacino plays a detective chasing Robert De Niro's crew of " +
        'professional thieves through Los Angeles. A crime thriller with one of the best shootouts ever filmed.',
    },
    {
      label: 'Arrival',
      text:
        'Arrival (2016) is a quiet science fiction drama. Denis Villeneuve directs Amy Adams as a linguist ' +
        'who must learn the language of aliens that land on Earth, before the world goes to war.',
    },
  ];
  protected readonly movie = signal<Movie | undefined>(undefined);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async extract(): Promise<void> {
    const base = this.model.session();
    if (!base) return;
    this.busy.set(true);
    this.error.set('');
    // A copy of the session, so the extractions don't add up in the shared context.
    const session = await base.clone();
    try {
      this.movie.set(
        await session.promptJson<Movie>(
          `Extract the movie from this text:\n${this.text()}`,
          MOVIE_SCHEMA,
        ),
      );
    } catch (e) {
      this.error.set(String(e));
    } finally {
      session.destroy();
      this.busy.set(false);
    }
  }
}
