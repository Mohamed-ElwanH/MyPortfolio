import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AboutUpdate, IAboutAPI } from '../../core/models/about.model';
import { AboutService } from '../../core/services/about-service';
import { UrlValidator } from '../../core/validators/url.validator';

@Component({
  selector: 'app-about',
  imports: [ReactiveFormsModule],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  private _aboutService = inject(AboutService);
  private destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly saveStatus = signal<{ type: 'success' | 'error'; text: string } | null>(null);
  readonly photoPreviewError = signal(false);
  // True while no About record exists on the server (GET /about returned 404);
  // the form then acts as a create form.
  readonly isNew = signal(false);

  readonly form = new FormGroup({
    fullName: new FormControl('', [Validators.required, Validators.minLength(6)]),
    title: new FormControl('', [Validators.required]),
    photoURL: new FormControl('', [UrlValidator.ValidUrl()]),
    location: new FormControl('', [Validators.required]),
    availability: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    shortBio: new FormControl('', [Validators.required]),
    longBio: new FormControl('', [Validators.required]),
    githubURL: new FormControl('', [Validators.required, UrlValidator.ValidUrl()]),
    linkedInURL: new FormControl('', [Validators.required, UrlValidator.ValidUrl()]),
  });

  // Last known server state; discard() restores from this.
  private loaded: IAboutAPI | null = null;

  ngOnInit(): void {
    this.loadAbout();
    this.form
      .get('photoURL')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.photoPreviewError.set(false);
      });
  }

  retry(): void {
    this.loadAbout();
  }

  discard(): void {
    if (this.isNew() || !this.loaded) {
      this.form.reset();
    } else {
      this.form.patchValue(this.loaded);
    }
    this.saveStatus.set(null);
    this.photoPreviewError.set(false);
  }

  onPhotoError(): void {
    this.photoPreviewError.set(true);
  }

  get photoURL(): string {
    return this.form.get('photoURL')?.value ?? '';
  }

  get photoURLValid(): boolean {
    const control = this.form.get('photoURL');
    return !!(control && control.valid && control.value && !this.photoPreviewError());
  }

  onSubmit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saveStatus.set(null);

    const raw = this.form.getRawValue() as Omit<IAboutAPI, '_id'>;
    const payload: AboutUpdate = {
      fullName: raw.fullName.trim(),
      title: raw.title.trim(),
      photoURL: raw.photoURL?.trim(),
      location: raw.location.trim(),
      availability: raw.availability.trim(),
      email: raw.email.trim(),
      shortBio: raw.shortBio.trim(),
      longBio: raw.longBio.trim(),
      githubURL: raw.githubURL.trim(),
      linkedInURL: raw.linkedInURL.trim(),
    };

    this._aboutService
      .update(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.isNew.set(false);
          this.form.patchValue(data);
          this.saveStatus.set({ type: 'success', text: 'Changes saved.' });
          this.saving.set(false);
        },
        error: (e) => {
          this.saveStatus.set({
            type: 'error',
            text: e?.error?.error || 'Failed to save changes. Please try again.',
          });
          this.saving.set(false);
        },
      });
  }

  private loadAbout(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this._aboutService
      .getInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data ?? null;
          this.isNew.set(false);
          if (this.loaded) {
            this.form.patchValue(this.loaded);
          }
          this.loading.set(false);
        },
        error: (e) => {
          // 404 means the singleton About record does not exist yet; show an
          // empty form instead of an error.
          if (e?.status === 404) {
            this.loaded = null;
            this.isNew.set(true);
            this.form.reset();
            this.loading.set(false);
            return;
          }
          const errorMsg = e?.error?.error || 'Failed to load profile. Please try again.';
          this.loadError.set(errorMsg);
          this.loading.set(false);
        },
      });
  }
}
