import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { appRoutes } from './app.routes';
import { PAGES } from './pages';

describe('Docs', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
  });

  it('lists every page in the sidebar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'aside a:not(.brand)',
    );
    expect(links.length).toBe(PAGES.length);
  });

  it('renders a page from its slug', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/prompt-session');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(
      'PromptSession',
    );
  });
});
