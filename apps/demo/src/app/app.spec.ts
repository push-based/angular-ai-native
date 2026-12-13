import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  it('renders the navigation and the model status', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('nav')?.textContent).toContain('Chat');
    // jsdom has no Prompt API.
    expect(el.querySelector('demo-model-status')?.textContent).toContain(
      'No Prompt API',
    );
  });
});
