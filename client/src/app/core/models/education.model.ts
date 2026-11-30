export interface IEducationAPI{
    _id?:string,
    degree:string,
    school:string,
    date:string,
    desc:string

}

// Body of POST /education: every field, no _id yet.
export type EducationCreate = Omit<IEducationAPI, '_id'>;

// Body of PUT /education/:id: any subset of the fields.
export type EducationUpdate = Partial<EducationCreate>;
