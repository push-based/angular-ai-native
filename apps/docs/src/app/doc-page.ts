import { Component, computed, input } from '@angular/core';
import { PAGES } from './pages';

@Component({
  selector: 'docs-page',
  template: `
    @if (page(); as p) {
      <h1>{{ p.title }}</h1>
      <p class="lead">{{ p.intro }}</p>
      @for (block of p.blocks; track $index) {
        @switch (block.kind) {
          @case ('h2') {
            <h2>{{ block.text }}</h2>
          }
          @case ('p') {
            <p>{{ block.text }}</p>
          }
          @case ('list') {
            <ul>
              @for (item of block.items; track $index) {
                <li>{{ item }}</li>
              }
            </ul>
          }
          @case ('code') {
            <figure>
              <figcaption>{{ block.where }}</figcaption>
              <pre><code>{{ block.code }}</code></pre>
            </figure>
          }
          @case ('table') {
            <table>
              <thead>
                <tr>
                  @for (h of block.head; track $index) {
                    <th>{{ h }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of block.rows; track $index) {
                  <tr>
                    @for (cell of row; track $index) {
                      <td>{{ cell }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          }
        }
      }
    } @else {
      <h1>Page not found</h1>
    }
  `,
  styles: `
    figure {
      margin: 1rem 0;
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      overflow: hidden;
    }
    figcaption {
      padding: 0.3rem 0.8rem;
      font-size: 0.8rem;
      color: var(--muted);
      background: var(--surface);
    }
    pre {
      margin: 0;
      padding: 0.8rem;
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 1rem 0;
    }
    th,
    td {
      text-align: left;
      padding: 0.5rem;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    td:first-child {
      font-family: ui-monospace, monospace;
      font-size: 0.85rem;
      overflow-wrap: anywhere;
      width: 40%;
    }
  `,
})
export class DocPageView {
  readonly slug = input('');
  protected readonly page = computed(() =>
    PAGES.find((p) => p.slug === this.slug()),
  );
}
