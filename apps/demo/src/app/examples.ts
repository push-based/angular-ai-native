import { Component, input, output } from '@angular/core';

export interface Example {
  label: string;
  text: string;
}

/** A row of buttons that fill a text box, so nobody has to type during a demo. */
@Component({
  selector: 'demo-examples',
  template: `
    <div class="examples">
      <span>Try:</span>
      @for (example of items(); track example.label) {
        <button
          type="button"
          class="secondary"
          [title]="example.text"
          (click)="pick.emit(example.text)"
        >
          {{ example.label }}
        </button>
      }
    </div>
  `,
  styles: `
    .examples {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      margin: 0.75rem 0;
    }
    span {
      color: var(--muted);
      font-size: 0.85rem;
    }
    button {
      padding: 0.3rem 0.75rem;
      font-size: 0.85rem;
      border: 1px solid var(--border);
    }
  `,
})
export class Examples {
  readonly items = input.required<Example[]>();
  readonly pick = output<string>();
}
