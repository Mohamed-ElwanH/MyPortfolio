import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ISkillsAPI, SkillCategory, SkillsCreate } from '../../core/models/skills.model';
import { SkillsService } from '../../core/services/skills-service';

const CATEGORIES: SkillCategory[] = [
  'Languages',
  'Frameworks and Libraries',
  'Tools and Platforms',
  'Soft Skills',
];

// Whitespace-only counts as missing, so "   " fails the required check.
const notBlank: ValidatorFn = (control) =>
  String(control.value).trim() ? null : { required: true };

interface SkillGroup {
  category: SkillCategory;
  skills: ISkillsAPI[];
}

@Component({
  selector: 'app-skills',
  imports: [ReactiveFormsModule],
  templateUrl: './skills.html',
  styleUrl: './skills.css',
})
export class Skills implements OnInit {
  private _skillsService = inject(SkillsService);
  private destroyRef = inject(DestroyRef);
  private fb = inject(NonNullableFormBuilder);

  readonly categories = CATEGORIES;

  readonly skills = signal<ISkillsAPI[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);
  readonly actionError = signal<string | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly confirmDeleteId = signal<string | null>(null);

  readonly grouped = computed<SkillGroup[]>(() =>
    CATEGORIES.map((category) => ({
      category,
      skills: this.skills().filter((skill) => skill.category === category),
    })).filter((group) => group.skills.length > 0)
  );

  readonly form = this.fb.group({
    skillName: ['', [notBlank, Validators.maxLength(60)]],
    category: [CATEGORIES[0], Validators.required],
  });

  ngOnInit(): void {
    this.loadSkills();
  }

  retry(): void {
    this.loadSkills();
  }

  startEdit(skill: ISkillsAPI): void {
    this.editingId.set(skill._id ?? null);
    this.form.patchValue({ skillName: skill.skillName, category: skill.category });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ skillName: '', category: CATEGORIES[0] });
  }

  submit(): void {
    if (this.saving()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.actionError.set(null);

    const editingId = this.editingId();
    const { skillName, category } = this.form.getRawValue();
    const value: SkillsCreate = { skillName: skillName.trim(), category };
    const request$ =
      editingId === null
        ? this._skillsService.create(value)
        : this._skillsService.update(editingId, value);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved: ISkillsAPI) => {
        if (editingId === null) {
          this.skills.update((list) => [...list, saved]);
        } else {
          this.skills.update((list) =>
            list.map((skill) => (skill._id === editingId ? saved : skill))
          );
        }
        this.cancelEdit();
        this.saving.set(false);
      },
      error: (e) => {
        this.actionError.set(e?.error?.error || 'Could not save. Please try again.');
        this.saving.set(false);
      },
    });
  }

  requestDelete(id: string): void {
    this.confirmDeleteId.set(id);
  }

  cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  confirmDelete(id: string): void {
    if (this.saving()) {
      return;
    }

    this.saving.set(true);
    this.actionError.set(null);

    this._skillsService.remove(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.skills.update((list) => list.filter((skill) => skill._id !== id));
        this.confirmDeleteId.set(null);
        if (this.editingId() === id) {
          this.cancelEdit();
        }
        this.saving.set(false);
      },
      error: (e) => {
        this.actionError.set(e?.error?.error || 'Could not delete. Please try again.');
        this.saving.set(false);
      },
    });
  }

  private loadSkills(): void {
    this.loading.set(true);
    this.error.set(null);

    this._skillsService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: ISkillsAPI[]) => {
        this.skills.set(data);
        this.loading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load skills. Please try again.';
        this.error.set(errorMsg);
        this.loading.set(false);
      },
    });
  }
}
