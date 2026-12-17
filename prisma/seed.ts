// Seed script: fills the database with FICTIONAL sample data.
// Run with:  npm run db:seed
// WARNING: it deletes existing patients, doctors and appointments first!

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, combineDateAndTime, getHospitalNow, startOfDay, toDateInputValue } from "../src/lib/dates";
import { TIME_SLOTS } from "../src/lib/constants";

const prisma = new PrismaClient();

const patients = [
  { fullName: "Amelia Hart", dob: "1991-03-14", gender: "FEMALE", bloodGroup: "A_POSITIVE" },
  { fullName: "Rohan Mehta", dob: "1985-07-22", gender: "MALE", bloodGroup: "B_POSITIVE" },
  { fullName: "Sofia Alvarez", dob: "1998-11-02", gender: "FEMALE", bloodGroup: "O_POSITIVE" },
  { fullName: "Daniel Okafor", dob: "1976-01-30", gender: "MALE", bloodGroup: "AB_POSITIVE" },
  { fullName: "Mei Lin Chen", dob: "2003-05-18", gender: "FEMALE", bloodGroup: "O_NEGATIVE" },
  { fullName: "Arjun Nair", dob: "1969-09-09", gender: "MALE", bloodGroup: "A_NEGATIVE" },
  { fullName: "Hannah Weber", dob: "1994-12-25", gender: "FEMALE", bloodGroup: "B_NEGATIVE" },
  { fullName: "Lucas Moreau", dob: "2015-04-07", gender: "MALE", bloodGroup: "O_POSITIVE" },
  { fullName: "Fatima Khan", dob: "1982-08-16", gender: "FEMALE", bloodGroup: "A_POSITIVE" },
  { fullName: "Ethan Brooks", dob: "1960-02-11", gender: "MALE", bloodGroup: "AB_NEGATIVE" },
  { fullName: "Priya Desai", dob: "1989-06-28", gender: "FEMALE", bloodGroup: "B_POSITIVE" },
  { fullName: "Noah Fischer", dob: "2008-10-03", gender: "MALE", bloodGroup: "A_POSITIVE" },
] as const;

