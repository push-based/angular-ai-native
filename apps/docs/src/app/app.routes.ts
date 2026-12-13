import { Route } from '@angular/router';
import { DocPageView } from './doc-page';
import { PAGES } from './pages';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: PAGES[0].slug },
  ...PAGES.map((p) => ({
    path: p.slug,
    title: `${p.title} · ngx-prompt-api`,
    component: DocPageView,
    data: { slug: p.slug },
  })),
  { path: '**', component: DocPageView },
];
