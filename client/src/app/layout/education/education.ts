import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Header } from './header/header';
import { EducationTimeline } from './education-timeline/education-timeline';
import { IEducationAPI } from '../../core/models/education.model';
import { EducationService } from '../../core/services/education-service';

@Component({
  selector: 'app-education',
  imports: [Header, EducationTimeline],
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class Education implements OnInit {
  private _educationService = inject(EducationService);
  private destroyRef = inject(DestroyRef);

  readonly education = signal<IEducationAPI[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadEducation();
  }

  retry(): void {
    this.loadEducation();
  }

  private loadEducation(): void {
    this.loading.set(true);
    this.error.set(null);

    this._educationService.getInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IEducationAPI[]) => {
        this.education.set(data);
        this.loading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load education. Please try again.';
        this.error.set(errorMsg);
        this.loading.set(false);
      },
    });
  }
}
