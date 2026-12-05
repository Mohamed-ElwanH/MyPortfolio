import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { IProjectsAPI } from '../../core/models/projects.models';
import { Projects } from './projects';

function fakeDragEvent(): DragEvent {
  return {
    preventDefault: () => undefined,
    dataTransfer: {
      effectAllowed: '',
      dropEffect: '',
      setData: () => undefined,
    },
  } as unknown as DragEvent;
}

describe('Projects', () => {
  let component: Projects;
  let fixture: ComponentFixture<Projects>;
  let httpCtrl: HttpTestingController;

  const entries: IProjectsAPI[] = [
    { _id: 'id-a', title: 'A', meta: 'm', tags: 't', desc: 'd', img: '', liveLink: '', repoLink: '' },
    { _id: 'id-b', title: 'B', meta: 'm', tags: 't', desc: 'd', img: '', liveLink: '', repoLink: '' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpCtrl = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    // Run initial change detection so ngOnInit issues the list request.
    fixture.detectChanges();
    // Answer the list request issued by ngOnInit with an empty list.
    httpCtrl.expectOne(`${environment.apiUrl}/projects`).flush([]);
    await fixture.whenStable();
  });

  afterEach(() => httpCtrl.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('moves an entry on drop and PUTs the new id order to the reorder endpoint', () => {
    component.retry();
    httpCtrl.expectOne(`${environment.apiUrl}/projects`).flush(entries);

    component.onDragStart(fakeDragEvent(), 0);
    component.onDrop(fakeDragEvent(), 1);

    const req = httpCtrl.expectOne(`${environment.apiUrl}/projects/reorder`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ ids: ['id-b', 'id-a'] });
    req.flush([entries[1], entries[0]]);

    expect(component.projects.controls[0].get('title')?.value).toBe('B');
    expect(component.projects.controls[1].get('title')?.value).toBe('A');
    expect(component.form.value.projects?.map((p) => p.title)).toEqual(['B', 'A']);
    expect(component.saveStatus()?.type).toBe('success');
  });

  it('sends the reordered projects in the replace-all body after a drop', () => {
    component.retry();
    httpCtrl.expectOne(`${environment.apiUrl}/projects`).flush(entries);

    component.onDragStart(fakeDragEvent(), 0);
    component.onDrop(fakeDragEvent(), 1);
    httpCtrl
      .expectOne(`${environment.apiUrl}/projects/reorder`)
      .flush([entries[1], entries[0]]);

    component.onSubmit();
    const req = httpCtrl.expectOne(`${environment.apiUrl}/projects`);
    expect(req.request.method).toBe('PUT');
    const body = req.request.body as IProjectsAPI[];
    expect(body.map((p) => p.title)).toEqual(['B', 'A']);
    req.flush(body);
  });

  it('keeps each rendered card bound to its own form group after a drop', () => {
    component.retry();
    httpCtrl.expectOne(`${environment.apiUrl}/projects`).flush(entries);

    component.onDragStart(fakeDragEvent(), 0);
    component.onDrop(fakeDragEvent(), 1);
    httpCtrl
      .expectOne(`${environment.apiUrl}/projects/reorder`)
      .flush([entries[1], entries[0]]);
    fixture.detectChanges();

    const titleInputs = fixture.nativeElement.querySelectorAll('input[formcontrolname="title"]');
    expect(titleInputs[0].value).toBe('B');
    expect(titleInputs[1].value).toBe('A');
  });

  it('restores the previous order when the reorder call fails', () => {
    component.retry();
    httpCtrl.expectOne(`${environment.apiUrl}/projects`).flush(entries);

    component.onDragStart(fakeDragEvent(), 0);
    component.onDrop(fakeDragEvent(), 1);

    const req = httpCtrl.expectOne(`${environment.apiUrl}/projects/reorder`);
    req.flush({ error: 'boom' }, { status: 500, statusText: 'Server Error' });

    expect(component.projects.controls[0].get('title')?.value).toBe('A');
    expect(component.projects.controls[1].get('title')?.value).toBe('B');
    expect(component.saveStatus()?.type).toBe('error');
  });
});
