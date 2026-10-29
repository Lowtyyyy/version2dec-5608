import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orpc } from "../lib/api";
export const useCreations = () => useQuery(orpc.creative.list.queryOptions({ staleTime: 60000 }));
export const useCreators = () => useQuery(orpc.creative.creators.queryOptions());
export const useCreation = (id: number) =>
  useQuery(orpc.creative.detail.queryOptions({ input: { id } }));
export const useProfile = (id: number) =>
  useQuery(orpc.creative.profile.queryOptions({ input: { id } }));
export const useMine = (enabled = true) => useQuery(orpc.creative.mine.queryOptions({ enabled }));
export const useMyWorks = (enabled = true) =>
  useQuery(orpc.creative.myWorks.queryOptions({ enabled }));
export function useEditWork() {
  const qc = useQueryClient();
  return useMutation(
    orpc.creative.editWork.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.creative.key() }),
    }),
  );
}
export function useReorderWorks() {
  const qc = useQueryClient();
  return useMutation(
    orpc.creative.reorder.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.creative.key() }),
    }),
  );
}
export function useRemoveWork() {
  const qc = useQueryClient();
  return useMutation(
    orpc.creative.removeWork.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.creative.key() }),
    }),
  );
}
export const useInbox = () => useQuery(orpc.creative.inbox.queryOptions());
export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation(
    orpc.creative.saveProfile.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.creative.key() }),
    }),
  );
}
export function usePublish() {
  const qc = useQueryClient();
  return useMutation(
    orpc.creative.publish.mutationOptions({
      onSuccess: () => qc.invalidateQueries({ queryKey: orpc.creative.key() }),
    }),
  );
}
export const useRequest = () => useMutation(orpc.creative.request.mutationOptions());
export type Work = NonNullable<ReturnType<typeof useCreations>["data"]>[number];
