import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost, apiPut } from '../utils/api';

export interface Profile {
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  bio?: string;
  profilePicture?: string;
  hasPassword?: boolean;
  authProvider?: string;
}

export const profileKey = ['profile'] as const;

// Profile, account settings and security settings all share this one cache.
export const useProfile = () =>
  useQuery({
    queryKey: profileKey,
    queryFn: (): Promise<Profile> => apiGet('/profile')
  });

export const useUpdateProfile = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (body: Record<string, unknown>): Promise<Profile> => apiPut('/profile', body),
    // the server sends the saved record back, so use it instead of refetching
    onSuccess: (updated) => client.setQueryData(profileKey, updated)
  });
};

// for github/google logins that never had one. refetch so hasPassword updates.
export const useCreatePassword = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (newPassword: string) => apiPost('/profile/create-password', { newPassword }),
    onSuccess: () => client.invalidateQueries({ queryKey: profileKey })
  });
};
