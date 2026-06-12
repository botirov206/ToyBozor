import {
  subDays,
  subMonths,
  format,
  startOfDay,
  eachDayOfInterval,
  eachMonthOfInterval,
  startOfMonth,
  isSameDay,
  isSameMonth,
} from "date-fns";

export function groupBookingsByDay(
  bookings: { date: Date }[],
  days: number
): { date: string; count: number }[] {
  const end = startOfDay(new Date());
  const start = startOfDay(subDays(end, days - 1));
  const interval = eachDayOfInterval({ start, end });

  return interval.map((day) => ({
    date: format(day, "MMM d"),
    count: bookings.filter((b) => isSameDay(new Date(b.date), day)).length,
  }));
}

export function groupBookingsByMonth(
  bookings: { date: Date; totalPrice: number }[],
  months: number
): { month: string; bookings: number; revenue: number }[] {
  const end = startOfMonth(new Date());
  const start = startOfMonth(subMonths(end, months - 1));
  const interval = eachMonthOfInterval({ start, end });

  return interval.map((month) => {
    const matching = bookings.filter((b) => isSameMonth(new Date(b.date), month));
    return {
      month: format(month, "MMM yyyy"),
      bookings: matching.length,
      revenue: matching.reduce((sum, b) => sum + b.totalPrice, 0),
    };
  });
}
