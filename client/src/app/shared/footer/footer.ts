import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AboutService } from '../../core/services/about-service';
import { IAboutAPI } from '../../core/models/about.model';

// Creator links. Replace with your own when you fork.
export const CREATOR = {
  name: 'Mohamed Hamza',
  github: 'https://github.com/Mohamed-ElwanH',
  linkedin: 'https://www.linkedin.com/in/mohamed-hamza-30a936368/',
  email: 'mohamedelwan260@gmail.com',
};

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer implements OnInit {
  private _aboutService = inject(AboutService);
  private destroyRef = inject(DestroyRef);

  readonly creator = CREATOR;
  readonly aboutData = signal<IAboutAPI | null>(null);
  readonly year = new Date().getFullYear();

  ngOnInit(): void {
    this._aboutService
      .getInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.aboutData.set(data ?? null);
        },
        error: () => {
          // Footer degrades to the fallback copyright line; nothing visible to show.
        },
      });
  }

  isSafeUrl(url: string | undefined): boolean {
    return !!url && (url.startsWith('http://') || url.startsWith('https://'));
  }
}
