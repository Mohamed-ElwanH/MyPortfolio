import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IProjectsAPI, ProjectsCreate } from '../../core/models/projects.models';
import { ProjectsService } from '../../core/services/projects-service';
import { UrlValidator } from '../../core/validators/url.validator';

@Component({
  selector: 'app-projects',
  imports: [ReactiveFormsModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements OnInit {
  private _projectsService = inject(ProjectsService);
  private destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly saveStatus = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  readonly form = new FormGroup({
    projects: new FormArray<FormGroup>([]),
  });

  // Last known server state; discard() rebuilds from this.
  private loaded: IProjectsAPI[] = [];

  ngOnInit(): void {
    this.loadProjects();
  }

  retry(): void {
    this.loadProjects();
  }

  get projects(): FormArray {
    return this.form.get('projects') as FormArray;
  }

  addEntry(): void {
    this.projects.push(this.createProjectFormGroup());
    this.saveStatus.set(null);
  }

  removeEntry(index: number): void {
    this.projects.removeAt(index);
    this.saveStatus.set(null);
  }

  discard(): void {
    this.fillProjects(this.loaded);
    this.saveStatus.set(null);
  }

  onSubmit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.saveStatus.set(null);

    const raw = this.projects.getRawValue() as IProjectsAPI[];
    const payload: ProjectsCreate[] = raw.map((project) => ({
      title: project.title.trim(),
      meta: project.meta.trim(),
      tags: project.tags.trim(),
      img: project.img.trim(),
      liveLink: project.liveLink.trim(),
      repoLink: project.repoLink.trim(),
      desc: project.desc.trim(),
    }));

    this._projectsService
      .replaceAll(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.fillProjects(data);
          this.saveStatus.set({ type: 'success', text: 'Changes saved.' });
          this.saving.set(false);
        },
        error: (e) => {
          this.saveStatus.set({
            type: 'error',
            text: e?.error?.error || 'Failed to save changes. Please try again.',
          });
          this.saving.set(false);
        },
      });
  }

  private loadProjects(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this._projectsService
      .getInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.fillProjects(data);
          this.loading.set(false);
        },
        error: (e) => {
          const errorMsg = e?.error?.error || 'Failed to load projects. Please try again.';
          this.loadError.set(errorMsg);
          this.loading.set(false);
        },
      });
  }

  private fillProjects(entries: IProjectsAPI[]): void {
    this.projects.clear();
    if (entries.length === 0) {
      this.projects.push(this.createProjectFormGroup());
      return;
    }
    entries.forEach((entry) => this.projects.push(this.createProjectFormGroup(entry)));
  }

  private createProjectFormGroup(data?: IProjectsAPI): FormGroup {
    return new FormGroup({
      title: new FormControl(data?.title || '', [Validators.required]),
      meta: new FormControl(data?.meta || '', [Validators.required]),
      tags: new FormControl(data?.tags || '', [Validators.required]),
      img: new FormControl(data?.img || '', [Validators.required, UrlValidator.ValidUrl()]),
      liveLink: new FormControl(data?.liveLink || '', [
        Validators.required,
        UrlValidator.ValidUrl(),
      ]),
      repoLink: new FormControl(data?.repoLink || '', [
        Validators.required,
        UrlValidator.ValidUrl(),
      ]),
      desc: new FormControl(data?.desc || '', [Validators.required]),
    });
  }
}
