import type { Hall, District, HallPhoto, Singer, KarnayService, MenuItem, Car, User, Booking, BookingService } from "@prisma/client";

export type HallWithRelations = Hall & {
  district: District;
  owner: User | null;
  photos: HallPhoto[];
  singers: Singer[];
  karnay: KarnayService | null;
  menuItems: MenuItem[];
  cars: Car[];
  bookings: Booking[];
};

export type BookingWithRelations = Booking & {
  hall: Hall & { district: District };
  user: Pick<User, "id" | "firstName" | "lastName" | "phone" | "email">;
  services: BookingService[];
};

export type OwnerWithHalls = User & {
  ownedHalls: Hall[];
};

export type HallFilters = {
  search?: string;
  districtId?: string;
  status?: "PENDING" | "APPROVED";
  sortBy?: "pricePerSeat" | "capacity";
  order?: "asc" | "desc";
};

export type BookingFilters = {
  hallId?: string;
  districtId?: string;
  status?: "UPCOMING" | "COMPLETED" | "CANCELLED";
  sortBy?: "date";
  order?: "asc" | "desc";
};
