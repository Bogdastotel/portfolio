export type Project = {
  slug: string;
  name: string;
  company: string;
  role: string;
  period: string;
  platforms: string;
  /** One line for cards and meta descriptions. */
  summary: string;
  overview: string;
  /**
   * The hard part and how you solved it: the section reviewers read most.
   * Two or three sentences each; the case study hides it while unset.
   */
  story?: { challenge: string; approach: string };
  contributions: string[];
  outcomes: { value: string; label: string }[];
  stack: string[];
  links: { label: string; href: string }[];
  /**
   * Paths under /images/projects/<slug>/; a styled placeholder shows while empty.
   * The first one is the phone on the card and in the case study header. `store`
   * marks a panel from the public App Store listing: it brings its own device
   * frame and caption, so the gallery shows it as it is instead of inside a phone.
   */
  screenshots: Screenshot[];
  /** One real App Store review, quoted as written, with a translation when it is not in English. */
  review?: StoreReview;
  /** A wide image for the case study header, for projects (such as web apps) without phone screenshots. */
  cover?: { src: string; alt: string };
  /** Says where the screens come from, when they are not this project's own screenshots or store panels. */
  screensNote?: string;
  /** A logo or brand image for the screen in the 3D world, used when there is no screenshot. */
  logo?: string;
  /** Two colours for the placeholder artwork. */
  tint: [string, string];
  /** Shown as a badge; leave out when the release state is not confirmed. */
  status?: ProjectStatus;
  /** Large card on the home page; the rest go in the compact "More work" list. */
  featured?: boolean;
};

export type ProjectStatus = "Live" | "Production-ready";

/**
 * `store` marks a panel taken from a public store listing; `panel` marks one composed for this site from the app's
 * design. Both already contain a phone, so they are shown without the phone frame.
 */
export type Screenshot = { src: string; alt: string; store?: boolean; panel?: boolean };

export type StoreReview = {
  /** English text shown as the quote. */
  quote: string;
  /** The review as written, when `quote` is a translation. */
  original?: { text: string; language: string };
  author: string;
  /** Stars out of five. */
  rating: number;
  /** Where and when it was posted, for example "German App Store, November 2026". */
  source: string;
  href: string;
};

