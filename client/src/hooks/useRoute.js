import { useMutation } from '@tanstack/react-query';
import { calculateAccessibleRoute } from '../api/routes';

export function useRoute() {
  return useMutation({
    mutationFn: calculateAccessibleRoute,
  });
}
