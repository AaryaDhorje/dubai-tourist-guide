export type InfoSection = {
  id: string;
  title: string;
  icon: string;
  blurb: string;
  items: { label: string; detail: string }[];
};

export const MONTHS = [
  { month: "January", highC: 24, lowC: 14, verdict: "peak", note: "Coolest month. Perfect for desert, beaches and walking. Book everything early." },
  { month: "February", highC: 26, lowC: 15, verdict: "peak", note: "Ideal weather. Miracle Garden and Global Village both in full season." },
  { month: "March", highC: 29, lowC: 18, verdict: "peak", note: "Warm but very comfortable. Great last month for outdoor days." },
  { month: "April", highC: 33, lowC: 21, verdict: "good", note: "Heat building. Do outdoor sights before 11:00 and after 17:00." },
  { month: "May", highC: 38, lowC: 25, verdict: "hot", note: "Genuinely hot. Beaches at sunrise, malls and museums midday." },
  { month: "June", highC: 40, lowC: 28, verdict: "avoid", note: "Very hot and humid. Indoor-only itineraries; hotel rates at their lowest." },
  { month: "July", highC: 41, lowC: 30, verdict: "avoid", note: "Peak heat. Dubai Summer Surprises brings big retail discounts." },
  { month: "August", highC: 41, lowC: 30, verdict: "avoid", note: "Hot and very humid. Best value on hotels, worst on comfort." },
  { month: "September", highC: 38, lowC: 27, verdict: "hot", note: "Still hot, but the sea is warm and prices stay low." },
  { month: "October", highC: 35, lowC: 24, verdict: "good", note: "Turning pleasant late in the month. Global Village season opens." },
  { month: "November", highC: 30, lowC: 19, verdict: "peak", note: "Excellent. Miracle Garden opens; desert nights get cool." },
  { month: "December", highC: 26, lowC: 16, verdict: "peak", note: "Beautiful weather, biggest crowds and highest prices around New Year." },
] as const;

export const VERDICT_STYLE: Record<
  (typeof MONTHS)[number]["verdict"],
  { label: string; className: string }
