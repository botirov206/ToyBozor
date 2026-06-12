"use client";

import { useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isSameDay,
  isPast,
  startOfDay,
  addMonths,
  subMonths,
  getDay,
} from "date-fns";
import { HugeiconsIcon } from "@hugeicons/react";
import { ChevronLeftIcon, ChevronRightIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { Booking } from "@prisma/client";

interface HallCalendarProps {
  bookings: Pick<Booking, "date" | "status">[];
  onSelectDate?: (date: Date) => void;
  selectedDate?: Date | null;
  readOnly?: boolean;
}

export default function HallCalendar({
  bookings,
  onSelectDate,
  selectedDate,
  readOnly = false,
}: HallCalendarProps) {
  const [month, setMonth] = useState(new Date());

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const startPad = getDay(startOfMonth(month)); // 0=Sun

  const bookedDates = bookings
    .filter((b) => b.status !== "CANCELLED")
    .map((b) => startOfDay(new Date(b.date)));

  const isBooked = (day: Date) => bookedDates.some((d) => isSameDay(d, day));
  const isPastDay = (day: Date) => isPast(startOfDay(day)) && !isSameDay(startOfDay(day), startOfDay(new Date()));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setMonth(subMonths(month, 1))}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
        >
          <HugeiconsIcon icon={ChevronLeftIcon} size={20} color="currentColor" />
        </button>
        <span className="font-semibold text-gray-800">{format(month, "MMMM yyyy")}</span>
        <button
          onClick={() => setMonth(addMonths(month, 1))}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
        >
          <HugeiconsIcon icon={ChevronRightIcon} size={20} color="currentColor" />
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-2">
        {["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"].map((d) => (
          <div key={d} className="text-center text-xs text-gray-400 font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((day) => {
          const booked = isBooked(day);
          const past = isPastDay(day);
          const selected = selectedDate && isSameDay(day, selectedDate);
          const today = isSameDay(day, new Date());

          return (
            <button
              key={day.toISOString()}
              disabled={readOnly || booked || past}
              onClick={() => !readOnly && !booked && !past && onSelectDate?.(day)}
              title={booked ? "Bron qilingan" : past ? "O'tib ketgan" : "Bo'sh"}
              className={cn(
                "h-9 w-full rounded-lg text-sm font-medium transition-colors",
                past && "text-gray-300 cursor-not-allowed",
                booked && !past && "bg-red-100 text-red-500 cursor-not-allowed",
                !booked && !past && "bg-green-100 text-green-700 hover:bg-green-200",
                selected && "!bg-rose-500 !text-white",
                today && !selected && "ring-2 ring-rose-400"
              )}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-200 inline-block" /> Bo&apos;sh
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-red-200 inline-block" /> Bron
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-200 inline-block" /> O&apos;tgan
        </span>
      </div>
    </div>
  );
}
