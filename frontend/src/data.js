// All site content lives here so it can be tweaked without touching components.
import {
  Atom, Cpu, Cog, Palette, Sigma, Brain, Sprout, Rocket,
  Lightbulb, TrendingUp, Shapes, Trees, Microscope, Leaf, Apple,
  FlaskConical, ClipboardList, Search, Eye, BarChart3, CheckCircle2,
} from "lucide-react";
import youngScientistImage from "./assets/young-scientist-research-workshop.webp";
import SchoolCollegeImage from "./assets/School_College_Collaboration.webp";
import CognitiveImage from "./assets/Cognitive.webp";

export const SITE = {
  name: "La Neuron",
  brand: "La Neuron – STEAM Academy",
  tagline: "Inspiring the next generation of thinkers, makers, and explorers",
  phone: "+48 573 033 220",
  email: "admin@laneuron.org",
  location: "Kraków",
  venue: "ul. Śniadeckich 3, Kraków, Poland",
    social: { facebook: "https://www.facebook.com/profile.php?id=61590731642982", instagram: "https://www.instagram.com/laneuron", linkedin: "https://www.linkedin.com/company/laneuron" },
};

export const NAV = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "What is STEAM?", path: "/what-is-steam" },
  { label: "Why STEAM?", path: "/why-steam" },
  { label: "Programmes", path: "/programmes" },
  { label: "Thematic Workshop", path: "/Thematic Workshop" },
  { label: "FAQ", path: "/faq" },
];

export const HERO = {
  badge: "Ages 3–14 • Kraków, Poland",
  headline: "Real-World Science for Young Minds",
  sub: "We believe every child is a natural scientist. We give children aged 3–14 the tools, the method, and the wonder to investigate the world around them through hands-on STEAM education.",
  english: "At La Neuron, every session is conducted entirely in English, with minimal Polish support available where necessary. Through hands-on STEAM experiences, children naturally develop the ability to think, question, create, and communicate in English building confidence while staying fully immersed in an English speaking environment.",
  key: "This is not just fun with science materials. Every session follows a proper scientific investigation — hypothesis, experiment, observation, results, and conclusion.",
  image:
    "https://images.pexels.com/photos/8471975/pexels-photo-8471975.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  stats: [
    { value: "3–14", label: "Age range" },
    { value: "Max 10", label: "Per group" },
    { value: "5", label: "STEAM disciplines" },
  ],
};

export const EDUCATOR = {
  name: "Dr. Priyadarshini Gouthaman",
  role: "PhD Cognitive Scientist & Certified Neuroscience Coach",
  intro:
    "I hold a PhD in Human Anatomy specialised in Cognitive Science — spanning behaviour, memory, and the architecture of thought — I have devoted my career to unravelling how young minds learn, explore, and make the world their own.",
  philosophyTitle: "My teaching philosophy",
  philosophy:
    "I combine deep scientific knowledge with an understanding of how children's brains actually work. Every session I design is grounded in cognitive science — so children don't just do science, they remember it, understand it, and own it.",
  background: [
    "Former Anatomist at a reputed Medical University",
    "Academic Advisor for a digital educational platform",
    "Secondary Science Educator at an International School in Poland",
    "Certified Neuroscience Coach",
    "Cognitive Specialist supporting children with learning differences, memory challenges, ADHD, dyslexia, and SEN",
    "Experience in exam preparation, revision strategies, handwriting, and cognitive development",
  ],
  highlight:
    "One of the most rewarding parts of my journey is training young children to conduct real research — guiding them to present their work at Jagiellonian University and publish their findings in reputed journals.",
};

