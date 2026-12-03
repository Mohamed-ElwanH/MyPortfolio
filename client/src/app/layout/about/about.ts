import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HeroSection } from './hero-section/hero-section';
import { ContactForm } from './contact-form/contact-form';
import { IAboutAPI } from '../../core/models/about.model';
import { AboutService } from '../../core/services/about-service';

@Component({
  selector: 'app-about',
  imports: [HeroSection, ContactForm],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  private _aboutService = inject(AboutService);
  private destroyRef = inject(DestroyRef);

  readonly aboutData = signal<IAboutAPI | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadAbout();
  }

  retry(): void {
    this.loadAbout();
  }

  private loadAbout(): void {
    this.loading.set(true);
    this.error.set(null);

    this._aboutService.getInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IAboutAPI) => {
        this.aboutData.set(data);
        this.loading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load profile. Please try again.';
        this.error.set(errorMsg);
        this.loading.set(false);
      },
    });
  }
}
