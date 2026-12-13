import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PAGES } from './pages';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'docs-root',
  template: `
    <aside>
      <a class="brand" routerLink="/">ngx-prompt-api</a>
      @for (group of groups; track group) {
        <h3>{{ group }}</h3>
        @for (page of pagesIn(group); track page.slug) {
          <a [routerLink]="'/' + page.slug" routerLinkActive="active">{{
            page.title
          }}</a>
        }
      }
    </aside>
    <main><router-outlet /></main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 16rem 1fr;
      min-height: 100vh;
    }
    aside {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      padding: 1.5rem;
      border-right: 1px solid var(--border);
      background: var(--surface);
    }
    .brand {
      font-weight: 700;
      font-size: 1.1rem;
      color: var(--fg);
      text-decoration: none;
    }
    h3 {
      margin: 1.25rem 0 0.25rem;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--muted);
    }
    aside a:not(.brand) {
      color: var(--muted);
      text-decoration: none;
      padding: 0.2rem 0;
    }
    aside a.active {
      color: var(--accent);
      font-weight: 600;
    }
    main {
      max-width: 50rem;
      padding: 1rem 3rem 3rem;
    }
  `,
})
export class App {
  protected readonly groups = ['Guide', 'API'] as const;
  protected pagesIn(group: string) {
    return PAGES.filter((p) => p.group === group);
  }
}