export const STEAM = [
  {
    key: "S", word: "Science", icon: Atom, color: "#3B82F6", bg: "#DBEAFE",
    text: "The study of the natural world through observation, questioning, and experimentation. Children learn to ask \"why\" and \"how\" and to design investigations to find answers.",
  },
  {
    key: "T", word: "Technology", icon: Cpu, color: "#10B981", bg: "#D1FAE5",
    text: "Understanding and using tools — from simple instruments like rulers and microscopes to digital tools and basic machines. Technology is about solving problems with what we have.",
  },
  {
    key: "E", word: "Engineering", icon: Cog, color: "#F97316", bg: "#FFEDD5",
    text: "Designing, building, testing, and improving. Engineering teaches children to think in systems — to plan, fail, learn, and try again.",
  },
  {
    key: "A", word: "Art", icon: Palette, color: "#A855F7", bg: "#F3E8FF",
    text: "Creativity, expression, and design thinking. The \"A\" reminds us that science needs imagination. Scientific illustration, data visualisation, and design are all part of this.",
  },
  {
    key: "M", word: "Mathematics", icon: Sigma, color: "#F59E0B", bg: "#FEF3C7",
    text: "The language of science. Counting, measuring, analysing data, identifying patterns, and making predictions are mathematical skills that underpin every other STEAM discipline.",
  },
];

export const WHY = [
  { icon: Brain, color: "#3B82F6", title: "Critical Thinking", text: "STEAM teaches children to question, hypothesise, test, and draw conclusions based on evidence. These thinking skills transfer to every subject and every life decision." },
  { icon: Sprout, color: "#10B981", title: "Growth Mindset", text: "A wrong hypothesis is not failure — it is data. Children learn that effort, iteration, and curiosity matter more than being right the first time." },
  { icon: Rocket, color: "#f16400", title: "Future Readiness", text: "Most of the fastest-growing careers require STEAM literacy. Early exposure dramatically increases a child's confidence, interest, and aspiration." },
  { icon: Shapes, color: "#7cc300", title: "Creativity & Logic", text: "STEAM bridges the arts and sciences — proving that being creative and being analytical are not opposites. The best thinkers use both." },
  { icon: Lightbulb, color: "#8B5CF6", title: "Brain-Compatible Learning", text: "Learning through investigation, movement, and hands-on discovery is how children's brains are wired to absorb and retain knowledge." },
  { icon: Trees, color: "#c700ea", title: "Real-World Connection", text: "STEAM is not confined to a classroom. Children discover that science happens everywhere — in parks, gardens, kitchens, and the sky above them." },
];

export const METHOD = [
  { n: 1, icon: Lightbulb, title: "Hypothesis", text: "Children form their own prediction before the experiment begins.", color: "#3B82F6" },
  { n: 2, icon: ClipboardList, title: "Materials & Methods", text: "Children identify and prepare what they need.", color: "#10B981" },
  { n: 3, icon: FlaskConical, title: "Investigation", text: "Hands-on experiment, including outdoor activities where relevant.", color: "#F97316" },
  { n: 4, icon: Eye, title: "Observation", text: "Children record what they see, measure, and notice.", color: "#b0f833" },
  { n: 5, icon: BarChart3, title: "Results", text: "Data is collected, counted, and compared.", color: "#8B5CF6" },
  { n: 6, icon: CheckCircle2, title: "Conclusion", text: "Children evaluate whether their hypothesis was supported and explain why.", color: "#FB7185" },
];

export const RECEIVE = [
  { text: "Personalised science investigation worksheet for every session" },
  { text: "Step-by-step guided recording sheets" },
  { text: "Science project final outcomes to take home" },
  { text: "The science behind the experiment explained clearly" },
  { text: "Skill Badges and Certificate of Achievement",
    style: {
      animation: "glowBlink 2s ease-in-out infinite",
      borderRadius: "5px",
      padding: "3px 10px",
    },
  },
];

