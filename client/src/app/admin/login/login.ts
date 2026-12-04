import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    if (this._authService.isLoggedIn()) {
      this._router.navigateByUrl('/admin', { replaceUrl: true });
    }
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
    this.error.set(null);

    const { username, password } = this.form.getRawValue();
    this._authService
      .login(username, password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this._router.navigateByUrl(this.safeReturnUrl(), { replaceUrl: true });
        },
        error: (e) => {
          const errorMsg = e?.error?.error || 'Login failed. Please try again.';
          this.error.set(errorMsg);
          this.submitting.set(false);
        },
      });
  }

  private safeReturnUrl(): string {
    const returnUrl = this._route.snapshot.queryParamMap.get('returnUrl');
    if (
      typeof returnUrl === 'string' &&
      returnUrl.startsWith('/') &&
      !returnUrl.startsWith('//') &&
      !returnUrl.includes('\\') &&
      !returnUrl.startsWith('/admin/login')
    ) {
      return returnUrl;
    }
    return '/admin';
  }
}
