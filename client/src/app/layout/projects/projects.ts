import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IProjectsAPI } from '../../core/models/projects.models';
import { ProjectsService } from '../../core/services/projects-service';
import { Header } from './header/header';
import { ProjectGrid } from './project-grid/project-grid';

@Component({
  selector: 'app-layout-projects',
  imports: [Header, ProjectGrid, CommonModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements OnInit {
  private _projectsService = inject(ProjectsService);
  private destroyRef = inject(DestroyRef);

  readonly projects = signal<IProjectsAPI[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProjects();
  }

  retry(): void {
    this.loadProjects();
  }

  private loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);
    
    this._projectsService.getInfo().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IProjectsAPI[]) => {
        this.projects.set(data);
        this.loading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load projects. Please try again.';
        this.error.set(errorMsg);
        this.loading.set(false);
      }
    });
  }
}