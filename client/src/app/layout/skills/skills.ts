import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ISkillsAPI, SkillCategory } from '../../core/models/skills.model';
import { SkillsService } from '../../core/services/skills-service';

interface SkillGroup {
  category: SkillCategory;
  skills: ISkillsAPI[];
}

const CATEGORY_ORDER: readonly SkillCategory[] = [
  'Languages',
  'Frameworks and Libraries',
  'Tools and Platforms',
  'Soft Skills',
];

@Component({
  selector: 'app-skills',
  imports: [],
  templateUrl: './skills.html',
  styleUrl: './skills.css',
})
export class Skills implements OnInit {
  private _skillsService = inject(SkillsService);
  private destroyRef = inject(DestroyRef);

  readonly skills = signal<ISkillsAPI[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly categories = computed<SkillGroup[]>(() => {
    const all = this.skills();
    return CATEGORY_ORDER.map((category) => ({
      category,
      skills: all.filter((skill) => skill.category === category),
    })).filter((group) => group.skills.length > 0);
  });

  ngOnInit(): void {
    this.loadSkills();
  }

  retry(): void {
    this.loadSkills();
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