> = {
  peak: { label: "Best time", className: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30" },
  good: { label: "Good", className: "bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-sky-500/30" },
  hot: { label: "Hot", className: "bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/30" },
  avoid: { label: "Very hot", className: "bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/30" },
};

export const INFO_SECTIONS: InfoSection[] = [
  {
    id: "transport",
    title: "Getting around",
    icon: "🚇",
    blurb:
      "Dubai is long and thin along one coast road. The metro covers the tourist spine; everything else is a short taxi.",
    items: [
      {
        label: "Metro",
        detail:
          "Two lines. The Red Line runs from the airport through Deira, Downtown, Marina and out to Expo City — it links most major sights. Trains are driverless, air-conditioned, and have a women-and-children carriage plus a paid Gold Class carriage.",
      },
      {
        label: "Nol card",
        detail:
          "Buy a Silver Nol card at any station and top it up; it works on metro, tram, bus and the water bus. Single journeys are roughly AED 3–8 by zone. A day pass is worth it from about three rides.",
      },
      {
        label: "Taxis",
        detail:
          "Cream-coloured RTA taxis are metered, plentiful and cheap by international standards — roughly AED 12 to start and AED 2 per km. Careem and Uber both work well and let you avoid explaining directions.",
      },
      {
        label: "Tram & monorail",
        detail:
          "The Dubai Tram loops through Marina and JBR and connects to the Red Line. The Palm Monorail runs from Gateway Station to Atlantis — a scenic ride, but Nol cards are not accepted on it.",
      },
      {
        label: "Abras & water buses",
        detail:
          "Wooden abras cross Dubai Creek for AED 1 and are the cheapest sightseeing in the city. Air-conditioned water buses and water taxis also serve the creek, canal and Marina.",
      },
      {
        label: "Walking",
        detail:
          "Districts like Downtown, Marina, JBR and Al Fahidi are very walkable. Walking between districts is not — distances are large and there is little shade. Plan around the metro plus short taxis.",
      },
      {
        label: "From the airport",
        detail:
          "DXB Terminals 1 and 3 sit directly on the Red Line. A taxi to Downtown is roughly AED 60–90 and takes 15–25 minutes; Marina is about AED 90–130.",
      },
    ],
  },
  {
    id: "money",
    title: "Money & costs",
    icon: "💳",
    blurb: "The dirham is pegged to the US dollar, so rates barely move. Cards work almost everywhere.",
    items: [
      {
        label: "Currency",
        detail:
          "UAE dirham (AED), pegged at about 3.67 to 1 US dollar. Notes come in 5, 10, 20, 50, 100, 200, 500 and 1,000.",
      },
      {
        label: "Cards vs cash",
        detail:
          "Cards are accepted nearly everywhere including taxis. Keep AED 100–200 in cash for abras, souk stalls, small cafés and tips.",
      },
      {
        label: "Daily budget",
        detail:
          "Backpacking on metro, souks and street food: AED 200–350 per person per day. Mid-range with a paid attraction and a sit-down dinner: AED 500–900. Luxury with fine dining and premium tours: AED 1,500+.",
      },
      {
        label: "Tipping",
        detail:
          "Not obligatory. Around 10% in restaurants if service isn't included, a few dirhams for hotel porters, and rounding up for taxis is normal.",
      },
      {
        label: "Tourist VAT refund",
        detail:
          "5% VAT applies and visitors can reclaim it on eligible purchases at the airport. Ask for a tax-free tag at the till and validate before check-in.",
      },
      {
        label: "Alcohol",
        detail:
          "Sold in licensed hotels, restaurants and bars, at high prices. Drinking in public or being drunk in public is an offence.",
      },
    ],
  },
  {
    id: "etiquette",
    title: "Etiquette & local law",
    icon: "🤝",
    blurb:
      "Dubai is relaxed with visitors, but a handful of rules are worth knowing before you land rather than after.",
    items: [
      {
        label: "Dress",
        detail:
          "Anything goes on beaches and at pools, and malls are casual. Cover shoulders and knees in mosques, souks, government buildings and older neighbourhoods. Swimwear stays at the beach.",
      },
      {
        label: "Public behaviour",
        detail:
          "Holding hands is fine; kissing in public is not. Swearing, rude gestures and public arguments can carry real penalties.",
      },
      {
        label: "Photography",
        detail:
          "Don't photograph people — especially local women — without permission. Government buildings, military sites, ports and airports are off limits.",
      },
      {
        label: "Ramadan",
        detail:
          "During daylight hours in Ramadan, avoid eating, drinking or smoking in public. Many restaurants close or screen off until sunset, then iftar becomes the best meal of the year to be invited to.",
      },
      {
        label: "Medication",
        detail:
          "Some common painkillers, sleep aids and codeine-based drugs are controlled in the UAE. Carry prescriptions and check the official list before travelling.",
      },
      {
        label: "Zero tolerance",
        detail:
          "Drugs and drink-driving carry severe penalties with no leniency for tourists. Vaping is legal; smoking is banned in most indoor public spaces.",
      },
      {
        label: "Weekend",
        detail:
          "The working week is Monday to Friday, with Friday afternoon prayers meaning some places open late. Saturday and Sunday are the weekend, and Friday evening is the busiest going-out night.",
      },
    ],
  },
  {
    id: "practical",
    title: "Practical essentials",
    icon: "🧭",
    blurb: "Small things that make a Dubai trip smoother.",
    items: [
      {
        label: "Emergency numbers",
        detail: "Police 999 · Ambulance 998 · Fire 997 · Non-emergency police 901 · Coastguard 996.",
      },
      {
        label: "Language",
        detail:
          "Arabic is official, but English is the working language of daily life. Useful words: shukran (thank you), marhaba (hello), yalla (let's go), khalas (enough / done), inshallah (God willing).",
      },
      {
        label: "Visas",
        detail:
          "Many nationalities get a free visa on arrival for 30–90 days; others need to apply in advance. Rules change — check the official ICP or GDRFA guidance for your passport before booking.",
      },
      {
        label: "SIM & connectivity",
        detail:
          "Etisalat (e&) and du sell tourist SIMs at the airport with generous data. Free WiFi is widespread. Note that WhatsApp and FaceTime voice/video calling are restricted on local networks — an eSIM or VPN avoids the problem.",
      },
      {
        label: "Water & heat",
        detail:
          "Tap water is safe but most people drink bottled. Carry water constantly from April to October, and treat 11:00–16:00 as indoor time in summer.",
      },
      {
        label: "Plugs & power",
        detail: "UK-style three-pin Type G sockets, 220–240 V.",
      },
      {
        label: "Time zone",
        detail: "GMT+4, with no daylight saving.",
      },
    ],
  },
];

export const FREE_THINGS = [
  "The Dubai Fountain shows every 30 minutes after dark",
  "Abra across Dubai Creek for AED 1",
  "Al Fahidi's wind-tower lanes and the Gold and Spice Souks",
  "JBR, Kite Beach and Palm West Beach — all free public sand",
  "Dubai Water Canal waterfall walk at night",
  "Flamingos at Ras Al Khor Wildlife Sanctuary",
  "The Palm Jumeirah boardwalk at sunset",
  "Ibn Battuta Mall's painted Persian and Chinese courts",
  "Alserkal Avenue's gallery openings in Al Quoz",
  "Al Seef and Souk Madinat Jumeirah promenades",
];
