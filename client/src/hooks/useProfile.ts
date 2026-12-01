import useSWR from 'swr';
import { getProfile } from '../api/portfolioAPI';
import type { SiteProfile } from '../types/profile';

export const PUBLIC_PROFILE_SWR_KEY = 'public-profile';

export function useProfile(): {
  profile: SiteProfile | undefined;
  error: unknown;
  isLoading: boolean;
  mutate: () => Promise<SiteProfile | undefined>;
} {
  const { data, error, isLoading, mutate } = useSWR<SiteProfile>(
    PUBLIC_PROFILE_SWR_KEY,
    getProfile,
    {
      revalidateOnFocus: false,
    }
  );

  return {
    profile: data,
    error,
    isLoading,
    mutate,
  };
}
