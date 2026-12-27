// Reflète StudentDTO côté back (id absent à la création)
export interface Student {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
}
