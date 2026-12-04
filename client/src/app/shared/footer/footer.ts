import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AboutService } from '../../core/services/about-service';
import { IAboutAPI } from '../../core/models/about.model';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer implements OnInit {
  private _aboutService = inject(AboutService);
  private destroyRef = inject(DestroyRef);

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
