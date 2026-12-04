import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EducationCreate, IEducationAPI } from '../../core/models/education.model';
import { EducationService } from '../../core/services/education-service';

@Component({
  selector: 'app-education',
  imports: [ReactiveFormsModule],
  templateUrl: './education.html',
  styleUrl: './education.css',
})
export class Education implements OnInit {
  private _educationService = inject(EducationService);
  private destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly saveStatus = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  readonly form = new FormGroup({
    degrees: new FormArray<FormGroup>([]),
  });

  // Last known server state; discard() rebuilds from this.
  private loaded: IEducationAPI[] = [];

  ngOnInit(): void {
    this.loadEducation();
  }

  retry(): void {
    this.loadEducation();
  }

  get degrees(): FormArray {
    return this.form.get('degrees') as FormArray;
  }

  addEntry(): void {
    this.degrees.push(this.createDegreeFormGroup());
    this.saveStatus.set(null);
  }

  removeEntry(index: number): void {
    this.degrees.removeAt(index);
    this.saveStatus.set(null);
  }

  discard(): void {
    this.fillDegrees(this.loaded);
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

    const raw = this.degrees.getRawValue() as IEducationAPI[];
    const payload: EducationCreate[] = raw.map((degree) => ({
      degree: degree.degree.trim(),
      school: degree.school.trim(),
      date: degree.date.trim(),
      desc: degree.desc.trim(),
    }));

    this._educationService
      .replaceAll(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.fillDegrees(data);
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

  private loadEducation(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this._educationService
      .getInfo()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.loaded = data;
          this.fillDegrees(data);
          this.loading.set(false);
        },
        error: (e) => {
          const errorMsg = e?.error?.error || 'Failed to load education. Please try again.';
          this.loadError.set(errorMsg);
          this.loading.set(false);
        },
      });
  }

  private fillDegrees(entries: IEducationAPI[]): void {
    this.degrees.clear();
    if (entries.length === 0) {
      this.degrees.push(this.createDegreeFormGroup());
      return;
    }
    entries.forEach((entry) => this.degrees.push(this.createDegreeFormGroup(entry)));
  }

  private createDegreeFormGroup(data?: IEducationAPI): FormGroup {
    return new FormGroup({
      degree: new FormControl(data?.degree || '', [Validators.required]),
      school: new FormControl(data?.school || '', [Validators.required]),
      date: new FormControl(data?.date || '', [Validators.required]),
      desc: new FormControl(data?.desc || '', [Validators.required]),
    });
  }
}
