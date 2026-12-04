import { Component, DestroyRef, computed, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { IMessagesAPI, MessageStatus } from '../../core/models/messages.model';
import { MessagesService } from '../../core/services/messages-service';
import { ProjectsService } from '../../core/services/projects-service';
import { SkillsService } from '../../core/services/skills-service';
import { EducationService } from '../../core/services/education-service';

interface Stats {
  projects: number;
  skills: number;
  education: number;
}

type MessageFilter = 'all' | 'unread' | 'read';

@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private _messagesService = inject(MessagesService);
  private _projectsService = inject(ProjectsService);
  private _skillsService = inject(SkillsService);
  private _educationService = inject(EducationService);
  private destroyRef = inject(DestroyRef);

  readonly stats = signal<Stats | null>(null);
  readonly statsLoading = signal(true);
  readonly statsError = signal<string | null>(null);

  readonly messages = signal<IMessagesAPI[]>([]);
  readonly messagesLoading = signal(true);
  readonly messagesError = signal<string | null>(null);

  readonly filter = signal<MessageFilter>('all');
  readonly busyId = signal<string | null>(null);
  readonly confirmDeleteId = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  readonly unreadCount = computed(
    () => this.messages().filter((m) => m.status === 'unread').length
  );

  // Newest first: by date, ties broken by the reverse of the order the server sent.
  readonly visible = computed(() => {
    const filter = this.filter();
    const list = this.messages().filter((m) => filter === 'all' || m.status === filter);
    return [...list]
      .reverse()
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  });

  ngOnInit(): void {
    this.loadStats();
    this.loadMessages();
  }

  retryStats(): void {
    this.loadStats();
  }

  retryMessages(): void {
    this.loadMessages();
  }

  setFilter(filter: MessageFilter): void {
    this.filter.set(filter);
  }

  toggleStatus(msg: IMessagesAPI): void {
    const id = msg._id;
    if (this.busyId() || !id) {
      return;
    }

    const nextStatus: MessageStatus = msg.status === 'unread' ? 'read' : 'unread';
    this.busyId.set(id);
    this.actionError.set(null);

    this._messagesService
      .updateStatus(id, nextStatus)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.messages.update((list) =>
            list.map((m) => (m._id === id ? { ...m, status: nextStatus } : m))
          );
          this.busyId.set(null);
        },
        error: (e) => {
          this.actionError.set(e?.error?.error || 'Action failed. Please try again.');
          this.busyId.set(null);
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
    if (this.busyId()) {
      return;
    }

    this.busyId.set(id);
    this.actionError.set(null);

    this._messagesService.remove(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.messages.update((list) => list.filter((m) => m._id !== id));
        this.confirmDeleteId.set(null);
        this.busyId.set(null);
      },
      error: (e) => {
        this.actionError.set(e?.error?.error || 'Action failed. Please try again.');
        this.busyId.set(null);
      },
    });
  }

  private loadStats(): void {
    this.statsLoading.set(true);
    this.statsError.set(null);

    forkJoin({
      projects: this._projectsService.getInfo(),
      skills: this._skillsService.getAll(),
      education: this._educationService.getInfo(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ projects, skills, education }) => {
          this.stats.set({
            projects: projects.length,
            skills: skills.length,
            education: education.length,
          });
          this.statsLoading.set(false);
        },
        error: (e) => {
          const errorMsg = e?.error?.error || 'Failed to load stats. Please try again.';
          this.statsError.set(errorMsg);
          this.statsLoading.set(false);
        },
      });
  }

  private loadMessages(): void {
    this.messagesLoading.set(true);
    this.messagesError.set(null);

    this._messagesService.getAll().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data: IMessagesAPI[]) => {
        this.messages.set(data);
        this.messagesLoading.set(false);
      },
      error: (e) => {
        const errorMsg = e?.error?.error || 'Failed to load messages. Please try again.';
        this.messagesError.set(errorMsg);
        this.messagesLoading.set(false);
      },
    });
  }
}
