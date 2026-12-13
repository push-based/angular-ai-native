import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'chat' },
  {
    path: 'chat',
    title: 'Chat',
    loadComponent: () => import('./pages/chat').then((m) => m.ChatPage),
  },
  {
    path: 'extract',
    title: 'Structured output',
    loadComponent: () => import('./pages/extract').then((m) => m.ExtractPage),
  },
  {
    path: 'ask',
    title: 'Streaming resource',
    loadComponent: () => import('./pages/ask').then((m) => m.AskPage),
  },
  { path: '**', redirectTo: 'chat' },
];
