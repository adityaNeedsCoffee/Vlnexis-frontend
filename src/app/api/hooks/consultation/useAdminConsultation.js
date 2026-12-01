import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { consultationService } from "../../services/consultationService";
import { consultationKeys } from "../../../../../libs/queryKeys";
import { getConsultationError } from "./useUserConsultation"; // path apne folder ke hisaab se

// khali filters server ko mat bhejo
const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined && v !== null)
  );

/**
 * Admin consultations
 * @param {object} params - { status, from, to, q, page, limit, sort }
 * @param {string} [id]   - single booking (detail drawer) kholne par id do
 */
export default function useAdminConsultation(params = {}, id) {
  const queryClient = useQueryClient();
  const cleaned = cleanParams(params);

  // ---------- list ----------
  const listQuery = useQuery({
    queryKey: consultationKeys.adminList(cleaned),
    queryFn: () => consultationService.adminList(cleaned),
    placeholderData: keepPreviousData, // page/filter badalte waqt table khali na ho
    staleTime: 15 * 1000,
  });

  // ---------- detail ----------
  const detailQuery = useQuery({
    queryKey: consultationKeys.adminDetail(id),
    queryFn: () => consultationService.adminGet(id),
    select: (res) => res.data,
    enabled: !!id,
  });

  // list, detail aur public slots, teeno refresh
  // (cancel/reschedule se slot free ya busy hota hai)
  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: [...consultationKeys.admin(), "list"] });
    queryClient.invalidateQueries({ queryKey: [...consultationKeys.admin(), "detail"] });
    queryClient.invalidateQueries({ queryKey: consultationKeys.slots() });
  };

  // ---------- status ----------
  const statusMutation = useMutation({
    mutationFn: ({ id, ...payload }) => consultationService.adminUpdateStatus(id, payload),
    onSuccess: refreshAll,
  });

  // ---------- reschedule / meeting link / notes ----------
  const updateMutation = useMutation({
    mutationFn: ({ id, ...payload }) => consultationService.adminUpdate(id, payload),
    onSuccess: refreshAll,
  });

  const list = listQuery.data;

  return {
    // list
    items: list?.items ?? [],
    total: list?.total ?? 0,
    page: list?.page ?? 1,
    pages: list?.pages ?? 1,
    counts: list?.counts ?? {}, // { pending: 3, confirmed: 5, ... } tabs ke badge ke liye
    loading: listQuery.isPending,
    fetching: listQuery.isFetching,
    error: listQuery.error ? getConsultationError(listQuery.error) : null,
    refetch: listQuery.refetch,

    // detail
    detail: detailQuery.data ?? null,
    loadingDetail: detailQuery.isFetching,
    detailError: detailQuery.error ? getConsultationError(detailQuery.error) : null,

    // status: updateStatus({ id, status: "confirmed", meetingLink })
    updateStatus: statusMutation.mutateAsync,
    updatingStatus: statusMutation.isPending,
    statusError: statusMutation.error ? getConsultationError(statusMutation.error) : null,
    resetStatus: statusMutation.reset,

    // update: updateBooking({ id, date, slot, meetingLink, adminNotes })
    updateBooking: updateMutation.mutateAsync,
    updating: updateMutation.isPending,
    updateError: updateMutation.error ? getConsultationError(updateMutation.error) : null,
    resetUpdate: updateMutation.reset,
  };
}

// =====================================================================
// NEW: Availability (weekly schedule + date exceptions)
// =====================================================================
/**
 * @param {string} month - "YYYY-MM" (calendar ka mahina)
 */
export function useAdminAvailability(month) {
  const queryClient = useQueryClient();
  const weeklyKey = [...consultationKeys.availability(), "weekly"];
  const calendarPrefix = [...consultationKeys.availability(), "calendar"];

  // ---------- weekly schedule + settings ----------
  const weeklyQuery = useQuery({
    queryKey: weeklyKey,
    queryFn: () => consultationService.adminGetAvailability(),
    select: (res) => res.data,
  });

  // ---------- calendar (overrides + booking counts) ----------
  const calendarQuery = useQuery({
    queryKey: consultationKeys.calendar(month),
    queryFn: () => consultationService.adminGetCalendar(month),
    enabled: !!month,
    placeholderData: keepPreviousData,
  });

  // slots badalte hain to customers ke slots bhi refresh
  const refreshSlots = () =>
    queryClient.invalidateQueries({ queryKey: consultationKeys.slots() });

  // ---------- save weekly ----------
  const saveMutation = useMutation({
    mutationFn: (payload) => consultationService.adminSaveAvailability(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: weeklyKey });
      refreshSlots();
    },
  });

  // ---------- set / delete date exception ----------
  const overrideMutation = useMutation({
    mutationFn: ({ date, ...payload }) => consultationService.adminSetOverride(date, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarPrefix });
      refreshSlots();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (date) => consultationService.adminDeleteOverride(date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: calendarPrefix });
      refreshSlots();
    },
  });

  return {
    // weekly
    availability: weeklyQuery.data ?? null,
    loading: weeklyQuery.isPending,
    error: weeklyQuery.error ? getConsultationError(weeklyQuery.error) : null,

    // calendar
    overrides: calendarQuery.data?.overrides ?? [],
    bookingCounts: calendarQuery.data?.bookingCounts ?? {},
    loadingCalendar: calendarQuery.isFetching,
    calendarError: calendarQuery.error ? getConsultationError(calendarQuery.error) : null,

    // saveAvailability({ weekly, slotDurationMins, minNoticeHours, maxDaysAhead })
    saveAvailability: saveMutation.mutateAsync,
    saving: saveMutation.isPending,

    // setOverride({ date, closed, blockedSlots, extraSlots, reason })
    // response me conflictingBookings aata hai
    setOverride: overrideMutation.mutateAsync,
    savingOverride: overrideMutation.isPending,

    // deleteOverride("2026-12-25")
    deleteOverride: deleteMutation.mutateAsync,
    deletingOverride: deleteMutation.isPending,
  };
}