export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectInput {
  name: string;
  color: string;
}
