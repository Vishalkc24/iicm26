/* IICM '26 — schedule data
   Times are 24h decimals: 14 = 2:00 PM, end is exclusive.
   type: "event" | "rehearsal" (stage marking / sound check)
   flags: "tbc" (venue to be confirmed), "confirm" (needs confirmation) */

window.IICM = {
  categories: {
    music:   { label: "Music",              icon: "music",         color: "#7c3aed" },
    dance:   { label: "Dance & Fashion",    icon: "footprints",    color: "#db2777" },
    theatre: { label: "Theatre",            icon: "drama",         color: "#b45309" },
    lit:     { label: "Literary & Quizzing",icon: "book-open",     color: "#0369a1" },
    art:     { label: "Visual Arts",        icon: "palette",       color: "#0f766e" },
    film:    { label: "Film & Media",       icon: "clapperboard",  color: "#be123c" },
    other:   { label: "Other",              icon: "sparkles",      color: "#475569" }
  },

  days: [
    { id: "d1", date: "2026-12-20", dow: "Sunday",    label: "Day 1" },
    { id: "d2", date: "2026-12-21", dow: "Monday",    label: "Day 2" },
    { id: "d3", date: "2026-12-22", dow: "Tuesday",   label: "Day 3" },
    { id: "d4", date: "2026-12-23", dow: "Wednesday", label: "Day 4", note: "Closing day" }
  ],

  /* Events that run across several days */
  multiDay: [
    { title: "Wall Painting", icon: "brush",  cat: "art",
      when: "20 Dec, 2:00 PM  →  23 Dec, 8:00 AM" },
    { title: "Photography",   icon: "camera", cat: "art",
      when: "Starts on Day 1 and continues through Day 4 (closing day)", venue: "Small hall" }
  ],

  events: [
    /* ---------- Day 1 · Sunday 20 Dec ---------- */
    { day: "d1", s: 9,  e: 12, title: "Quiz",                    cat: "lit",     icon: "brain",     venue: "Big hall" },
    { day: "d1", s: 9,  e: 15, title: "Synchro — marking",       cat: "dance",   icon: "footprints",venue: "JNT", type: "rehearsal" },
    { day: "d1", s: 9,  e: 14, title: "Live Sketching",          cat: "art",     icon: "pen-tool",  venue: "Venue TBC", flags: ["tbc"] },
    { day: "d1", s: 9,  e: 14, title: "Online Short Film Screening", cat: "film",icon: "film",      venue: "Seminar hall" },
    { day: "d1", s: 12, e: 14, title: "Sound check — BoB",       cat: "music",   icon: "mic",       venue: "", type: "rehearsal" },
    { day: "d1", s: 14, e: 21, title: "BoB",                     cat: "music",   icon: "guitar",    venue: "KV" },
    { day: "d1", s: 15, e: 18, title: "Stageplay — marking",     cat: "theatre", icon: "drama",     venue: "Big hall", type: "rehearsal" },
    { day: "d1", s: 17, e: 19, title: "Western Solo",            cat: "music",   icon: "mic-vocal", venue: "SDA" },
    { day: "d1", s: 18, e: 21, title: "Group Dance — marking",   cat: "dance",   icon: "users",     venue: "", type: "rehearsal" },

    /* ---------- Day 2 · Monday 21 Dec ---------- */
    { day: "d2", s: 9,  e: 12, title: "Quiz",                    cat: "lit",     icon: "brain",     venue: "Big hall" },
    { day: "d2", s: 9,  e: 12, title: "Monodrama — marking",     cat: "theatre", icon: "drama",     venue: "SDA", type: "rehearsal" },
    { day: "d2", s: 9,  e: 14, title: "Debate",                  cat: "lit",     icon: "message-square-text", venue: "Big hall" },
    { day: "d2", s: 9,  e: 14, title: "Online Short Film Screening", cat: "film",icon: "film",      venue: "Seminar hall" },
    { day: "d2", s: 10, e: 15, title: "Runway",                  cat: "dance",   icon: "shirt",     venue: "JNT" },
    { day: "d2", s: 11, e: 13, title: "Canvas Painting",         cat: "art",     icon: "palette",   venue: "" },
    { day: "d2", s: 14, e: 18, title: "Monodrama",               cat: "theatre", icon: "drama",     venue: "SDA" },
    { day: "d2", s: 15, e: 19, title: "Western Instrumental",    cat: "music",   icon: "guitar",    venue: "JNT" },
    { day: "d2", s: 18, e: 21, title: "Poetry",                  cat: "lit",     icon: "feather",   venue: "Small hall" },
    { day: "d2", s: 18, e: 21, title: "Lawyer's Up",             cat: "lit",     icon: "scale",     venue: "Big hall" },
    { day: "d2", s: 18, e: 21, title: "Dance Battle",            cat: "dance",   icon: "swords",    venue: "Parking" },
    { day: "d2", s: 20, e: 21, title: "Stageplay — marking",     cat: "theatre", icon: "drama",     venue: "", type: "rehearsal" },

    /* ---------- Day 3 · Tuesday 22 Dec ---------- */
    { day: "d3", s: 9,  e: 13, title: "Debate — Finals",         cat: "lit",     icon: "message-square-text", venue: "" },
    { day: "d3", s: 9,  e: 11, title: "Classical Solo — marking",cat: "dance",   icon: "footprints",venue: "JNT", type: "rehearsal" },
    { day: "d3", s: 9,  e: 21, title: "Mehfil",                  cat: "music",   icon: "music-2",   venue: "SDA", allDay: true },
    { day: "d3", s: 9,  e: 14, title: "Online Short Film Screening", cat: "film",icon: "film",      venue: "Seminar hall" },
    { day: "d3", s: 11, e: 21, title: "Stageplay",               cat: "theatre", icon: "drama",     venue: "JNT" },
    { day: "d3", s: 14, e: 17, title: "Block n Tackle",          cat: "other",   icon: "puzzle",    venue: "Big hall" },
    { day: "d3", s: 18, e: 20, title: "Comic Strip",             cat: "art",     icon: "image",     venue: "" },
    { day: "d3", s: 18, e: 21, title: "JAM",                     cat: "lit",     icon: "mic",       venue: "Big hall" },

    /* ---------- Day 4 · Wednesday 23 Dec (closing) ---------- */
    { day: "d4", s: 9,  e: 12, title: "Vocal Duet",              cat: "music",   icon: "mic-vocal", venue: "SDA" },
    { day: "d4", s: 9,  e: 12, title: "Group Dance",             cat: "dance",   icon: "users",     venue: "JNT" },
    { day: "d4", s: 9,  e: 12, title: "51 Hours",                cat: "film",    icon: "video",     venue: "Big hall / bigger seminar hall", flags: ["confirm"] },
    { day: "d4", s: 12, e: 15, title: "Short Story",             cat: "lit",     icon: "book-open", venue: "" },
    { day: "d4", s: 13, e: 16, title: "Classical Solo",          cat: "dance",   icon: "footprints",venue: "JNT" },
    { day: "d4", s: 13, e: 16, title: "Photography",             cat: "art",     icon: "camera",    venue: "Small hall" },
    { day: "d4", s: 13, e: 15, title: "Contour",                 cat: "art",     icon: "pen-tool",  venue: "JNT corridor" }
  ]
};
