import { SITE } from "./sites";

/**
 * Every piece of site text the kid can edit in the admin (Dean's and Devon's
 * lists differ: each site only has its own sections). The admin "Words" page
 * renders straight from this list, so adding an entry here is all it takes to
 * make a new bit of text editable.
 */
export type TextField = {
  key: string;
  label: string;
  help?: string;
  multiline?: boolean;
  default: string;
};

export type TextGroup = { title: string; fields: TextField[] };

export const GITHUB_USER = SITE.githubUser ?? "";
export const YOUTUBE_CHANNEL_ID = SITE.youtubeChannelId;
export const SITE_REPO = SITE.siteRepo;

const DEAN_TEXT: TextGroup[] = [
  {
    title: "Home page",
    fields: [
      {
        key: "home.title",
        label: "Big headline",
        default: "I make games you can play right here. Then I go play everybody else's.",
      },
      {
        key: "home.intro",
        label: "Intro under the headline",
        multiline: true,
        default:
          "Every game on this site started as an idea in my head and a blank file on my laptop. Hit play on one, watch me get wrecked on YouTube, or find out what I honestly think about the games you're playing.",
      },
    ],
  },
  {
    title: "Games page",
    fields: [
      {
        key: "games.intro",
        label: "Intro",
        multiline: true,
        default:
          "Built from scratch, one bug at a time. Pick one and play it right in your browser.",
      },
    ],
  },
  {
    title: "Content page",
    fields: [
      {
        key: "content.intro",
        label: "Intro",
        multiline: true,
        default:
          "Me playing the games everyone's talking about. New uploads from my YouTube channel show up here on their own.",
      },
    ],
  },
  {
    title: "Reviews page",
    fields: [
      {
        key: "reviews.intro",
        label: "Intro",
        multiline: true,
        default:
          "Star ratings and my honest take on the games I've played. Nobody pays me for these, so you get the truth.",
      },
    ],
  },
  {
    title: "About page",
    fields: [
      { key: "about.title", label: "Headline", default: "Hey, I'm Dean." },
      {
        key: "about.body",
        label: "Your story",
        help: "Leave a blank line between paragraphs.",
        multiline: true,
        default:
          "This is placeholder text. Swap it for your story: what you build, what you play, and how Red Fire got its name.\n\nTell people which game you made first and which one you're proudest of. What's the game you'd build if you had a whole team behind you?\n\nFinish with what's coming next, so people have a reason to come back.",
      },
      {
        key: "about.photo",
        label: "Photo",
        help: "Optional. A picture of you, your setup, or your avatar.",
        default: "/dean.webp",
      },
    ],
  },
  {
    title: "Privacy page",
    fields: [
      {
        key: "privacy.contact",
        label: "How to ask a question",
        help: "Shown at the bottom of the Privacy page.",
        multiline: true,
        default: "Got a question about any of this? Leave a comment on my YouTube channel and a grown-up will get back to you.",
      },
    ],
  },
  {
    title: "Links & footer",
    fields: [
      { key: "links.youtube", label: "YouTube link", default: "https://www.youtube.com/@redfiredean" },
      { key: "links.github", label: "GitHub link", default: "https://github.com/redfiredean" },
      {
        key: "footer.tagline",
        label: "Footer line",
        default: "Every game here was built by Dean.",
      },
    ],
  },
];

const DEVON_TEXT: TextGroup[] = [
  {
    title: "Home page",
    fields: [
      {
        key: "home.title",
        label: "Big headline",
        default: "It took me fifty misses to land these. Now it's your turn.",
      },
      {
        key: "home.intro",
        label: "Intro under the headline",
        multiline: true,
        default:
          "I film trick shots and play games on YouTube. Pick a challenge, follow my steps, set it up in your own house, and see if you can land it too.",
      },
    ],
  },
  {
    title: "Content page",
    fields: [
      {
        key: "content.intro",
        label: "Intro",
        multiline: true,
        default:
          "Trick shots on one shelf, games on the other. New uploads from my YouTube channel show up here on their own.",
      },
    ],
  },
  {
    title: "Trick Shot Challenge page",
    fields: [
      {
        key: "challenges.intro",
        label: "Intro",
        multiline: true,
        default:
          "Every shot here comes with the setup, the steps and the rules. Land one, film it, and send me the proof.",
      },
    ],
  },
  {
    title: "About page",
    fields: [
      { key: "about.title", label: "Headline", default: "Hey, I'm Devon." },
      {
        key: "about.body",
        label: "Your story",
        help: "Leave a blank line between paragraphs.",
        multiline: true,
        default:
          "This is placeholder text. Swap it for your story: what got you into trick shots, the first one you ever landed, and how Blue Fire got its name.\n\nTell people which shot took you the most tries and which one you're proudest of. What's the craziest shot you want to land next?\n\nFinish with what's coming next, so people have a reason to come back.",
      },
      {
        key: "about.photo",
        label: "Photo",
        help: "Optional. A picture of you, your setup, or your avatar.",
        default: "/devon.webp",
      },
    ],
  },
  {
    title: "Privacy page",
    fields: [
      {
        key: "privacy.contact",
        label: "How to ask a question",
        help: "Shown at the bottom of the Privacy page.",
        multiline: true,
        default: "Got a question about any of this? Leave a comment on my YouTube channel and a grown-up will get back to you.",
      },
    ],
  },
  {
    title: "Links & footer",
    fields: [
      { key: "links.youtube", label: "YouTube link", default: "https://www.youtube.com/@BlueFireDevon" },
      {
        key: "footer.tagline",
        label: "Footer line",
        default: "Every trick shot here was landed by Devon.",
      },
    ],
  },
];

export const TEXT_GROUPS: TextGroup[] = SITE.id === "devon" ? DEVON_TEXT : DEAN_TEXT;

export const TEXT_DEFAULTS: Record<string, string> = Object.fromEntries(
  TEXT_GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.default])),
);

export const IMAGE_KEYS = new Set(["about.photo"]);

export const PLATFORMS = [
  "Browser",
  "iPhone & iPad",
  "Android",
  "PC",
  "Mac",
  "Nintendo Switch",
  "PlayStation",
  "Xbox",
  "Roblox",
  "Minecraft",
] as const;
