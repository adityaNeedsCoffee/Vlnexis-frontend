import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { consultationService } from "../../services/consultationService";
import { consultationKeys } from "../../../../../libs/queryKeys";

const normalizeSlots = (res) => {
  if (Array.isArray(res)) return res;
  return res?.slots || res?.data || [];
};

export const getConsultationError = (err) =>
  err?.response?.data?.message || err?.message || "Something went wrong. Please try again.";

export default function useUserConsultation(date) {
  const queryClient = useQueryClient();

  // ---------- slots ----------
  const slotsQuery = useQuery({
    queryKey: consultationKeys.slotsByDate(date),
    queryFn: () => consultationService.getSlots(date),
    select: normalizeSlots,
    enabled: !!date,        // date nahi to request nahi jayegi
    staleTime: 30 * 1000,   // slots jaldi purane ho jate hain, isliye chhota rakha
  });

  // ---------- book ----------
  const bookMutation = useMutation({
    mutationFn: (payload) => consultationService.book(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: consultationKeys.slotsByDate(variables.date) });
    },
    onError: (err, variables) => {
      if (err?.response?.status === 409 && variables?.date) {
        queryClient.invalidateQueries({ queryKey: consultationKeys.slotsByDate(variables.date) });
      }
    },
  });

  return {
    slots: slotsQuery.data ?? [],
    loadingSlots: slotsQuery.isFetching,
    slotsError: slotsQuery.error ? getConsultationError(slotsQuery.error) : null,
    refetchSlots: slotsQuery.refetch,
    book: bookMutation.mutateAsync, 
    booking: bookMutation.isPending,
    booked: bookMutation.data ?? null,
    bookError: bookMutation.error ? getConsultationError(bookMutation.error) : null,
    slotTaken: bookMutation.error?.response?.status === 409,
    reset: bookMutation.reset,
  };
}