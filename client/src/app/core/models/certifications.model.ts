// Mirrors server/models/Certification.js
export interface ICertificationsAPI {
  _id?: string;
  certName: string;
  year: number;
  desc: string;
}

// Body of POST /certifications: every field, no _id yet.
export type CertificationsCreate = Omit<ICertificationsAPI, '_id'>;

// Body of PUT /certifications/:id: any subset of the fields.
export type CertificationsUpdate = Partial<CertificationsCreate>;
