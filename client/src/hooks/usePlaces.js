import { useQuery } from '@tanstack/react-query';
import { fetchPlaces } from '../api/places';
import { fetchPathways } from '../api/pathways';

export function usePlaces() {
  return useQuery({
    queryKey: ['places'],
    queryFn: fetchPlaces,
    staleTime: 60 * 1000,
  });
}

export function usePathways() {
  return useQuery({
    queryKey: ['pathways'],
    queryFn: fetchPathways,
    staleTime: 30 * 1000,
  });
}
