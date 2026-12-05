import { Component, Input, OnChanges, SimpleChanges, signal } from '@angular/core';
import { IAboutAPI } from '../../../core/models/about.model';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-hero-section',
  imports: [RouterLink],
  templateUrl: './hero-section.html',
  styleUrl: './hero-section.css',
})
export class HeroSection implements OnChanges {
  @Input() aboutData: IAboutAPI | null = null;

  // Set when the photo <img> fails to load; the initials circle shows instead.
  readonly photoFailed = signal(false);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['aboutData']) {
      this.photoFailed.set(false);
    }
  }

  scrollToContact(event: Event): void {
    event.preventDefault();
    if (typeof document === 'undefined') {
      return;
    }
    const contact = document.getElementById('contact');
    if (!contact) {
      return;
    }
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    contact.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    const firstInput = contact.querySelector<HTMLInputElement>('input, textarea, select');
    firstInput?.focus({ preventScroll: true });
  }

  isSafeUrl(url: string | undefined): boolean {
    return !!url && (url.startsWith('http://') || url.startsWith('https://'));
  }

  get initials(): string {
    const name = this.aboutData?.fullName || '';
    const words = name.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    if (words.length === 1) {
      const char = words[0][0];
      return char ? char.toUpperCase() : '?';
    }
    return '?';
  }
}
