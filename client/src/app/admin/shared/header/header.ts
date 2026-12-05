import { Component, DestroyRef, HostListener, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth-service';
import { AboutService } from '../../../core/services/about-service';
import { IAboutAPI } from '../../../core/models/about.model';
import { ThemeService } from '../../../core/services/theme-service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  private _authService = inject(AuthService);
  private _router = inject(Router);
  private _aboutService = inject(AboutService);
  private destroyRef = inject(DestroyRef);

  readonly themeService = inject(ThemeService);
  readonly aboutData = signal<IAboutAPI | null>(null);
  readonly menuOpen = signal(false);

  readonly brandName = computed(() => this.aboutData()?.fullName?.trim() || 'Portfolio');
  readonly brandMark = computed(() => {
    const name = this.aboutData()?.fullName?.trim();
    if (!name) {
      return 'P';
    }
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('');
    return initials || 'P';
  });

  ngOnInit(): void {
    this._aboutService
      .getInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => this.aboutData.set(data ?? null),
        error: () => {
          // Keep the fallback brand; the header has nothing else to show.
        },
      });
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }

  logout(): void {
    this._authService.logout();
    this._router.navigate(['/admin/login'], { replaceUrl: true });
  }
}
