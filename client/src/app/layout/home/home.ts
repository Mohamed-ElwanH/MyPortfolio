import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IAboutAPI } from '../../core/models/about.model';
import { AboutService } from '../../core/services/about-service';
import { IProjectsAPI } from '../../core/models/projects.models';
import { ProjectsService } from '../../core/services/projects-service';
import { ProjectGrid } from '../projects/project-grid/project-grid';

@Component({
  selector: 'app-home',
  imports: [RouterLink, ProjectGrid],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  private _aboutService = inject(AboutService);
  private _projectsService = inject(ProjectsService);
  private destroyRef = inject(DestroyRef);

  readonly aboutData = signal<IAboutAPI | null>(null);
  readonly aboutLoading = signal(true);
  readonly aboutError = signal<string | null>(null);

  readonly projects = signal<IProjectsAPI[]>([]);
  readonly projectsLoading = signal(true);
  readonly projectsError = signal<string | null>(null);

  readonly featured = computed(() => this.projects().slice(0, 3));

  ngOnInit(): void {
    this.loadAbout();
    this.loadProjects();
  }

  retryAbout(): void {
    this.loadAbout();
  }

  retryProjects(): void {
    this.loadProjects();
  }

  private loadAbout(): void {
    this.aboutLoading.set(true);
    this.aboutError.set(null);

    this._aboutService.getInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IAboutAPI) => {
        this.aboutData.set(data);
        this.aboutLoading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load profile. Please try again.';
        this.aboutError.set(errorMsg);
        this.aboutLoading.set(false);
      },
    });
  }

  private loadProjects(): void {
    this.projectsLoading.set(true);
    this.projectsError.set(null);

    this._projectsService.getInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IProjectsAPI[]) => {
        this.projects.set(data);
        this.projectsLoading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load projects. Please try again.';
        this.projectsError.set(errorMsg);
        this.projectsLoading.set(false);
      },
    });
  }
}
