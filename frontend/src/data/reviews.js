// La Neuron – your own list of reviews for the home page
// -------------------------------------------------------------
// The newest Google reviews (up to 5) are fetched automatically from
// /api/reviews. Everything else lives here: older Google reviews,
// Instagram / Facebook / LinkedIn comments and parent feedback.
//
// HOW TO ADD A REVIEW
//   1. Copy one block { ... }, paste it at the top of the list.
//   2. Change the details. Keep the commas.
//   3. Save, push to GitHub. Done.
//
// FIELDS
//   source  "google" | "instagram" | "facebook" | "linkedin" | "parent"
//   name    the person's name, as they wrote it
//   rating  1–5 (leave out for comments without stars)
//   date    "YYYY-MM-DD" – used to show the newest first ("" if unknown)
//   text    the review, in the language it was written
//   link    where it was originally posted ("" if none)
//   hidden  true = keep it here but don't show it
//
// A Google review that already appears live is skipped automatically
// (same name + source "google"), so it never shows twice.
// Only add reviews that are genuine and that people agreed to share.
// -------------------------------------------------------------

export const OWN_REVIEWS = [
  {
    source: "parent",
    name: "Rohan Mehta",
    rating: 5,
    date: "",
    text: "The sessions feel warm and personal, but also very structured. It is rare to find something this nurturing and this intellectually serious for children.",
    link: "",
  },
  {
    source: "parent",
    name: "Iryna Shevchenko",
    rating: 5,
    date: "",
    text: "I appreciated how meaningful the activities felt. It was not busywork — it was proper learning, with joy, curiosity, and real thought behind it.",
    link: "",
  },
  {
    source: "parent",
    name: "Aneta Kowalska",
    rating: 5,
    date: "",
    text: "La Neuron creates exactly the kind of environment we were hoping for — thoughtful, engaging, and genuinely educational. You can feel the care behind every session.",
    link: "",
    hidden: true, // marked "Parent review" on the old site – set to false if this is real feedback
  },

  // Example – an Instagram comment (copy, fill in, remove the // marks):
  // {
  //   source: "instagram",
  //   name: "Parent name",
  //   date: "2026-12-01",
  //   text: "Comment text",
  //   link: "https://www.instagram.com/p/POST_ID/",
  // },
];
