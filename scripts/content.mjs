// Hand-written words for the pages that scripts/pages.mjs builds. Inline marks: [text](url) and `code`.

/** What each film's own frames say. Add an entry when a film joins videos.json. */
export const filmNotes = {
  gofunc: { headline: "See your goroutines.", about: "gofunc is a Go execution trace viewer that runs in the browser." },
  meadows: { headline: "Dress your folders.", about: "Meadows makes custom folder icons and folder pets for Mac." },
  recall: { headline: "Solve once. Recall forever.", about: "Recall is spaced repetition for DSA problems you have already solved." },
  "context-dev": { headline: "Search the web", about: null },
  "deepam-dev": { headline: "Hello from Delhi.", about: "deepam.dev is the portfolio of Deepam Goyal." },
  shashanktrr: { headline: "See your goroutines.", about: "A demo run of the skill itself, pointed at gofunc.xyz." },
  infisical: { headline: "Agents shouldn't see your secrets.", about: "Infisical calls itself security infrastructure for developers and agents." },
  pdfforge: { headline: "No uploads.", about: "PDFForge merges, splits, compresses, redacts and protects PDFs in the browser." },
};

export const categories = [
  {
    slug: "devtools",
    name: "DevTools",
    title: "Launch films for developer tools",
    description: "7-second launch films for developer tools, each made from one link. See what works and what to check before making yours.",
    intro: [
      "Developer tools are hard to film. The product is usually a terminal, a config file or a dashboard, and none of those say much in seven seconds. The films here get around it the same way: the logo holds the centre, one short line says what the tool does, and the real install command gets its own scene.",
      "Every film on this page was made by an agent from the tool's own website with the viral-hook-launch skill. The pictures, colours and fonts come from the site, and so do the words.",
    ],
    checks: [
      "The install command in the terminal scene is the real one. If the site has none, the film shows `$ open your-domain` instead of a made-up command.",
      "The headline is the site's own promise in about 45 characters. \"See your goroutines.\" works; a paragraph does not.",
      "The laptop and phone scenes show the product, not a cookie banner or a login wall. Swap the screenshot if they do.",
      "A wordmark is not a logo. If the skill picked up the name instead of the mark, replace `logo.png` with the mark on a clear background.",
      "The two keycaps show a real shortcut from the product, or the first two letters of the name. Never an invented shortcut.",
    ],
  },
  {
    slug: "ai",
    name: "AI",
    title: "Launch films for AI products",
    description: "7-second launch films for AI products, made from one link by an agent. What they show, and what to check before making yours.",
    intro: [
      "An AI product's website tends to promise a lot. A seven-second film has room for one of those promises, so the work is choosing it. The films here take a single line from the site and repeat it three times while everything behind the logo changes.",
      "The skill only repeats what the site already says. It does not add benchmarks, model names or numbers the site does not show.",
    ],
    checks: [
      "One claim, taken from the site word for word. If the site does not say it, the film should not either.",
      "The prompt scene shows something a user would really type first, not a slogan.",
      "No invented numbers. Leave out speed, accuracy and user counts unless the site states them.",
      "The four single-word cuts are real features, strongest first.",
      "The last frame has the name and the address, so a viewer knows where to go.",
    ],
  },
  {
    slug: "saas",
    name: "SaaS",
    title: "Launch films for SaaS products",
    description: "7-second launch films for SaaS products, made from one website link. See real examples and what to check before making yours.",
    intro: [
      "A SaaS launch post has a few seconds to say who the product is for. These films spend the first second on fast cuts to stop the scroll, then slow down until the name and address land on the last frame.",
      "Each one was made from the product's public website. The colours, fonts, logo and screenshots are the site's own.",
    ],
    checks: [
      "The line after the name finishes the thought: \"name, for teams\" or \"name, for Mac\". Pick the one the site uses.",
      "The list scene shows four rows that look like items inside the product, with real titles.",
      "Only the brand colour, black and white appear, apart from real screenshots. Set a palette if the site is built on tinted paper.",
      "Screenshots come from public pages. The skill does not sign in or get around bot checks.",
      "The film is for a product you own or work for. The logo and screenshots belong to the site's owner.",
    ],
  },
  {
    slug: "apps",
    name: "Apps",
    title: "Launch films for apps",
    description: "7-second launch films for Mac and mobile apps, made from one link. Real examples, and what to check before making yours.",
    intro: [
      "Apps have something most products lack: an icon people will recognise later. These films keep that icon dead centre for the whole seven seconds, then show it in a Dock, on an iPhone and on a MacBook.",
      "The skill reads the icon, colour and screenshots from the app's website, so the site needs to show the app clearly.",
    ],
    checks: [
      "A detailed icon keeps its colours and gets a white edge. Set `logo.kind` to `detailed` or `badge` so it is not flattened to white.",
      "The phone scene shows the site as a phone would. Check `phone.png` before rendering.",
      "The nine icons around the logo fit the app. Real product pictures beat stock icons.",
      "The ending says the platform: \"for Mac\", \"for iPhone\".",
      "The opening flashes between light and dark. Say so when you post, since it can affect people sensitive to flashing.",
    ],
  },
  {
    slug: "portfolio",
    name: "Portfolio",
    title: "Launch films for portfolios",
    description: "7-second launch films for personal sites and portfolios, made from one link. A real example, and what to check before making yours.",
    intro: [
      "The skill was built for products, and it works on a personal site too. The name takes the place of the product, a photo or mark takes the place of the logo, and the headline is whatever the site opens with.",
      "A portfolio has fewer features to list, so the words matter more. Short and personal beats a list of skills.",
    ],
    checks: [
      "The centre image is clear at small size. A face or a simple mark works; a full-page screenshot does not.",
      "The headline sounds like the person. \"Hello from Delhi.\" is a real one from this wall.",
      "The eight topic words are things the site actually shows: projects, writing, tools.",
      "The footer is the site's address.",
      "Everything in the film is yours to use, including the photo.",
    ],
  },
];

