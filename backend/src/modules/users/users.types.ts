export type UserListItem = {
  id: string;
  email: string;
  displayName: string;
  role: string;
  status: string;
  city: string | null;
  country: string | null;
  createdAt: Date;
};
