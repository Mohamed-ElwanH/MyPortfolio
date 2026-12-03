import { Component, Input, signal } from '@angular/core';
import { IProjectsAPI } from '../../../core/models/projects.models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-project-grid',
  imports: [CommonModule],
  templateUrl: './project-grid.html',
  styleUrl: './project-grid.css',
})
export class ProjectGrid {
  @Input() projects: IProjectsAPI[] = [];
  
  readonly failedImages = signal<Set<string>>(new Set());

  getTags(project: IProjectsAPI): string[] {
    if (!project.tags) return [];
    return project.tags.split(',').map(t => t.trim()).filter(t => t);
  }

  isValidUrl(url: string | undefined): boolean {
    if (!url) return false;
    return url.startsWith('http://') || url.startsWith('https://');
  }

  isImageFailed(id: string | undefined): boolean {
    const failed = this.failedImages();
    return id !== undefined ? failed.has(id) : false;
  }

  markImageFailed(projectId: string | undefined): void {
    if (projectId) {
      this.failedImages.update(s => new Set(s).add(projectId));
    }
  }
}