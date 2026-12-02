import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
export const useMyChapters = (enabled: boolean) => useQuery(orpc.process.mine.queryOptions({ enabled }));
export const usePublicChapters = (profileId: number) => useQuery(orpc.process.public.queryOptions({ input: { profileId } }));
export const useMediaUrls = (keys: string[]) => useQuery(orpc.process.urls.queryOptions({ input: { keys }, enabled: keys.length > 0 }));
export function useSaveChapter() {
  const qc = useQueryClient();
  return useMutation(orpc.process.save.mutationOptions({ onSuccess: () => qc.invalidateQueries({ queryKey: orpc.process.key() }) }));
}