const repo = "https://github.com/atharvamhaske/viral-hook-launch";

export const guides = [
  {
    slug: "make-a-launch-video-from-a-url",
    title: "How to make a 7-second launch video from one URL",
    metaTitle: "Make a 7-second launch video from one URL (free agent skill)",
    description: "Install one free agent skill, give it your website link and get a 1920x1080, 60 fps launch film. The exact steps, with commands.",
    lead: "You give an agent your website link. It reads your brand from the site and renders a seven-second film. This is the whole process, start to finish.",
    sections: [
      {
        h: "What you need",
        blocks: [
          { ul: ["A coding agent that can use skills, such as Claude Code or Codex.", "Node 22.18 or later.", "ffmpeg, only for the check sheet at the end.", "A public website for a product you own or work for."] },
        ],
      },
      {
        h: "1. Install the skill",
        blocks: [{ code: "npx skills add atharvamhaske/viral-hook-launch" }, { p: `The skill is free and MIT licensed. The source is on [GitHub](${repo}).` }],
      },
      {
        h: "2. Give your agent the link",
        blocks: [
          { code: "make a viral hook launch video for https://your-site.com" },
          { p: "The agent opens the site once as a laptop and once as a phone. It saves the name, logo, brand colour, fonts, headline and screenshots. If the site refuses to open, it stops. It does not get around logins or bot checks." },
        ],
      },
      {
        h: "3. Check the pictures",
        blocks: [
          { p: "Before any words are written, look at the logo, the page screenshot and the phone screenshot the skill saved." },
          { ul: ["Wrong logo, or the name instead of the mark: replace it with the mark on a clear background.", "Wrong colour: pick another from the colours the skill found on the site.", "A blank or cookie-covered screenshot: point the film at a better one."] },
        ],
      },
      {
        h: "4. Rewrite the words",
        blocks: [
          { p: "The skill fills in words from the site's menu so the film always renders. They are placeholders. Rewrite them from the site's own text. The [guide to the words](/guides/write-the-words-for-a-launch-film) covers each one." },
        ],
      },
      {
        h: "5. Render and check",
        blocks: [
          { code: "npm run render && npm run sheet" },
          { p: "The render is a 1920x1080, 60 fps film a little over seven seconds long. The sheet is one picture with the middle frame of all thirty scenes. Go through the [checklist](/guides/check-a-launch-film-before-posting), fix what is wrong and render again." },
        ],
      },
      {
        h: "6. Post it",
        blocks: [{ p: "Post the film on X, then [send the post to the wall](/guides/post-your-launch-film-and-get-on-the-wall). Every film in [the directory](/films) was made this way." }],
      },
    ],
  },
  {
    slug: "write-the-words-for-a-launch-film",
    title: "How to write the words for a 7-second launch film",
    metaTitle: "What to write in a 7-second launch video: every word, explained",
    description: "A launch film has room for about 40 words. Here is what each one is for, with real lines from films on the wall.",
    lead: "A seven-second film shows about forty words, most of them for a fraction of a second. One rule covers all of them: say only what the site says. No invented features, numbers, shortcuts or commands.",
    sections: [
      {
        h: "The headline",
        blocks: [
          { p: "The site's own promise, up to about 45 characters. It appears three times, so it is the line people remember. Real ones from the wall:" },
          { headlines: true },
        ],
      },
      {
        h: "The rest of the words",
        blocks: [
          {
            table: {
              head: ["Word", "What goes there"],
              rows: [
                ["Name", "The product's name, spelled as in its navbar."],
                ["Intro", "Three things it is about, one word each."],
                ["Prompt", "What a user would type or press first."],
                ["Chips", "Three short options, up to nine letters. The middle one is lit."],
                ["Keys", "Two keycaps: a real shortcut, or the first two letters of the name."],
                ["Words", "Four single words, one per hard cut. The features, strongest first."],
                ["Topics", "Eight short words in a column."],
                ["Ends", "Finishes the thought \"name, ...\": \"for Mac\", \"for teams\"."],
                ["Command", "The real install command. Without one, `$ open your-domain`."],
                ["Rows", "Four rows of title and text, like items inside the product."],
                ["Shout", "Two to four words over the giant ASCII logo."],
                ["Footer", "The address, or \"Free and open source\"."],
              ],
            },
          },
        ],
      },
      {
        h: "Three mistakes to avoid",
        blocks: [
          { ul: ["Leaving the placeholders in. The skill fills the words from the site's menu so the film renders; \"Pricing\" and \"Login\" are not features.", "Writing a sentence where a word goes. The hard cuts are over in a blink.", "Adding a number the site does not show. If someone looks for it and it is not there, the film has cost you trust."] },
          { p: "Next: [check the film before posting](/guides/check-a-launch-film-before-posting)." },
        ],
      },
    ],
  },
  {
    slug: "check-a-launch-film-before-posting",
    title: "Check a launch film before you post it",
    metaTitle: "Launch video checklist: 9 things to check before you post",
    description: "Nine checks for a 7-second launch film, from logo contrast to the flashing warning. Takes two minutes with the check sheet.",
    lead: "Run `npm run sheet` and open the picture it makes. It shows the middle frame of every scene, and two minutes with it catches most problems.",
    sections: [
      {
        h: "On the sheet",
        blocks: [
          { ol: ["The logo reads in every frame: on light, on dark and on the brand colour.", "No word is cut off or touches the logo.", "Only the brand colour, black and white show, apart from real screenshots and product pictures.", "The phone and the laptop show the product, not a blank page or a dialog.", "The last frame has the name and the address."] },
        ],
      },
      {
        h: "In the words",
        blocks: [{ ol: ["Every line comes from the site. No invented features, numbers, shortcuts or commands.", "The install command is the real one."] }],
      },
      {
        h: "Before it goes public",
        blocks: [
          { ol: ["The first second flashes between light and dark. Say so in the post, since it can harm people sensitive to flashing.", "The logo, fonts and screenshots belong to the site's owner. Make films for products you own or work for. If you add sound, use only sound you made, licensed or found as CC0."] },
          { p: "All clear? [Post it and get on the wall](/guides/post-your-launch-film-and-get-on-the-wall). You can also run the file through the [launch video check](/tools/launch-video-check) to confirm its size and length." },
        ],
      },
    ],
  },
  {
    slug: "post-your-launch-film-and-get-on-the-wall",
    title: "Post your launch film on X and get it on the wall",
    metaTitle: "Get your launch video featured on viralhook (free)",
    description: "Post your 7-second film on X, sign in with GitHub and send the post. How review works, what gets a film added and how to add the badge.",
    lead: "The wall only shows real films that were posted on X. Getting yours on it is free and takes about a minute once the post is up.",
    sections: [
      {
        h: "1. Post the film on X",
        blocks: [{ p: "Upload the film with your launch post. The [post length counter](/tools/x-post-length) shows how much room a link takes, and the [UTM builder](/tools/utm-builder) tags the link so you can see which post sent visitors." }],
      },
      {
        h: "2. Send the post",
        blocks: [
          { p: "Open [Submit](/submit) and sign in with GitHub. The form asks for four things:" },
          { ul: ["The X post, as a link to the exact status.", "Your product's address.", "The product name.", "One category: DevTools, AI, SaaS, Apps or Portfolio."] },
          { p: "You can have up to five films waiting at once. A post that was already sent is turned away." },
        ],
      },
      {
        h: "3. Wait for review",
        blocks: [{ p: "Each film shows a status on the Submit page: In review, Approved or Not added. A film is added when it is a real film made with the skill and posted on X. View counts on the wall are read from X by hand." }],
      },
      {
        h: "4. Add the badge",
        blocks: [{ p: "Once your film is on the wall, its page has a \"Featured on viralhook\" badge with the code to paste into your site or README. It links back to your film's page. It is optional." }],
      },
      {
        h: "Want the first spot?",
        blocks: [{ p: "Sponsor films lead the wall and are always marked as sponsors. The [sponsor page](/sponsor) lists the three ranks and what each includes." }],
      },
    ],
  },
];