// Array order is the order on the home page and in the "Next project" chain.
// Copy is limited to what the CV, the code and the public store listings say.
// Lines marked REVIEW are assumptions to confirm.
// App Store ratings, reviews and listing panels were read from the public listings on 2026-11-30.
export const projects: Project[] = [
  {
    slug: "action-network",
    name: "Action Network",
    company: "Better Collective",
    role: "Senior Software Developer",
    period: "2023 – 2026",
    platforms: "iOS, Android",
    summary: "Sports betting companion app used by 10M+ people a month.",
    overview:
      "Action Network gives sports bettors one place to follow odds, scores and their own bets. At 10M+ monthly users, every feature has to stay fast and correct while data changes by the second.",
    story: {
      challenge:
        "Action Network was a mature app on a legacy React Native CLI setup, and it had to move to Expo and React Native's New Architecture while 10M+ people a month kept using it. It also needed consent management and analytics that respect each user's choice, in a product where a slow screen or a wrong number is noticed straight away.",
      approach:
        "I was in charge of embedding OneTrust consent and the analytics that depend on it, and of the rewrite from React Native CLI to Expo on the New Architecture. Alongside that I measured the app and worked through performance improvements using Callstack's React Native optimization guide. When a mission-critical incident needed a cross-team effort, I took ownership of the mobile side, worked with the Paid Media engineering team and shipped the fixes that stabilised the apps.",
    },
    contributions: [
      "Rewrite from legacy React Native CLI to Expo with the New Architecture",
      "OneTrust consent management, embedded in the app",
      "Analytics integration tied to user consent",
      "Performance tracking and improvements, following Callstack's optimization guide",
      "Ownership of the mobile side during a mission-critical, cross-team incident",
      "Features across real-time odds, live scores, expert picks, bet tracking and line-movement alerts",
    ],
    outcomes: [
      { value: "10M+", label: "monthly users" },
      // US App Store: 4.76 average from 40,330 ratings.
      { value: "4.8", label: "on the App Store, from 40K+ ratings" },
    ],
    stack: ["React Native", "Expo", "TypeScript", "OneTrust", "iOS", "Android"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/id1083677479" },
      {
        label: "Recommendation on LinkedIn",
        href: "https://www.linkedin.com/in/nikola-bogdanovic-082752177/details/recommendations/",
      },
    ],
    screenshots: [
      {
        src: "/images/projects/action-network/performance.jpg",
        alt: "Action Network bet tracking: all-time and last-30-day units won, ROI, record and a live win-probability card",
      },
      {
        src: "/images/projects/action-network/store-live-scores.jpg",
        alt: "App Store panel, Follow live scores: an Orlando at New York game with picks, spread and a play tracker",
        store: true,
      },
      {
        src: "/images/projects/action-network/store-odds.jpg",
        alt: "App Store panel, Find the best odds in seconds: spreads for one game compared across sportsbooks",
        store: true,
      },
      {
        src: "/images/projects/action-network/store-money-percentage.jpg",
        alt: "App Store panel, See where the sharp money goes: bet and money percentages for a week of NFL games",
        store: true,
      },
      {
        src: "/images/projects/action-network/store-picks.jpg",
        alt: "App Store panel, Get daily expert picks: pick cards from analysts with their records and a Bet Now button",
        store: true,
      },
    ],
    featured: true,
    tint: ["#0f9d58", "#063a22"],
  },
  {
    slug: "svenska-fans",
    name: "Svenska Fans + news apps",
    company: "Better Collective",
    role: "React Native Developer",
    period: "2023 – 2026",
    platforms: "iOS, Android",
    summary: "A 37% load-time cut, plus sports news apps for two more markets.",
    overview:
      "Svenska Fans is a multi-sport app for the Swedish market. I cut its load time by 37%, and built sports news apps for the Dutch and Polish markets: SoccerNews.nl and Goal.pl.",
    story: {
      challenge:
        "Svenska Fans was a legacy app built on a GraphQL API, and it had to move to a JSON:API backend on a short deadline. The new API renamed some fields, while the app's own variable names had to stay as they were. Ads had to follow the regulations that apply to them, and consent and push notifications had to work across the whole app. SoccerNews.nl and Goal.pl share one sports news template, so a feature added for one brand must not break the other.",
      approach:
        "I replaced the GraphQL layer with JSON:API and React Query, and put a mapper between the API and the app that translates the new field names back to the ones the screens already use, so the screens did not have to change. I wrote the ad scripts each regulation calls for, and set up OneSignal and OneTrust in both their dashboards and the app. On the backend I helped with the Laravel API. I architected and built the news template from scratch on React Native CLI, including the comment, vote and reply sections, and later rewrote it in Expo on the New Architecture. It is structured so brand-specific features can be added without touching what the other brand relies on. I also embedded ads there and used an in-house library to show videos as reels.",
    },
    contributions: [
      "Performance work that cut Svenska Fans load time by 37%",
      "Migration of the legacy app from GraphQL to JSON:API with React Query, behind a field-name mapper",
      "Regulation-specific ad scripts, plus OneSignal and OneTrust in the dashboards and the app",
      "Laravel backend support",
      "SoccerNews.nl and Goal.pl: a multi-brand news template architected and built from scratch on React Native CLI, later rewritten in Expo on the New Architecture",
      "Comment, vote and reply sections for the news apps",
      "Ads and reels-style video in the news apps, using an in-house video library",
    ],
    outcomes: [
      { value: "37%", label: "faster load time" },
      { value: "3", label: "apps across three markets" },
      // Dutch App Store: 4.45 average from 6,064 ratings.
      { value: "4.5", label: "for SoccerNews.nl on the App Store, from 6K+ ratings" },
    ],
    stack: ["React Native", "Expo", "TypeScript", "React Query", "JSON:API", "OneSignal", "OneTrust", "Laravel"],
    links: [
      { label: "Svenska Fans on the App Store", href: "https://apps.apple.com/us/app/svenskafans/id427561174" },
      { label: "SoccerNews.nl on the App Store", href: "https://apps.apple.com/app/id1316409415" },
      { label: "Goal.pl on the App Store", href: "https://apps.apple.com/app/id6670400959" },
    ],
    screenshots: [
      {
        src: "/images/projects/svenska-fans/news-feed.jpg",
        alt: "Svenska Fans news feed: football headlines, a live broadcast banner and tabs for hottest articles and forum threads",
      },
      {
        src: "/images/projects/svenska-fans/soccernews-teams.jpg",
        alt: "SoccerNews.nl team picker: follow clubs like Ajax, PSV and Feyenoord to personalise the news feed",
      },
      {
        src: "/images/projects/svenska-fans/goal-comments.jpg",
        alt: "Goal.pl article comments: readers discuss a football story, with upvotes and replies",
      },
      {
        src: "/images/projects/svenska-fans/store-soccernews.jpg",
        alt: "App Store panel for SoccerNews.nl: the news feed with club filters and match highlights",
        store: true,
      },
      {
        src: "/images/projects/svenska-fans/store-goal.jpg",
        alt: "App Store panel for Goal.pl, Home of Polish football: the news feed with club filters",
        store: true,
      },
    ],
    status: "Live",
    featured: true,
    tint: ["#f2b632", "#3f2c05"],
  },
  {
    slug: "deepdays",
    name: "DeepDays",
    company: "Knguru Studios",
    role: "Tech Lead",
    period: "2025 – 2026",
    platforms: "iOS, Android, API",
    summary: "Car meetup and event app: a garage for your car, event applications, tickets and car voting.",
    overview:
      "DeepDays brings car enthusiasts to meetups and events: each event has its date, location, description and tickets in one place. In the app the car is the profile, and an event is something you apply to with that car. As tech lead I owned the architecture of the mobile app and its backend, and built features across both while leading the team that shipped it.",
    story: {
      challenge:
        "DeepDays already had accounts and events on the web. The app had to put the car at the centre of that: photos and specs, a 3D model on the home screen, an application to take that car to an event, then tickets, a pass, and a QR sticker that opens the right car when someone scans it. Sign-in, share links and sticker scans all land in the same app, including when it is closed and when the link is opened inside a browser that never hands off a universal link. The garage, the application and the ticket describe the same car, so a wrong link or a half-filled profile is obvious straight away.",
      approach:
        "I owned the architecture of the Expo app and the API behind it, and shipped the car, application and ticket flows with a team of four. Sign-in links a phone number to an existing DeepDays account, with email magic links through my.deepdays.de and Apple sign-in beside it. Cold-start links are resolved before the main navigator mounts, and a custom deepdays:// scheme covers in-app browsers where the https link does not open the app. Adding a car sends the photos to a suggest endpoint, so model, modifications and horsepower come back filled in and the owner corrects whatever was off. The 3D car runs as a model-viewer scene in a WebView; on the home screen the page keeps the scroll and turns the model itself. Tickets are paid with Stripe, including Apple Pay and Google Pay, and the same ticket is added to Apple Wallet or Google Wallet. Around that core I built the voting games, cars for sale with saved searches and a buyer chat, the map of events and partner shops, and the app in English, German and Czech. Long lists moved to LegendList, and the Android build shrank with R8 and a trimmed bundle. Alongside the features I kept the architecture calls and the reviews.",
    },
    contributions: [
      "Architecture and feature development for the React Native (Expo) app",
      "REST API design and development with NestJS and Express.js",
      "Architecture decisions, code reviews and mentoring for a team of 4",
      "Car garage: details filled in from photos by AI, and a generated 3D model of the car",
      "Event applications, tickets with time slots, ticket transfer and Apple and Google Wallet passes",
      "Stripe checkout with promo codes, shipped physical tickets and the organiser's currency",
      "Car voting games with a swipe deck and leaderboards",
      "Cars for sale: listings, search with saved searches and a buyer-to-seller chat",
      "Deep links for cars, QR stickers and push notifications, including from a cold start",
      "English, German and Czech, with a script that keeps the translation catalogues in sync",
      "Performance work: lists moved to LegendList, a smaller JS bundle and a smaller Android build",
      "AI-assisted workflows for API scaffolding, test generation and refactors",
    ],
    // Google Play lists 5K+ downloads (read on 2026-11-30).
    outcomes: [
      { value: "5K+", label: "downloads on Google Play" },
      { value: "4", label: "developers led" },
      { value: "3", label: "languages: English, German and Czech" },
    ],
    stack: ["React Native", "Expo", "NestJS", "Express.js", "MongoDB", "Supabase", "Stripe"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/deepdays/id6742156826" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.clubkit.deepdays" },
    ],
    screenshots: [
      {
        src: "/images/projects/deepdays/event.jpg",
        alt: "DeepDays event screen for a car meetup in Italy, with date, location, description and tickets",
      },
      {
        src: "/images/projects/deepdays/store-all-meetups.jpg",
        alt: "App Store panel, in German: every car meetup in one app, above the DeepDays home screen with a featured event",
        store: true,
      },
      {
        src: "/images/projects/deepdays/store-weekly.jpg",
        alt: "App Store panel, in German: updated weekly, with the DeepDays home and calendar tabs",
        store: true,
      },
      {
        src: "/images/projects/deepdays/store-event.jpg",
        alt: "App Store panel, in German: all the details at a glance, above a DeepDays event page with date, place and description",
        store: true,
      },
      {
        src: "/images/projects/deepdays/store-favorites.jpg",
        alt: "App Store panel, in German: save your favourites, with a DeepDays event card and its heart button",
        store: true,
      },
      {
        src: "/images/projects/deepdays/store-onboarding.jpg",
        alt: "App Store panel, in German: no registration needed, above the DeepDays welcome screen for finding car meetups and events",
        store: true,
      },
    ],
    featured: true,
    tint: ["#e2553d", "#3d120b"],
  },
  {
    slug: "scoops",
    name: "Scoops",
    company: "Knguru Studios",
    role: "Tech Lead",
    period: "2025 – 2026",
    platforms: "iOS, Android, Web, API",
    summary: "Recipe app built around chefs, with paid subscriptions to each chef.",
    overview:
      "Scoops is a recipe app where people follow chefs and subscribe to their recipes. It is live on the App Store and Google Play in English and German. I led the mobile app, the API, the admin dashboard and the web pages that open recipes in the app.",
    story: {
      challenge:
        "Scoops was written from scratch, and the architecture of the whole product was mine to decide. The hard part was purchasing: every chef has their own paid subscription, so one person can hold several at once, and what they have paid for has to stay correct and usable offline and in places with no network at all.",
      approach:
        "I architected the Expo app, the Express.js API and the admin dashboard on Firebase and Google Cloud, and built all of the purchasing on RevenueCat, so that access is decided per chef and still holds when the device is offline. I wrote custom scripts so that the purchase grouping for a new chef can be added from the admin dashboard. The iOS app runs at a 99.95% crash-free rate.",
    },
    contributions: [
      "Architecture of the whole product, built from scratch",
      "Expo app with recipes, chefs, collections, search, favourites and a shopping list",
      "Offline access to saved data on the device, including what each subscription unlocks",
      "Per-chef in-app subscriptions, built entirely on RevenueCat",
      "Custom scripts that let a new chef's purchase grouping be added from the admin dashboard",
      "Express.js API with Drizzle ORM on Postgres",
      "Automatic translation of recipes, ingredients and steps with the Claude API",
      "Admin dashboard for recipes, chefs, ingredients and blog posts",
      "Next.js site with links that open a recipe in the app",
    ],
    outcomes: [{ value: "99.95%", label: "crash-free on iOS" }],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Express.js",
      "Firebase",
      "Google Cloud",
      "PostgreSQL",
      "RevenueCat",
      "Next.js",
    ],
    links: [
      { label: "App Store", href: "https://apps.apple.com/us/app/scoops/id6760790355" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.knguru.scoops.app" },
    ],
    screenshots: [
      {
        src: "/images/projects/scoops/explore-chefs.jpg",
        alt: "Scoops Explore chefs screen: chef cards with a Subscribe button and their latest recipes, rating and cooking time",
      },
      {
        src: "/images/projects/scoops/store-follow-chefs.jpg",
        alt: "App Store panel, Follow your favourite chefs: latest recipes and community favourites with ratings and cooking times",
        store: true,
      },
      {
        src: "/images/projects/scoops/store-recipe.jpg",
        alt: "App Store panel, See their recipes and ingredients: a red cabbage salad recipe with its rating and time",
        store: true,
      },
      {
        src: "/images/projects/scoops/store-filters.jpg",
        alt: "App Store panel, Filter and find the perfect meal: filters for meal type, time required and diet",
        store: true,
      },
    ],
    review: {
      quote: "Love the app!!!!",
      original: { text: "Liebe die App!!!!", language: "German" },
      author: "wheeennniii",
      rating: 5,
      source: "German App Store, November 2026",
      href: "https://apps.apple.com/de/app/scoops/id6760790355?see-all=reviews",
    },
    status: "Live",
    featured: true,
    tint: ["#ff7a59", "#45160a"],
  },
  {
    slug: "brava",
    name: "Brava",
    company: "Knguru Studios",
    role: "Tech Lead",
    period: "2026",
    platforms: "iOS, Android, Web, API",
    summary: "Video-first job matching: swipe through jobs, apply with a video answer.",
    overview:
      "Brava matches job seekers and employers through short video. Job seekers swipe a feed of jobs and apply with a CV, text, voice or video answer; employers post jobs, review applicants and manage their company content. I led the build of the app, the API behind it and the admin dashboard.",
    story: {
      challenge:
        "Brava's feed is full-screen vertical video, and every clip in it comes off someone's phone: a job post filmed by an employer, a video answer recorded by a candidate, or a file picked from the gallery. Those sources agree on nothing. iPhones record HDR, in HLG or Dolby Vision, which looks grey and washed out elsewhere unless it is tone-mapped. Clips arrive landscape, square, turned by a rotation flag, or with a second spatial-audio track that ffmpeg cannot decode. Originals run to hundreds of megabytes and go up over mobile connections that drop. People expect what Instagram and TikTok taught them: pick a video, watch the progress, and have it play the same on every phone afterwards.",
      approach:
        "The app's uploads go straight to storage, not through the API. On the phone the clip is first compressed to the profile the backend outputs (H.264, 1080p, 6 Mbps), then sent to Supabase Storage over the resumable TUS protocol in 6 MB chunks, with the access token re-read before every request so a long upload outlives its session. Completing the upload puts a job on a BullMQ queue in Redis, and a worker runs ffmpeg: it probes the file, tone-maps HDR to SDR, accounts for rotation, maps the one audio track it can decode and normalises everything to 1080×1920. A clip that is not 9:16 gets a blurred copy of itself as the background, with the original centred on top. A clip already in the target profile, which is what the in-app camera and the on-device compressor produce, is remuxed with a stream copy and skips the encode: in a local benchmark on a 30-second clip that took about 0.1 seconds, against 4 seconds for the encode. On the upload side, a minute of 4K 60 fps iPhone video is about 400 MB, and at the 1080p, 6 Mbps target it is about 46 MB. The poster is saved before processing starts, the files a new video replaces are deleted only once it is in place, a failed job marks the item as failed, and a sweeper clears orphaned originals. The app polls while a video is processing and shows it when the worker is done.",
    },
    contributions: [
      "Architecture and stack set up from zero",
      "One Expo codebase shipping to iOS, Android and the web",
      "NestJS API on Postgres, with BullMQ job queues on Redis for video and audio processing",
      "Resumable TUS video uploads straight to storage, which survive a dropped connection",
      "ffmpeg worker that turns any phone clip into 1080×1920 H.264: HDR to SDR tone mapping, a blurred background for clips that are not vertical, and poster thumbnails",
      "On-device compression to the backend's output profile, so the worker remuxes the clip and skips the re-encode",
      "CV upload with automatic extraction of structured profile data using an LLM",
      "Employer subscriptions with Stripe",
      "English and German throughout, with Google and Apple sign-in",
      "Admin dashboard in React with Vite",
      "Supabase for the data layer, with deploys on Railway",
    ],
    // 88%: computed, not measured. iOS lists a minute of 4K 60 fps HEVC video at about 400 MB; the app compresses to
    // 1080p at 6 Mbps plus 128 kbps audio, which is about 46 MB a minute.
    // 40x: the worker's two ffmpeg commands timed on one 30 s 1080x1920 H.264 clip, on a laptop, 2026-11-30:
    // re-encode 4.1 s (median of 3), remux 0.1 s (median of 5).
    outcomes: [
      { value: "88%", label: "smaller upload for a minute of 4K 60 fps iPhone video, compressed on the phone" },
      { value: "40×", label: "faster when a clip is remuxed, not re-encoded (local benchmark)" },
      { value: "3", label: "platforms from one codebase: iOS, Android and web" },
    ],
    stack: [
      "React Native",
      "Expo",
      "TypeScript",
      "NestJS",
      "PostgreSQL",
      "Supabase",
      "Redis",
      "BullMQ",
      "FFmpeg",
      "Stripe",
      "Railway",
      "Vite",
    ],
    // REVIEW: add store links after release.
    links: [],
    screenshots: [
      {
        src: "/images/projects/brava/job-feed.jpg",
        alt: "Brava job feed: a full-screen video job post for a barista in Amsterdam with an Apply button",
      },
      {
        src: "/images/projects/brava/panel-job-feed.jpg",
        alt: "Swipe through jobs, in video: the Brava feed with a full-screen barista job post and an Apply button",
        panel: true,
      },
      {
        src: "/images/projects/brava/panel-apply-methods.jpg",
        alt: "Apply by video, voice, text or CV: the screen where a job seeker picks how to apply",
        panel: true,
      },
      {
        src: "/images/projects/brava/panel-applications.jpg",
        alt: "Follow every application: a job seeker's applications grouped by invited, pending and rejected",
        panel: true,
      },
      {
        src: "/images/projects/brava/panel-applicants.jpg",
        alt: "All your applicants in one list: an employer's applicants for a barista job, each with a status and how they applied",
        panel: true,
      },
      {
        src: "/images/projects/brava/panel-video-answer.jpg",
        alt: "Watch the answers, then decide: an employer reviewing a candidate's video answer",
        panel: true,
      },
    ],
    status: "Production-ready",
    featured: true,
    tint: ["#7c5cff", "#1c1147"],
  },
  {
    slug: "brame",
    name: "Brame",
    company: "Brame",
    role: "Frontend Web Developer",
    period: "2019 – 2021",
    platforms: "Web",
    summary: "Gamification marketing platform: the dashboard, the games and the game builder.",
    overview:
      "Brame is a gamification platform that lets marketing teams build branded games for their campaigns. I designed the game interfaces, wrote the game logic in vanilla JavaScript, and built the builder dashboard in React.",
    story: {
      challenge:
        "A Brame game is a small branded web game inside a marketing campaign: a scratch card, a quiz, an advent calendar. It opens on whatever phone or laptop the customer happens to have, so it has to fit any screen and still run smoothly. Every client also wants its own prizes, so what a player can win cannot be written into the game. It has to come from that client's fields in the database.",
      approach:
        "I designed the interfaces for more than 10 games and wrote their logic in vanilla JavaScript, without a framework. The layouts adapt to the screen instead of assuming one size, and I worked on performance so the games stayed responsive. Prizes are read from each client's database fields, so one game can run for different clients with different awards. Next to the games I built the builder dashboard in React.",
    },
    contributions: [
      "UI design for the branded games",
      "Game logic in vanilla JavaScript for more than 10 branded games",
      "Builder dashboard in React",
      "Responsive layouts and performance work for the games",
      "Prizes customised per client from fields in the database",
    ],
    // The count is the author's own estimate.
    outcomes: [{ value: "10+", label: "branded games built" }],
    stack: ["JavaScript", "React", "Redux", "TypeScript", "Angular", "Node.js", "SASS"],
    links: [{ label: "Website", href: "https://www.brame.io/" }],
    screensNote: "Branded games built on the platform, as shown on brame.io.",
    screenshots: [
      {
        src: "/images/projects/brame/game-lindt.jpg",
        alt: "Lindt game made with Brame: find the egg hidden under one of three golden bunnies",
      },
      {
        src: "/images/projects/brame/game-nespresso.jpg",
        alt: "Nespresso quiz made with Brame: which celebrity coffee type are you?",
      },
      {
        src: "/images/projects/brame/game-mcdonalds.jpg",
        alt: "McDonald's scratch-and-win game made with Brame: scratch three products in a line",
      },
      {
        src: "/images/projects/brame/game-spar.jpg",
        alt: "SPAR advent calendar made with Brame, with a door for each day",
      },
      {
        src: "/images/projects/brame/game-obi.jpg",
        alt: "OBI game made with Brame: steer a lawn mower across a lawn",
      },
      {
        src: "/images/projects/brame/game-kfc.jpg",
        alt: "KFC game made with Brame: catch the falling order in a bucket",
      },
    ],
    cover: {
      src: "/images/projects/brame/cover.jpg",
      alt: "Brame illustration: a branded game card surrounded by reward and settings widgets.",
    },
    logo: "/images/projects/brame/logo.png",
    status: "Live",
    featured: true,
    tint: ["#f25fa0", "#3d0f27"],
  },
  {
    slug: "vi-appen",
    name: "VI Appen",
    company: "Codeus",
    role: "Full-Stack Developer",
    // REVIEW: shown as the whole Codeus period.
    period: "2021 – 2023",
    platforms: "iOS, Android, Web, API",
    summary: "Norwegian guidance app for couples and parents, on mobile and web.",
    overview:
      "VI Appen gives couples and parents knowledge and guidance for everyday life, with a couple guide and a parent guide. It is live on the App Store and Google Play in Norway only. I worked across the mobile app, the web app and the backend.",
    story: {
      challenge:
        "VI Appen was first written in a functional style, with pipe syntax throughout, so working in it meant learning that way of writing code: Ramda, ts-belt and fp-ts, and languages such as Fable and ReScript. I also looked after the AWS setup, the Lambda functions and the NestJS backend. Then the app was hit by an SMS fraud attack: a script kept creating new accounts with a premium-rate phone number, so every sign-up made our AWS side send a two-factor SMS to it, and the attacker took a share of what the provider was paid for each message received.",
      approach:
        "I traced the traffic back to the sign-up and two-factor flow and worked out what the script was doing. I then put stricter rules on the Lambda functions and added throttling to the high-risk endpoints, both on the AWS Lambdas and in the NestJS API, so a single caller could no longer trigger a stream of SMS codes.",
    },
    contributions: [
      "Mobile app in React Native (CLI)",
      "Web app in React",
      "Backend API in NestJS",
      "AWS and Lambda management",
      "Stopped an SMS fraud attack on sign-up with stricter Lambda rules and throttling on high-risk endpoints",
      "Functional-style codebase: pipe syntax with Ramda, ts-belt and fp-ts",
    ],
    // Aptoide lists the Android app with 10,000 downloads (read on 2026-11-30).
    outcomes: [{ value: "10K+", label: "downloads on Android" }],
    stack: ["React Native", "React", "NestJS", "TypeScript", "AWS Lambda", "fp-ts", "Ramda"],
    // The App Store and Google Play listings are Norway-only and show as missing elsewhere, so the link goes to Aptoide.
    links: [{ label: "Aptoide", href: "https://vi-appen.en.aptoide.com/app" }],
    screenshots: [
      {
        src: "/images/projects/vi-appen/home.jpg",
        alt: "VI Appen home screen: a morning greeting and a couple guide lesson from a psychologist, with a video as the next step",
      },
      {
        src: "/images/projects/vi-appen/store-intro.jpg",
        alt: "Store panel, in Norwegian: VI-appen is a Norwegian app made to strengthen your relationships, above an expert video",
        store: true,
      },
      {
        src: "/images/projects/vi-appen/store-guide.jpg",
        alt: "Store panel, in Norwegian: an everyday tool for couples and parents, above a couple guide lesson with its video and reflection steps",
        store: true,
      },
      {
        src: "/images/projects/vi-appen/store-home.jpg",
        alt: "Store panel, in Norwegian: the VI Appen home screen with a morning greeting and the next lesson from a psychologist",
        store: true,
      },
      {
        src: "/images/projects/vi-appen/store-expert.jpg",
        alt: "Store panel, in Norwegian: tips and advice from professionals you can trust, above a video lesson with its player",
        store: true,
      },
      {
        src: "/images/projects/vi-appen/store-steps.jpg",
        alt: "Store panel, in Norwegian: the four steps of a lesson, an expert video, reflection questions, comparing answers with a partner, and homework",
        store: true,
      },
    ],
    status: "Live",
    tint: ["#2f9e8f", "#0d2f2b"],
  },
  {
    slug: "dark-stories",
    name: "Dark Stories",
    company: "Knguru Studios",
    role: "Tech Lead",
    // REVIEW: period assumed.
    period: "2025 – 2026",
    // REVIEW: only the App Store listing was confirmed.
    platforms: "iOS",
    summary: "Mystery riddle game (Blackstories): ask the right questions to uncover what happened.",
    overview:
      "Dark Stories is a riddle game in the black stories format. Each card describes a puzzling scene, and players work out the full story by asking questions. It is live on the App Store.",
    // REVIEW: taken from the store listing only. Replace with what you built.
    contributions: [
      "Riddle cards with a hidden solution to uncover",
      "Free to play, with in-app purchases",
      "iPhone and iPad release on the App Store",
    ],
    outcomes: [],
    // REVIEW: assumed from the other Knguru apps.
    stack: ["React Native", "Expo"],
    links: [{ label: "App Store", href: "https://apps.apple.com/app/id6754256101" }],
    screenshots: [
      {
        src: "/images/projects/dark-stories/saved-stories.jpg",
        alt: "Dark Stories story cards, with the option to save the stories you love.",
      },
      {
        src: "/images/projects/dark-stories/store-packs.jpg",
        alt: "App Store panel, Play together in a group: story packs such as Take Control and Adventures",
        store: true,
      },
      {
        src: "/images/projects/dark-stories/store-browse.jpg",
        alt: "App Store panel, Browse different stories: the Take Control pack with a story card called The Blackout",
        store: true,
      },
      {
        src: "/images/projects/dark-stories/store-narrator.jpg",
        alt: "App Store panel, Narrator-only knowledge: the full solution of a riddle, shown to the narrator",
        store: true,
      },
    ],
    status: "Live",
    tint: ["#b3261e", "#1a0504"],
  },
  {
    slug: "troskovi",
    name: "Troskovi",
    company: "Codeus",
    role: "Full-Stack Developer",
    // REVIEW: shown as the whole Codeus period.
    period: "2021 – 2023",
    platforms: "iOS, Android",
    summary: "Building expenses and resident-to-manager communication for housing communities.",
    overview:
      "Troskovi helps residential buildings manage shared expenses and keeps residents in touch with their building manager. Residents can follow costs and report problems with photos. It is built with React Native and Symfony.",
    contributions: [
      "Mobile app in React Native",
      "Expense tracking for residential buildings",
      "Problem reports with photos, sent to the building manager",
      "Integration with the Symfony backend",
    ],
    outcomes: [],
    stack: ["React Native", "Symfony"],
    links: [
      { label: "App Store", href: "https://apps.apple.com/rs/app/troskovi/id1665875452" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.troskovi" },
      { label: "Website", href: "https://troskovi.com" },
    ],
    screenshots: [
      {
        src: "/images/projects/troskovi/bill-overview.jpg",
        alt: "Troskovi bill overview: current balance, payment efficiency and monthly charges.",
      },
      {
        src: "/images/projects/troskovi/store-notices.jpg",
        alt: "App Store panel, in Serbian: notices from the building manager, above the Troskovi home screen with the current balance and latest notices",
        store: true,
      },
      {
        src: "/images/projects/troskovi/store-report-problem.jpg",
        alt: "App Store panel, in Serbian: report a problem to the building manager in one tap, with the list of reported problems and the report form",
        store: true,
      },
      {
        src: "/images/projects/troskovi/store-voting.jpg",
        alt: "App Store panel, in Serbian: residents vote on building decisions, with a closed vote and its result",
        store: true,
      },
    ],
    status: "Live",
    tint: ["#3f9bd6", "#0b2a40"],
  },
  {
    slug: "ms-fitness",
    name: "MS Fitness",
    company: "Codeus",
    role: "Full-Stack Developer",
    // REVIEW: shown as the whole Codeus period.
    period: "2021 – 2023",
    platforms: "iOS, Android",
    summary: "Coaching app for training and nutrition.",
    overview:
      "MS Fitness is a fitness coaching app covering both training and diet. It gives users meal and recipe choices and works out calories and macronutrients for them. The app is React Native on the front end with a Symfony backend.",
    contributions: [
      "Full mobile app in React Native",
      "Training and diet features for coaching clients",
      "Meal and recipe choices with automatic calorie and macronutrient calculation",
      "Integration with the Symfony backend",
    ],
    outcomes: [],
    stack: ["React Native", "Symfony"],
    links: [{ label: "App Store", href: "https://apps.apple.com/app/id1547960588" }],
    screenshots: [
      {
        src: "/images/projects/ms-fitness/exercise.jpg",
        alt: "MS Fitness exercise screen for the deadlift, with muscle diagram, sets and a video tutorial.",
      },
      {
        src: "/images/projects/ms-fitness/store-home.jpg",
        alt: "MS Fitness home screen from the App Store listing: today's training, meals with their calories and progress",
        store: true,
      },
      {
        src: "/images/projects/ms-fitness/store-training-plan.jpg",
        alt: "MS Fitness training plan from the App Store listing: exercises for the day with sets and reps",
        store: true,
      },
      {
        src: "/images/projects/ms-fitness/store-welcome.jpg",
        alt: "MS Fitness welcome screen from the App Store listing, with the coach and a Register button",
        store: true,
      },
    ],
    status: "Live",
    tint: ["#12b5a6", "#063b36"],
  },
  {
    slug: "clubkit",
    name: "ClubKit",
    company: "Knguru Studios",
    role: "Tech Lead, Full Stack Developer",
    period: "2025 – 2026",
    platforms: "iOS, Android, Web, API",
    summary: "Nightclub events app: browse parties, see the details and buy tickets.",
    overview:
      "ClubKit is an events app for nightclubs: guests browse upcoming parties, read the event details and buy tickets. It spans a mobile app, a companion web platform and the API behind both, and my work was scaling it across the full stack.",
    contributions: [
      "Full-stack scaling across the mobile app, web platform and API",
      "Cross-platform mobile development with React Native and Expo",
      "Companion web platform with React and Next.js",
      "REST APIs with Express.js and NestJS on Supabase and MongoDB",
    ],
    outcomes: [],
    stack: ["React Native", "Expo", "React", "Next.js", "NestJS", "Express.js", "MongoDB"],
    links: [],
    screenshots: [
      {
        src: "/images/projects/clubkit/event.jpg",
        alt: "ClubKit event screen for a DJ party at a club, with date, event details and a Buy ticket button",
      },
    ],
    tint: ["#5b7cfa", "#131c45"],
  },
  {
    slug: "bedtime-stories",
    name: "Bedtime Stories",
    company: "Knguru Studios",
    role: "Tech Lead",
    // REVIEW: period assumed.
    period: "2025",
    platforms: "iOS, Android",
    summary: "Audio bedtime stories for children, with a subscription.",
    overview:
      "Bedtime Stories streams narrated bedtime stories for children. Parents can queue stories, save favourites and pick up where they left off. The app is built and ready for release.",
    contributions: [
      "Audio player with background playback, a queue and a mini-player",
      "Favourites, narrators, ratings, search and listening progress",
      "Subscriptions with RevenueCat, including iOS offer codes",
      "Email one-time-code, Google and Apple sign-in",
      "English and German",
    ],
    outcomes: [],
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "RevenueCat"],
    // REVIEW: add store links after release.
    links: [],
    screenshots: [
      {
        src: "/images/projects/bedtime-stories/player.jpg",
        alt: "Bedtime Stories audio player with the up-next queue.",
      },
    ],
    status: "Production-ready",
    tint: ["#4f6bd8", "#0e1740"],
  },
  {
    slug: "and-repeat",
    name: "&Repeat",
    company: "Codeus",
    role: "Full-Stack Developer",
    // REVIEW: shown as the whole Codeus period.
    period: "2021 – 2023",
    platforms: "iOS, Android",
    summary: "Recycling rewards: scan a QR code on packaging, earn credit at restaurants.",
    overview:
      "&Repeat encourages recycling of takeaway packaging. Users scan the QR code on the packaging when they return it and get rewarded at participating restaurants.",
    contributions: [
      "Mobile app in React Native",
      "QR code scanning for packaging",
      "Rewards to spend at participating restaurants",
    ],
    outcomes: [],
    stack: ["React Native"],
    // REVIEW: the App Store listing (id1551123480) returned 404, so no link and no status.
    links: [],
    screenshots: [
      {
        src: "/images/projects/and-repeat/onboarding.jpg",
        alt: "&Repeat onboarding screen: earn, redeem, enjoy and repeat.",
      },
    ],
    tint: ["#5fb04a", "#16300f"],
  },
];

export function getProject(slug: string | undefined) {
  return projects.find((project) => project.slug === slug);
}

export const featuredProjects = projects.filter((project) => project.featured);
export const moreProjects = projects.filter((project) => !project.featured);