export const AGE_GROUPS = [
  {
    title: "Little Discoverers", ages: "Ages 3–5", color: "#F59E0B",
    points: ["Hands-on experiments: sink or float, magnets and colour mixing", "First scientist tools: magnifying glasses, pipettes and funnels", "Building towers, bridges and rolling tracks", "Early maths through sorting, counting, patterns and shapes", "Nature art: leaf prints, textures and light-and-shadow play"],
  },
  {
    title: "Young Explorers", ages: "Ages 6–10", color: "#10B981",
    points: ["Guided experiments that answer “What happens if…?” questions", "Real tools — rulers, timers, thermometers — to measure and record results", "Design-and-build challenges: balloon cars, catapults and simple machines", "Outdoor field science: plants, insects, soil and weather", "Science journals with drawings, labels and diagrams"],
  },
  {
    title: "Junior Scientists", ages: "Ages 11–14", color: "#3B82F6",
    points: ["Full investigations: hypothesis, variables, fair testing and conclusions", "Collecting and analysing data with tables, graphs and averages", "Engineering design cycle: plan, prototype, test and improve", "Coding and electronics projects linking science to real technology", "Presenting findings through posters, models and short talks"],
  },
];

export const PROGRAMMES = [
  {
    tag: "Regular",
    id: "cyclic",
    title: "Cyclic STEAM Workshops",
    color: "#0F8A78", tint: "#E7FAF6",
    link: "cyclic-steam-workshops",
    text:
      "A weekly after-school workshop for children aged 3–14. Each session combines several STEAM fields at once — children predict, build, test and work things out for themselves, rather than following a set of ready-made steps.",
    image:
      "https://images.pexels.com/photos/7869034/pexels-photo-7869034.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    tag: "Upcoming",
    title: "STEAM Thematic Workshop 2026",
    color: "#D65D16", tint: "#FFF1E7",
    link: "thematic-workshops",
    text:
      "An intensive themed workshop running through summer 2026. Each day has a dedicated theme with 3 hours of guided scientific investigation, indoors and outdoors. See the Thematic Workshop section below for full details.",
    image:
      "https://images.pexels.com/photos/8471975/pexels-photo-8471975.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  // ✅ NEW: Young Scientist Research Workshop
  {
    tag: "Regular",
    title: "Young Scientist Research Workshop",
    color: "#1B2A63", tint: "#E7EBF7",
    link: "research-workshop",
    text:
      "A dedicated pathway for young scientists to design real research projects, create scientific posters and presentations, and build a growing portfolio of academic work that can be shared in universities and schools.",
    image: youngScientistImage,
  },
  {
    tag: "For Schools & Colleges",
    title: "School & College Collaboration",
    color: "#7C3AED", tint: "#F5EEFF",
    link: "school-college-collaboration",
    text:
      "Tailored, hands-on STEAM workshops and project series for schools and colleges—designed around your learners, curriculum, timetable, and wider educational goals.",
    image: SchoolCollegeImage,
  },
  {
    tag: "One-to-one",
    title: "Cognitive Support Sessions",
    color: "#BE185D", tint: "#FFF1F6",
    text:
      "Individual sessions for children who need support with memory, learning strategies, exam preparation, handwriting, or cognitive challenges such as ADHD, dyslexia, or other learning differences. Delivered by a certified Neuroscience Coach.",
    image: CognitiveImage,
  },
];

export const WORKSHOP_DAYS = [
  {
    day: "Monday", lab: "Wonder Lab", tagline: "Chemical Reactions", icon: FlaskConical, color: "#3B82F6",
    text: "Hands-on chemistry! Children spark fizz, effervescence, and colour-changing reactions themselves — observing every change closely and recording their discoveries just like real scientists.",
  },
  {
    day: "Tuesday", lab: "Build Lab", tagline: "Engineering & Making", icon: Cog, color: "#F97316",
    text: "A day of design challenges. Children design and build simple machines, then test and improve their own creations — learning to plan, fail, iterate, and engineer real solutions.",
  },
  {
    day: "Wednesday", lab: "Bio Lab", tagline: "Living Being", icon: Microscope, color: "#A855F7",
    text: "Exploring the living world — animals, human body systems, and anatomy. Children collect specimens themselves and examine them under the microscope to see biology up close.",
  },
  {
    day: "Thursday", lab: "Planet Lab", tagline: "Plants & Environment", icon: Leaf, color: "#22C55E",
    text: "All about plants and our planet. Children study plant structures under the microscope and explore popular 'go-green' techniques — connecting science with caring for the environment.",
  },
  {
    day: "Friday", lab: "Food Lab + Showcase", tagline: "Food Science & Celebration", icon: Apple, color: "#FB7185",
    text: "Morning: the science in the food we eat — health, lifestyle, and how food affects our body systems, through fun activities. Finale: in the last 30 minutes each child presents a favourite discovery from the week, shares results, and celebrates. Parents are warmly invited to this closing session.",
  },
];

export const WORKSHOP_FACTS = [
  { label: "Start date", value: "6 July 2026" },
  { label: "End date", value: "End of August 2026" },
  { label: "Duration", value: "3 hours / day" },
  { label: "Daily timing", value: "9:00 AM – 12:00 PM" },
  { label: "Days", value: "Monday to Friday" },
  { label: "Group size", value: "Max 10 children" },
  { label: "Location", value: "Kraków" },
  { label: "Language", value: "English" },
];

export const WEEKS = [
  "Week 1", "Week 2", "Week 3", "Week 4",
  "Week 5", "Week 6", "Week 7", "Week 8", "Multiple weeks",
];

export const PROGRAMME_OPTIONS = [
  "Full week workshop",
  "Multi-week bundle",
  "Single day",
  "Cognitive support session",
  "Not sure yet",
];

export const FAQ = [
  { q: "What ages can attend?", a: "Children aged 3 to 14 are welcome. Sessions are differentiated by age — the youngest (3–5) learn through play, stories and the senses; younger children (6–10) follow a guided, hands-on approach; and older children (11–14) complete full scientific investigations." },
  { q: "What language are sessions delivered in?", a: "Sessions are in English, making this ideal for children at international schools or bilingual families in Kraków." },
  { q: "What should my child bring?", a: "All science materials, worksheets, and equipment are provided. Children should bring comfortable clothes for outdoor activities, a water bottle, and a packed snack. An apron is provided for experiments." },
  { q: "What does an outdoor session involve?", a: "On nature days and some other days, children go outside to the area near the venue to collect natural samples — leaves, soil, rocks, insects — which become the subjects of their investigation. All outdoor time is fully supervised." },
  { q: "Is this suitable for children with learning differences?", a: "Yes. The educator holds a Neuroscience Coaching Certificate and has extensive experience supporting children with ADHD, dyslexia, SEN, memory challenges, and other cognitive differences. Please mention any requirements at registration." },
  { q: "Can siblings attend together?", a: "Yes. Siblings within the 3–14 age range are welcome in the same week. A sibling discount is available — mention this when registering." },
  { q: "What will my child bring home?", a: "Every child takes home a personalised science investigation notebook containing all their worksheets, hypotheses, results, and conclusions. Full-week participants also receive a completion certificate." },
  { q: "What is the cancellation policy?", a: "Full refund with more than 7 days' notice before the workshop week. Cancellations within 7 days can be transferred to another available week. Contact us directly for urgent situations." },
  { q: "Does my child need to speak English already?", a: "No. Sessions are run in English, but children who are still learning English are welcome. Instructions are simple and visual, children work hands-on with real materials, and there is light support in Polish when a child needs it. Many families choose La Neuron so their child builds English naturally while doing science." },
  { q: "How much do the workshops cost?", a: "Fees depend on the workshop and the age group, so we share them when you enquire. Send an enquiry through the form on our website and we will reply with the available groups, times and fees." },
  { q: "Can parents stay during sessions for 3–5-year-olds?", a: "Yes. Sessions for 3–5-year-olds last 90 minutes, and parents are welcome to stay if they or their child prefer. For older groups, children usually take part on their own." },
];
