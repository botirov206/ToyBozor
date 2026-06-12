import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { hash } from "bcryptjs";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

const DISTRICTS = [
  "Bektemir",
  "Chilonzor",
  "Mirzo Ulug'bek",
  "Olmazor",
  "Sergeli",
  "Shayxontohur",
  "Uchtepa",
  "Yakkasaroy",
  "Yunusobod",
  "Yashnobod",
  "Hamza",
  "Qo'yliq",
];

async function main() {
  console.log("🧹 Eski ma'lumotlar o'chirilmoqda...");

  // Delete in dependency order to avoid FK violations
  await prisma.bookingService.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.oTP.deleteMany();
  await prisma.hallPhoto.deleteMany();
  await prisma.singer.deleteMany();
  await prisma.karnayService.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.car.deleteMany();
  await prisma.hall.deleteMany();
  await prisma.user.deleteMany();
  await prisma.district.deleteMany();

  console.log("✅ Tozalandi");
  console.log("🌱 Seed boshlandi...");

  // Districts
  const districts = await Promise.all(
    DISTRICTS.map((name) => prisma.district.create({ data: { name } }))
  );
  console.log(`✅ ${districts.length} ta rayon yaratildi`);

  const districtMap = Object.fromEntries(districts.map((d) => [d.name, d.id]));

  // Admin — botirovali206@gmail.com (primary account)
  const adminPassword = await hash("Admin123!", 12);
  const admin = await prisma.user.create({
    data: {
      email: "botirovali206@gmail.com",
      username: "admin",
      firstName: "Admin",
      lastName: "Toyxona",
      password: adminPassword,
      role: "ADMIN",
      isVerified: true,
    },
  });
  console.log(`✅ Admin: ${admin.email}`);

  // Owner 1 — aliabdurahim757@gmail.com
  const owner1Password = await hash("Owner123!", 12);
  const owner1 = await prisma.user.create({
    data: {
      email: "aliabdurahim757@gmail.com",
      username: "gulnora_e",
      firstName: "Gulnora",
      lastName: "Eshmatova",
      phone: "+998901234567",
      password: owner1Password,
      role: "OWNER",
      isVerified: true,
    },
  });

  // Owner 2 — tcltv8287@gmail.com
  const owner2Password = await hash("Owner123!", 12);
  const owner2 = await prisma.user.create({
    data: {
      email: "tcltv8287@gmail.com",
      username: "jasur_t",
      firstName: "Jasur",
      lastName: "Toshmatov",
      phone: "+998907654321",
      password: owner2Password,
      role: "OWNER",
      isVerified: true,
    },
  });
  console.log(`✅ 2 ta egasi yaratildi`);

  // User 1 — botiroval206@gmail.com
  const userPassword = await hash("User123!", 12);
  const user1 = await prisma.user.create({
    data: {
      email: "botiroval206@gmail.com",
      firstName: "Bobur",
      lastName: "Karimov",
      phone: "+998911112233",
      password: userPassword,
      role: "USER",
      isVerified: true,
    },
  });

  // User 2 — flavora.vrar@gmail.com
  const user2 = await prisma.user.create({
    data: {
      email: "flavora.vrar@gmail.com",
      firstName: "Malika",
      lastName: "Yusupova",
      phone: "+998922223344",
      password: userPassword,
      role: "USER",
      isVerified: true,
    },
  });
  console.log(`✅ 2 ta foydalanuvchi yaratildi`);

  // Hall 1 — Approved, owner1
  const hall1 = await prisma.hall.create({
    data: {
      id: "hall-seed-1",
      name: "Oq Saroy",
      address: "Yunusobod tumani, 5-mavze, 12-uy",
      capacity: 300,
      pricePerSeat: 150000,
      phone: "+998712345678",
      status: "APPROVED",
      districtId: districtMap["Yunusobod"],
      ownerId: owner1.id,
      photos: {
        create: [
          { url: "https://placehold.co/800x500/e8d5b7/333?text=Oq+Saroy+1" },
          { url: "https://placehold.co/800x500/e8d5b7/333?text=Oq+Saroy+2" },
          { url: "https://placehold.co/800x500/e8d5b7/333?text=Oq+Saroy+3" },
        ],
      },
      singers: {
        create: [
          { name: "Dilnoza Yusupova", price: 2000000, photo: "https://placehold.co/200x200/ffd700/333?text=Dilnoza" },
          { name: "Sherzod Umarov",   price: 1500000, photo: "https://placehold.co/200x200/ffd700/333?text=Sherzod" },
        ],
      },
      karnay:    { create: { available: true, price: 500000 } },
      menuItems: {
        create: [
          { name: "Milliy taomlar", photo: "https://placehold.co/300x200/f0e68c/333?text=Milliy" },
          { name: "Evropa taomlar", photo: "https://placehold.co/300x200/f0e68c/333?text=Evropa" },
        ],
      },
      cars: {
        create: [
          { brand: "Mercedes-Benz S-Class", price: 800000, photo: "https://placehold.co/300x200/c0c0c0/333?text=Mercedes" },
        ],
      },
    },
  });

  // Hall 2 — Approved, owner2
  const hall2 = await prisma.hall.create({
    data: {
      id: "hall-seed-2",
      name: "Lazzat To'yxonasi",
      address: "Chilonzor tumani, Bunyodkor ko'chasi, 88",
      capacity: 500,
      pricePerSeat: 120000,
      phone: "+998713456789",
      status: "APPROVED",
      districtId: districtMap["Chilonzor"],
      ownerId: owner2.id,
      photos: {
        create: [
          { url: "https://placehold.co/800x500/d4e8d5/333?text=Lazzat+1" },
          { url: "https://placehold.co/800x500/d4e8d5/333?text=Lazzat+2" },
        ],
      },
      singers: {
        create: [
          { name: "Nodira Alieva", price: 1800000, photo: "https://placehold.co/200x200/98fb98/333?text=Nodira" },
        ],
      },
      karnay:    { create: { available: false } },
      menuItems: {
        create: [
          { name: "O'zbek oshxonasi", photo: "https://placehold.co/300x200/f5deb3/333?text=Uzbek" },
        ],
      },
      cars: {
        create: [
          { brand: "BMW 7 Series",  price: 700000, photo: "https://placehold.co/300x200/add8e6/333?text=BMW" },
          { brand: "Toyota Camry",  price: 400000, photo: "https://placehold.co/300x200/add8e6/333?text=Camry" },
        ],
      },
    },
  });

  // Hall 3 — Pending (no owner yet)
  await prisma.hall.create({
    data: {
      id: "hall-seed-3",
      name: "Bahor Saroyi",
      address: "Shayxontohur tumani, Navoiy ko'chasi, 15",
      capacity: 200,
      pricePerSeat: 180000,
      phone: "+998714567890",
      status: "PENDING",
      districtId: districtMap["Shayxontohur"],
      photos: { create: [{ url: "https://placehold.co/800x500/ffe4e1/333?text=Bahor+1" }] },
      karnay: { create: { available: true, price: 600000 } },
    },
  });

  // Hall 4 — Pending (no owner yet)
  await prisma.hall.create({
    data: {
      id: "hall-seed-4",
      name: "Sharq Nuri",
      address: "Yashnobod tumani, Zarqaynar ko'chasi, 33",
      capacity: 400,
      pricePerSeat: 100000,
      phone: "+998715678901",
      status: "PENDING",
      districtId: districtMap["Yashnobod"],
      photos: { create: [{ url: "https://placehold.co/800x500/e6e6fa/333?text=Sharq+1" }] },
    },
  });

  console.log(`✅ 4 ta to'yxona yaratildi`);

  // Bookings
  const today = new Date();
  const future = (daysAhead: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const past = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const bookings = [
    { hallId: hall1.id, userId: user1.id, date: future(5),  guestCount: 250, status: "UPCOMING"   as const },
    { hallId: hall1.id, userId: user2.id, date: future(12), guestCount: 180, status: "UPCOMING"   as const },
    { hallId: hall1.id, userId: user1.id, date: future(20), guestCount: 300, status: "UPCOMING"   as const },
    { hallId: hall2.id, userId: user2.id, date: future(3),  guestCount: 400, status: "UPCOMING"   as const },
    { hallId: hall2.id, userId: user1.id, date: past(10),   guestCount: 350, status: "COMPLETED"  as const },
    { hallId: hall1.id, userId: user2.id, date: past(5),    guestCount: 200, status: "COMPLETED"  as const },
  ];

  for (const b of bookings) {
    const basePrice = b.guestCount * (b.hallId === hall1.id ? 150000 : 120000);
    await prisma.booking.create({
      data: {
        hallId:        b.hallId,
        userId:        b.userId,
        date:          b.date,
        guestCount:    b.guestCount,
        totalPrice:    basePrice,
        advancePayment: Math.round(basePrice * 0.2),
        status:        b.status,
      },
    });
  }

  console.log(`✅ ${bookings.length} ta bron yaratildi`);
  console.log("🎉 Seed muvaffaqiyatli yakunlandi!");
  console.log("\n📋 Login ma'lumotlari:");
  console.log("  Admin:   botirovali206@gmail.com   / Admin123!");
  console.log("  Egasi1:  aliabdurahim757@gmail.com / Owner123!");
  console.log("  Egasi2:  tcltv8287@gmail.com       / Owner123!");
  console.log("  User1:   botiroval206@gmail.com    / User123!");
  console.log("  User2:   flavora.vrar@gmail.com    / User123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
