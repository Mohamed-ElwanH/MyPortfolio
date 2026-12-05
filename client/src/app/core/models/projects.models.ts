export interface IProjectsAPI {
  _id?: string;
  title: string;
  meta: string;
  desc: string;
  tags: string;
  img?: string;
  liveLink?: string;
  repoLink?: string;
  order?: number;
}

// Body of POST /projects: every field, no _id yet.
export type ProjectsCreate = Omit<IProjectsAPI, '_id'>;

// Body of PUT /projects/:id: any subset of the fields.
export type ProjectsUpdate = Partial<ProjectsCreate>;