export const tools = [
  {
    slug: "utm-builder",
    name: "UTM builder",
    title: "UTM builder for launch links",
    metaTitle: "Free UTM builder for launch links (no sign-up)",
    description: "Tag the link in your launch post so analytics shows which post sent each visitor. Free, runs in your browser, nothing is stored.",
    lead: "Add UTM tags to the link in your launch post, so your analytics shows which post sent each visitor. It runs in your browser and nothing is sent anywhere.",
    notes: [
      { h: "What each tag means", ul: ["Source: where the link is posted, such as `x` or `producthunt`.", "Medium: the kind of traffic, such as `social` or `email`.", "Campaign: the thing you are promoting, such as `launch`.", "Content: optional. Tells two links in the same post apart, such as `video` and `reply`."] },
      { h: "Keep it consistent", ul: ["Use lowercase everywhere. Many analytics tools treat `X` and `x` as two sources.", "Use the same campaign name for every post about one launch."] },
    ],
  },
  {
    slug: "x-post-length",
    name: "X post length counter",
    title: "X post length counter",
    metaTitle: "X (Twitter) post length counter: links count as 23",
    description: "Count a post the way X does: every link is 23 characters and emoji count as 2. See what is left of 280 before you post. Free.",
    lead: "Paste your launch post to see how X counts it. Every link counts as 23 characters however long it is, and emoji count as two.",
    notes: [
      { h: "How X counts", ul: ["A standard post holds 280 characters.", "Every link counts as 23, even a short one.", "Emoji count as 2. So do Chinese, Japanese and Korean characters.", "Paid accounts can write longer posts."] },
      { h: "For a launch post", ul: ["Put the line that says what the product does first.", "A video does not use any characters."] },
    ],
  },
  {
    slug: "launch-video-check",
    name: "Launch video check",
    title: "Launch video check",
    metaTitle: "Check a launch video's size, length and resolution (free)",
    description: "Drop a video to see its resolution, length and file size, and whether it matches the 7-second launch format. Nothing is uploaded.",
    lead: "Choose a video file to see its resolution, length and size, and whether it matches the format the skill renders: 1920 x 1080, a little over seven seconds. The file never leaves your computer.",
    notes: [
      { h: "What it compares against", ul: ["Resolution: 1920 x 1080.", "Length: about 7 seconds. The skill renders 7.03.", "Shape: 16:9."] },
      { h: "If something is off", ul: ["A different length usually means the file was trimmed or exported again. Render again from the skill.", "For everything a file check cannot see, use the [checklist](/guides/check-a-launch-film-before-posting)."] },
    ],
  },
  {
    slug: "share-preview",
    name: "Link preview and meta tags",
    title: "Link preview and meta tag generator",
    metaTitle: "Link preview and Open Graph meta tag generator (free)",
    description: "See how your link's card will look when shared, then copy the Open Graph and X card tags that produce it. Free, runs in your browser.",
    lead: "Type your title, description and image address to see the card a shared link shows, then copy the meta tags that produce it. Paste them inside the `<head>` of your page.",
    notes: [
      { h: "What the tags do", ul: ["`og:title`, `og:description` and `og:image` are read by most apps that show a link card.", "`twitter:card` set to `summary_large_image` asks X for the large picture card.", "The image address must be a full address starting with `https://`, not a path."] },
      { h: "Before you launch", ul: ["A common card image size is 1200 x 630.", "Apps keep a copy of your card. If you change the image after sharing, the old one can keep showing for a while.", "Posting a film? The video replaces the card in the post, so the card matters most for links in replies and messages."] },
    ],
  },
  {
    slug: "thread-splitter",
    name: "Thread splitter",
    title: "X thread splitter",
    metaTitle: "X (Twitter) thread splitter: cut long text into 280-character posts",
    description: "Paste long text and get it cut into numbered posts that each fit in 280 characters, counted the way X counts. Free, nothing is stored.",
    lead: "Paste a long launch write-up and it is cut into posts that each fit in 280 characters, counted the way X counts: links as 23, emoji as 2. It cuts between sentences where it can.",
    notes: [
      { h: "How it cuts", ul: ["A blank line always starts a new post.", "Inside a paragraph it cuts at the end of a sentence, and only cuts mid-sentence when one sentence is too long for a post.", "With numbering on, each post ends with its place, such as 2/5, and the room for that is counted."] },
      { h: "For a launch thread", ul: ["Put the film and the one line about the product in the first post.", "Keep the link to the product in the first post or the first reply.", "Count a single post with the [post length counter](/tools/x-post-length)."] },
    ],
  },
  {
    slug: "launch-time",
    name: "Launch time planner",
    title: "Launch time planner",
    metaTitle: "Launch time planner: one posting time in 8 time zones",
    description: "Pick when you will post and see that moment in eight cities at once, from San Francisco to Sydney. Free, runs in your browser.",
    lead: "Pick the moment you plan to post. The table shows what time that is in eight cities, so you can see who is awake when your launch goes out.",
    notes: [
      { h: "How to use it", ul: ["The time you pick is in your own time zone, shown under the field.", "Rows marked Night fall between 11 pm and 7 am in that city.", "Daylight saving time is handled for the date you pick."] },
      { h: "What it does not tell you", ul: ["There is no single best hour to post. It depends on where your audience lives.", "Use it to avoid launching while the people you want to reach are asleep."] },
    ],
  },
  {
    slug: "logo-contrast",
    name: "Logo contrast checker",
    title: "Logo contrast checker",
    metaTitle: "Logo contrast checker: will your logo read on your brand colour?",
    description: "Enter your logo colour and brand colour to get the contrast ratio and see the logo on light, dark and brand backgrounds. Free.",
    lead: "A launch film puts your logo on light, on dark and on your brand colour. Enter the two colours to see the contrast ratio on each background before you render.",
    notes: [
      { h: "Reading the ratio", ul: ["The ratio runs from 1 (the same colour) to 21 (black on white).", "The WCAG accessibility guidelines ask for at least 3 for logos and other graphics, and 4.5 for normal text.", "Below 3, the logo is likely to disappear on that background."] },
      { h: "In a launch film", ul: ["The skill turns a flat logo white on dark and brand backgrounds. If white on your brand colour scores low, expect it to look washed out.", "The full list of checks is in the [checklist](/guides/check-a-launch-film-before-posting)."] },
    ],
  },
];
