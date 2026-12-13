import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ModelStatus } from './model-status';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ModelStatus],
  selector: 'demo-root',
  template: `
    <header>
      <span class="brand">ngx-prompt-api <small>demo</small></span>
      <nav>
        <a routerLink="/chat" routerLinkActive="active">Chat</a>
        <a routerLink="/extract" routerLinkActive="active">Structured output</a>
        <a routerLink="/ask" routerLinkActive="active">Streaming resource</a>
      </nav>
    </header>
    <main>
      <demo-model-status />
      <router-outlet />
    </main>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      gap: 2rem;
      padding: 1rem 2rem;
      border-bottom: 1px solid var(--border);
    }
    .brand {
      font-weight: 700;
    }
    .brand small {
      color: var(--muted);
      font-weight: 400;
    }
    nav {
      display: flex;
      gap: 1rem;
    }
    nav a {
      color: var(--muted);
      text-decoration: none;
    }
    nav a.active {
      color: var(--fg);
      font-weight: 600;
    }
    main {
      max-width: 52rem;
      margin: 0 auto;
      padding: 1.5rem 2rem;
    }
  `,
})
export class App {}
