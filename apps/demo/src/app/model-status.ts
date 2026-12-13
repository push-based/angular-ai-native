import { Component, computed, inject } from '@angular/core';
import { PercentPipe } from '@angular/common';
import { DemoModel } from './model';

@Component({
  selector: 'demo-model-status',
  imports: [PercentPipe],
  template: `
    <section class="status" [attr.data-status]="status()">
      <span class="dot"></span>
      <strong>{{ label() }}</strong>
      @switch (status()) {
        @case ('downloadable') {
          <button (click)="model.create()">Download the model</button>
        }
        @case ('downloading') {
          <progress [value]="model.downloadProgress()"></progress>
          <span>{{ model.downloadProgress() | percent }}</span>
        }
        @case ('unsupported') {
          <span
            >Open this page in Chrome with the Prompt API on. See the docs app,
            "Browser setup".</span
          >
        }
        @case ('error') {
          <span>{{ errorText() }}</span>
        }
      }
    </section>
  `,
  styles: `
    .status {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      background: var(--surface);
    }
    .dot {
      width: 0.6rem;
      height: 0.6rem;
      border-radius: 50%;
      background: var(--muted);
    }
    [data-status='ready'] .dot {
      background: var(--ok);
    }
    [data-status='downloading'] .dot,
    [data-status='creating'] .dot,
    [data-status='checking'] .dot {
      background: var(--warn);
    }
    [data-status='unsupported'] .dot,
    [data-status='unavailable'] .dot,
    [data-status='error'] .dot {
      background: var(--bad);
    }
    progress {
      flex: 1;
      max-width: 16rem;
    }
  `,
})
export class ModelStatus {
  protected readonly model = inject(DemoModel).model;
  protected readonly status = this.model.status;
  protected readonly label = computed(() => LABELS[this.status()]);
  protected readonly errorText = computed(() => String(this.model.error()));
}

const LABELS = {
  checking: 'Checking the model…',
  unsupported: 'No Prompt API in this browser',
  unavailable: 'The model can’t run on this device',
  downloadable: 'The model must be downloaded first',
  downloading: 'Downloading the model',
  available: 'Model available',
  creating: 'Starting the session…',
  ready: 'Model ready',
  error: 'Error',
} as const;
