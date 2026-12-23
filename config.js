/**
 * ============================================================
 *  KOMAL & IAHITAV — WEDDING INVITATION CONFIGURATION
 * ============================================================
 *  Edit any text or link below and save the file.
 *  Refresh your browser (or Live Server in VS Code) to preview!
 */

window.WEDDING_CONFIG = {
  // Couple Details
  bride: {
    firstName: "Komal",
    lastName: "",           // Optional — leave blank or add surname
    subtitle: "The Bride",  // e.g. "Daughter of Mrs. & Mr. ..."
    initial: "K"
  },
  groom: {
    firstName: "Iahitav",
    lastName: "",           // Optional — leave blank or add surname
    subtitle: "The Groom",  // e.g. "Son of Mrs. & Mr. ..."
    initial: "I"
  },

  // Sacred Blessings (Hindi)
  openingBlessing: "शुभ विवाह",
  heroBlessing: "॥ श्री गणेशाय नमः ॥",

  // Wedding Date (Accurate Calendar Calculation)
  date: {
    year: 2027,
    monthIndex: 0,          // 0 = January, 1 = February, ..., 11 = December
    monthName: "January",
    day: 21,
    weekday: "Thursday",
    display: "21 January 2027",
    fullDisplay: "Thursday 21 January",
    timeDisplay: "Evening Celebration", // Optional ceremony time note
    // Used for Countdown & Calendar (.ics) export
    isoStart: "2027-01-21T17:00:00+05:30",
    isoEnd: "2027-01-21T23:30:00+05:30"
  },

  // Wedding Venue & Google Maps Link
  venue: {
    name: "Evaya Resort",
    tagline: "Join us amidst warmth, florals & timeless celebration",
    mapsUrl: "https://maps.app.goo.gl/dU4oRgLRkdtnW5fC8?g_st=aw"
  },

  // Formal Invitation Card Message
  invitation: {
    greeting: "Dear family and friends,",
    body: "Come celebrate a magical day with us. We'd love your blessings as we take our seven steps together.",
    closingLead: "With love,",
    closingFrom: "Both our families"
  },

  // Background Music Settings
  // By default, plays a gentle synthesized ambient harp/tanpura melody (works offline!).
  // To use your own MP3 song, put it in "assets/audio/wedding-song.mp3" and set audioSrc below.
  music: {
    enabledByDefault: true,
    audioSrc: "" // Example: "assets/audio/wedding-song.mp3"
  }
};
