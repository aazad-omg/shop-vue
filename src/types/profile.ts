export type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone_number: string | null;
  avatar_path: string | null;
  is_admin: boolean;
};

export type FetchedProfile = {
  profile: Profile;
  deactivatedAt: string | null;
};
