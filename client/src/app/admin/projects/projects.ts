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

  // Saved _id per entry, parallel to the form array; null while unsaved.
  private entryIds: (string | null)[] = [];

  // Native drag-and-drop reorder state.
  readonly dragIndex = signal<number | null>(null);
  readonly dropTarget = signal<number | null>(null);
  // Set while the handle is held down; only an armed card is draggable, so
  // text selection inside the inputs and textarea keeps working.
  readonly armedIndex = signal<number | null>(null);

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
    this.entryIds.push(null);
    this.saveStatus.set(null);
  }

  removeEntry(index: number): void {
    this.projects.removeAt(index);
    this.entryIds.splice(index, 1);
    this.saveStatus.set(null);
  }

  // --- Drag-and-drop reordering ---

  canDrag(index: number): boolean {
    return !!this.entryIds[index];
  }

  onDragStart(event: DragEvent, index: number): void {
    if (!this.canDrag(index)) {
      event.preventDefault();
      return;
    }
    this.dragIndex.set(index);
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  onDragOver(event: DragEvent, index: number): void {
    if (this.dragIndex() === null || this.dragIndex() === index) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.dropTarget.set(index);
  }

  onDragLeave(index: number): void {
    if (this.dropTarget() === index) {
      this.dropTarget.set(null);
    }
  }

  onDrop(event: DragEvent, index: number): void {
    event.preventDefault();
    const from = this.dragIndex();
    this.dragIndex.set(null);
    this.dropTarget.set(null);
    if (from === null || from === index) {
      return;
    }
    this.moveProject(from, index);
  }

  onDragEnd(): void {
    this.dragIndex.set(null);
    this.dropTarget.set(null);
    this.armedIndex.set(null);
  }

  // Mouse was released anywhere on the card without a drag starting.
  onCardMouseUp(): void {
    this.armedIndex.set(null);
  }

  // Moves an entry and persists the new order. Restores the previous order
  // if the server call fails.
  private moveProject(from: number, to: number): void {
    if (from < 0 || to < 0 || to >= this.projects.length) {
      return;
    }

    const prevControls = [...this.projects.controls];
    const prevIds = [...this.entryIds];

    const movedControl = this.projects.at(from);
    this.projects.removeAt(from);
    this.projects.insert(to, movedControl);
    const [movedId] = this.entryIds.splice(from, 1);
    this.entryIds.splice(to, 0, movedId);

    const ids = this.entryIds.filter((id): id is string => !!id);
    if (ids.length === 0) {
      return;
    }

    this._projectsService
      .reorder(ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.saveStatus.set({ type: 'success', text: 'Order saved.' });
        },
        error: (e) => {
          this.projects.clear();
          prevControls.forEach((control) => this.projects.push(control));
          this.entryIds = prevIds;
          this.saveStatus.set({
            type: 'error',
            text: e?.error?.error || 'Failed to save the new order. Please try again.',
          });
        },
      });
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
      img: project.img?.trim() ?? '',
      liveLink: project.liveLink?.trim() ?? '',
      repoLink: project.repoLink?.trim() ?? '',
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
    this.entryIds = entries.map((entry) => entry._id ?? null);
    if (entries.length === 0) {
      this.entryIds = [null];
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
      img: new FormControl(data?.img || '', [UrlValidator.ValidUrl()]),
      liveLink: new FormControl(data?.liveLink || '', [
        UrlValidator.ValidUrl(),
      ]),
      repoLink: new FormControl(data?.repoLink || '', [
        UrlValidator.ValidUrl(),
      ]),
      desc: new FormControl(data?.desc || '', [Validators.required]),
    });
  }
}
