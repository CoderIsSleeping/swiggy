import type { Campus } from "./types";

/** A fictional campus so the demo feels concrete without naming a real college. */
export const CAMPUS: Campus = {
  id: "north-campus",
  name: "North Campus",
  city: "Bengaluru",
  students: 12000,
  venues: [
    { id: "v-main-audi", name: "Main Auditorium", kind: "auditorium", capacity: 900 },
    { id: "v-open-air", name: "Open Air Theatre", kind: "ground", capacity: 1500 },
    { id: "v-sports", name: "Sports Complex", kind: "ground", capacity: 600 },
    { id: "v-seminar", name: "Seminar Hall B", kind: "academic", capacity: 180 },
    { id: "v-cse-block", name: "CSE Block Lobby", kind: "academic", capacity: 250 },
    { id: "v-hostel-a", name: "Hostel Block A", kind: "hostel", capacity: 400 },
    { id: "v-hostel-c", name: "Hostel Block C", kind: "hostel", capacity: 350 },
    { id: "v-food-court", name: "Food Court", kind: "canteen", capacity: 300 },
  ],
  clubs: [
    "Robotics Club",
    "Coding Club",
    "Dance Society",
    "Music Club",
    "Drama Club",
    "E-Cell",
    "Literary Society",
    "Photography Club",
    "NSS",
    "Student Council",
  ],
};