const doctors = [
  { fullName: "Priya Raman", specialization: "Cardiology", qualification: "MBBS, MD, DM (Cardiology)", experienceYears: 14, consultationFee: 1200, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/women/44.jpg" },
  { fullName: "Marcus Bell", specialization: "Orthopedics", qualification: "MBBS, MS (Orthopedics)", experienceYears: 11, consultationFee: 1000, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/men/32.jpg" },
  { fullName: "Elena Petrova", specialization: "Pediatrics", qualification: "MBBS, MD (Pediatrics)", experienceYears: 9, consultationFee: 800, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/women/65.jpg" },
  { fullName: "Samuel Adeyemi", specialization: "Neurology", qualification: "MBBS, MD, DM (Neurology)", experienceYears: 17, consultationFee: 1500, availability: "ON_LEAVE", imageUrl: "https://randomuser.me/api/portraits/men/75.jpg" },
  { fullName: "Grace Liu", specialization: "Dermatology", qualification: "MBBS, MD (Dermatology)", experienceYears: 7, consultationFee: 900, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/women/68.jpg" },
  { fullName: "Vikram Sethi", specialization: "General medicine", qualification: "MBBS, MD (Medicine)", experienceYears: 20, consultationFee: 600, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/men/52.jpg" },
  { fullName: "Isabel Santos", specialization: "Gynecology", qualification: "MBBS, MS (Obstetrics & Gynecology)", experienceYears: 12, consultationFee: 1100, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/women/21.jpg" },
  { fullName: "Thomas Reid", specialization: "ENT", qualification: "MBBS, MS (ENT)", experienceYears: 6, consultationFee: 700, availability: "AVAILABLE", imageUrl: "https://randomuser.me/api/portraits/men/45.jpg" },
] as const;

const reasons = [
  "Routine check-up",
  "Follow-up consultation",
  "Chest discomfort",
  "Persistent headache",
  "Knee pain after exercise",
  "Skin rash",
  "Fever and cough",
  "Blood pressure review",
  "Prenatal check-up",
  "Ear pain",
  "Vaccination",
  "Lab results discussion",
];

async function main() {
  console.log("Clearing old data...");
  // TRUNCATE ... RESTART IDENTITY makes IDs start again at PAT-0001 / DOC-0001
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Appointment", "Patient", "Doctor" RESTART IDENTITY CASCADE'
  );

  // --- Admin user ---
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-12345";
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: await bcrypt.hash(adminPassword, 10) },
    create: {
      name: "Hospital Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10), // never store the plain password
    },
  });

  // --- Patients ---
  const now = getHospitalNow();
  const createdPatients = [];
  for (const [index, p] of patients.entries()) {
    const slug = p.fullName.toLowerCase().replace(/[^a-z]+/g, ".");
    createdPatients.push(
      await prisma.patient.create({
        data: {
          fullName: p.fullName,
          dateOfBirth: new Date(`${p.dob}T00:00:00.000Z`),
          gender: p.gender,
          phone: `+1 555 010 ${String(1000 + index * 7)}`,
          email: `${slug}@example.com`,
          address: `${12 + index * 3} Maple Street, Springfield`,
          bloodGroup: p.bloodGroup,
          emergencyContactName: `${p.fullName.split(" ")[0]}'s family`,
          emergencyContactPhone: `+1 555 020 ${String(2000 + index * 11)}`,
          // Spread registrations over the last two weeks so "recent" looks real
          registeredAt: new Date(Date.now() - (patients.length - index) * 30 * 60 * 60 * 1000),
        },
      })
    );
  }

  // --- Doctors ---
  const createdDoctors = [];
  for (const [index, d] of doctors.entries()) {
    const slug = d.fullName.toLowerCase().replace(/[^a-z]+/g, ".");
    createdDoctors.push(
      await prisma.doctor.create({
        data: { ...d, phone: `+1 555 030 ${String(3000 + index * 13)}`, email: `dr.${slug}@carespring.example.com` },
      })
    );
  }
  const availableDoctors = createdDoctors.filter((d) => d.availability === "AVAILABLE");

  // --- Appointments: from 6 days ago to 7 days ahead ---
  const todayStart = startOfDay(now);
  const usedSlots = new Set<string>(); // "doctorId|2026-12-17T10:30" -> prevents double booking
  let counter = 0;
  let created = 0;

  for (let dayOffset = -6; dayOffset <= 7; dayOffset++) {
    const day = addDays(todayStart, dayOffset);
    const perDay = dayOffset === 0 ? 6 : 3;

    for (let i = 0; i < perDay; i++) {
      counter++;
      const doctor = availableDoctors[(counter * 3 + i) % availableDoctors.length];
      const patient = createdPatients[(counter * 5 + i) % createdPatients.length];
      const time = TIME_SLOTS[(counter * 4 + i * 5) % TIME_SLOTS.length];
      const when = combineDateAndTime(toDateInputValue(day), time);

      const slotKey = `${doctor.id}|${when.toISOString()}`;
      if (usedSlots.has(slotKey)) continue;
      usedSlots.add(slotKey);

      // Past -> completed (one cancelled). Future -> scheduled (one cancelled).
      let status: "SCHEDULED" | "COMPLETED" | "CANCELLED" = when < now ? "COMPLETED" : "SCHEDULED";
      if (counter % 9 === 0) status = "CANCELLED";

      await prisma.appointment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          appointmentDate: when,
          reason: reasons[counter % reasons.length],
          status,
        },
      });
      created++;
    }
  }

  console.log(`Seeded ${createdPatients.length} patients, ${createdDoctors.length} doctors, ${created} appointments.`);
  console.log(`Admin login: ${adminEmail}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
