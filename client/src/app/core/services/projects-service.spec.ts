import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { IProjectsAPI } from '../models/projects.models';
import { ProjectsService } from './projects-service';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let httpCtrl: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProjectsService);
    httpCtrl = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpCtrl.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('reorder() PUTs the id list to the reorder endpoint', () => {
    let result: IProjectsAPI[] | undefined;

    service.reorder(['id-2', 'id-1']).subscribe((data) => (result = data));

    const req = httpCtrl.expectOne(`${environment.apiUrl}/projects/reorder`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ ids: ['id-2', 'id-1'] });
    req.flush([
      { _id: 'id-2', order: 0 },
      { _id: 'id-1', order: 1 },
    ]);

    expect(result?.length).toBe(2);
    expect(result?.[0]).toEqual({ _id: 'id-2', order: 0 });
  });
});
