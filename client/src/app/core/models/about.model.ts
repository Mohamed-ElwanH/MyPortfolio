export interface IAboutAPI{
    _id?:string;
    fullName:string;
    title:string;
    location:string;
    availability:string;
    email:string;
    shortBio:string;
    longBio:string;
    githubURL:string;
    linkedInURL:string;
    photoURL?:string;

}

// Body accepted by PATCH /about: any subset of the fields, never _id.
export type AboutUpdate = Partial<Omit<IAboutAPI, '_id'>>;
