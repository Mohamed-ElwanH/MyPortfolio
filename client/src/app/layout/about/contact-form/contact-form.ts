import { Component, DestroyRef, inject, Input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IAboutAPI } from '../../../core/models/about.model';
import { MessagesService } from '../../../core/services/messages-service';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrl: './contact-form.css',
})
export class ContactForm {
  @Input() aboutData: IAboutAPI | null = null;

  private _messagesService = inject(MessagesService);
  private destroyRef = inject(DestroyRef);
  private fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.pattern(EMAIL_PATTERN)]],
    message: ['', [Validators.required, Validators.maxLength(2000)]],
  });

  readonly submitting = signal(false);
  readonly status = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  isHttpUrl(url: string | null | undefined): boolean {
    return !!url && (url.startsWith('http://') || url.startsWith('https://'));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.status.set(null);

    const { name, email, message } = this.form.getRawValue();
    this._messagesService
      .create({ name: name.trim(), email: email.trim(), message: message.trim() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.form.reset();
          this.status.set({ type: 'success', text: 'Thanks, your message was sent.' });
          this.submitting.set(false);
        },
        error: (e) => {
          const errorMsg = e?.error?.error || 'Could not send your message. Please try again.';
          this.status.set({ type: 'error', text: errorMsg });
          this.submitting.set(false);
        },
      });
  }
}
