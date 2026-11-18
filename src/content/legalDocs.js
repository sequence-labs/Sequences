import { outbreakDocs } from "./outbreakDocs.js";

export const supportEmail = "spermwhaledaily@gmail.com";

export const docs = {
  ...outbreakDocs(supportEmail),
  "eclipse-games-terms": {
    kind: "Terms",
    appName: "Eclipse Games",
    title: "Eclipse Games Terms of Service",
    updated: "April 28, 2026",
    summary: "These terms explain how you may use Sequences, Gridlock, and Tile Tangles on the web and through Apple App Store apps.",
    canonicalPath: "docs/games/terms.html",
    legacyPath: "terms-of-service.html",
    sections: [
      {
        heading: "Acceptance",
        body: [
          "By accessing, downloading, installing, or using Sequences, Gridlock, Tile Tangles, or any related Eclipse Games web experience or Apple App Store app, you agree to these Terms of Service. If you do not agree, please do not use the games."
        ]
      },
      {
        heading: "Covered Games and Platforms",
        body: [
          "These terms apply to Eclipse Studios word games currently known as Sequences, Gridlock, and Tile Tangles.",
          "They apply whether you play through the Eclipse Studios web site, a browser-based version, or an Apple App Store app version, unless a separate product-specific term says otherwise."
        ]
      },
      {
        heading: "What the Games Provide",
        body: [
          "Sequences is a word puzzle game built around clue words, sliding solved rows, and a hidden answer.",
          "Gridlock is a word-grid game where you select letters, submit valid words, and manage tile pressure across modes such as Classic, Rush, Time Trial, and Inferno.",
          "Tile Tangles is a word puzzle where you move letters through empty parking slots to form two five-letter target words.",
          "Features may include local progress, scores, high scores, timers, hints, puzzle history, replayable puzzles, settings, and visual or gameplay updates over time."
        ]
      },
      {
        heading: "User Conduct",
        body: [
          "Use the games lawfully, respectfully, and for their intended personal entertainment purpose.",
          "Do not interfere with the games, attack the site, exploit bugs, misuse intellectual property, scrape or copy content at scale, bypass access controls, or use automation in a way that undermines the intended puzzle experience.",
          "Do not use the games or related services to harm other people, Eclipse Studios, platform providers, or third-party services."
        ]
      },
      {
        heading: "Accounts, Local Data, and Device Storage",
        body: [
          "The covered word games are designed to work without a required Eclipse Studios account unless a future feature clearly says otherwise.",
          "Game progress, scores, high scores, preferences, settings, hints, timers, and similar gameplay state may be stored locally in your browser or on your device.",
          "Eclipse Studios does not guarantee recovery of local data if you clear browser storage, delete an app, delete app data, change devices, uninstall software, or lose access to local storage."
        ]
      },
      {
        heading: "Apple App Store Terms",
        body: [
          "If you download or use an Eclipse Studios word game through the Apple App Store, Apple is the app distributor and is not a party to these terms.",
          "You are also responsible for following Apple's applicable App Store terms, rules, and usage policies.",
          "Apple has no obligation to provide maintenance or support for the games, but Apple and its subsidiaries are third-party beneficiaries of these terms where required by Apple's platform rules."
        ]
      },
      {
        heading: "Intellectual Property",
        body: [
          "Eclipse Studios owns the game designs, interfaces, artwork, code, written content, puzzle presentation, branding, and related intellectual property in the covered word games except where third-party rights apply.",
          "You may use the games for personal entertainment. You may not copy, redistribute, resell, commercially exploit, or create confusingly similar versions of the games or their content without permission."
        ]
      },
      {
        heading: "Third-Party Content and Word Lists",
        body: [
          "Some gameplay features may use bundled word lists, platform services, browser APIs, operating-system storage, or other third-party components to make the games work.",
          "Third-party materials remain subject to their own rights, licenses, and platform rules where applicable."
        ]
      },
      {
        heading: "Availability, Changes, and Support",
        body: [
          "The games are provided as is and as available. Eclipse Studios does not promise uninterrupted availability, error-free operation, permanent feature availability, or that every puzzle or mode will meet every expectation.",
          "Features, puzzles, modes, scoring, presentation, and platform support may change over time for maintenance, improvements, compatibility, legal, or platform-policy reasons.",
          `Questions or support requests can be sent to ${supportEmail}.`
        ]
      },
      {
        heading: "Privacy",
        body: [
          "The covered word games are designed around local gameplay data and minimal data handling. For details about local storage, diagnostics, third-party services, and your choices, read the Eclipse Games Privacy Policy."
        ],
        links: [{ label: "Read the Eclipse Games Privacy Policy", href: "docs/games/privacy.html" }]
      },
      {
        heading: "Limitation of Liability",
        body: [
          "To the maximum extent allowed by law, Eclipse Studios is not liable for indirect, incidental, special, consequential, exemplary, or punitive damages, including loss of progress, scores, data, access, or enjoyment arising from use of or inability to use the games.",
          "Some jurisdictions do not allow certain limitations, so parts of this section may not apply to you."
        ]
      },
      {
        heading: "Termination",
        body: [
          "You may stop using the games at any time.",
          "Eclipse Studios may suspend, discontinue, or limit access to the games or features where needed for maintenance, security, legal compliance, platform requirements, or misuse."
        ]
      },
      {
        heading: "Changes to These Terms",
        body: [
          "Eclipse Studios may update these terms when the games, web site, app versions, platform rules, or legal requirements change.",
          "Continued use after an update means you accept the updated terms."
        ]
      },
      {
        heading: "Contact",
        body: [`Questions about these terms can be sent to ${supportEmail}.`]
      }
    ]
  },
  "sequences-terms": {
    kind: "Terms",
    appName: "Sequences",
    title: "Sequences Terms of Service",
    updated: "April 28, 2026",
    summary: "Sequences is covered by the unified Eclipse Games Terms of Service.",
    canonicalPath: "docs/sequences/terms.html",
    legacyPath: "terms-of-service.html",
    sections: [
      {
        heading: "Unified Terms",
        body: [
          "Sequences, Gridlock, and Tile Tangles are covered by one Eclipse Games Terms of Service for web and Apple App Store app use."
        ],
        links: [{ label: "Read the Eclipse Games Terms of Service", href: "docs/games/terms.html" }]
      }
    ]
  },
  "eclipse-games-privacy": {
    kind: "Privacy",
    appName: "Eclipse Games",
    title: "Eclipse Games Privacy Policy",
    updated: "April 28, 2026",
    summary: "This policy explains how Sequences, Gridlock, and Tile Tangles handle data on the web and in Apple App Store app versions.",
    canonicalPath: "docs/games/privacy.html",
    legacyPath: "privacy-policy.html",
    sections: [
      {
        heading: "Overview",
        body: [
          "Eclipse Studios respects your privacy. This policy explains how information is handled when you use Sequences, Gridlock, Tile Tangles, or related Eclipse Games experiences on the web or through Apple App Store apps.",
          "The covered word games are designed around local play and minimal data handling. Eclipse Studios does not sell personal data and does not share personal data for cross-context behavioral advertising."
        ]
      },
      {
        heading: "Covered Games and Platforms",
        body: [
          "This policy covers Sequences, Gridlock, and Tile Tangles.",
          "It applies to browser-based web versions, Eclipse Studios web pages used to play those games, and Apple App Store app versions unless a separate product-specific policy says otherwise."
        ]
      },
      {
        heading: "Information Stored Locally",
        body: [
          "The games may store gameplay information locally on your device or in your browser, such as puzzle progress, solved words, current game state, scores, high scores, timers, hints used, settings, preferences, mode choices, and similar gameplay data.",
          "Gridlock may store local high scores and game-state details needed for modes, scoring, word selection, timers, and tile states.",
          "Tile Tangles may store local puzzle state such as tile positions, hints, stars, move counts, timers, and mode choices.",
          "Sequences may store local puzzle progress, guesses, solved rows, selected letters, completion status, settings, and puzzle history where supported."
        ]
      },
      {
        heading: "Information Processed to Run the Games",
        body: [
          "The web versions process gameplay actions in your browser so the games can respond to taps, typing, dragging, timers, scoring, hints, and puzzle completion.",
          "Apple App Store app versions may process similar gameplay state on your device so the app can run correctly.",
          "This gameplay processing is used to provide the game experience, maintain state, improve compatibility, and troubleshoot issues."
        ]
      },
      {
        heading: "Diagnostics and Technical Information",
        body: [
          "The games may use limited technical information needed for crash troubleshooting, performance improvement, security, compatibility, and platform operation.",
          "Technical information may include device or browser type, operating-system version, app version, error details, performance information, or similar diagnostics when provided by the platform or configured app services.",
          "Eclipse Studios uses this information to operate, secure, troubleshoot, and improve the games."
        ]
      },
      {
        heading: "Accounts, Advertising, and Sale of Data",
        body: [
          "The covered word games are designed to work without a required Eclipse Studios account unless a future feature clearly says otherwise.",
          "Eclipse Studios does not use third-party advertising in the covered word games.",
          "Eclipse Studios does not sell personal data.",
          "Eclipse Studios does not share personal data for cross-context behavioral advertising."
        ]
      },
      {
        heading: "Third-Party Services",
        body: [
          "The games may rely on platform or infrastructure services needed for app distribution, hosting, diagnostics, security, storage, or compatibility.",
          "Web versions are hosted as static web pages and may be served through GitHub Pages or similar hosting infrastructure.",
          "Apple App Store app versions may use Apple platform services for distribution, app updates, crash reports, diagnostics, device storage, and App Store functionality according to your Apple settings and Apple's policies.",
          "If infrastructure services such as Firebase are used in a future or app-specific feature, they should be used only for the limited purpose described by that feature and platform configuration. Where retention applies to Firebase-backed data, the current policy target is limited retention of up to 90 days."
        ]
      },
      {
        heading: "Data Sharing",
        body: [
          "Eclipse Studios does not sell personal data and does not share personal data for cross-context behavioral advertising.",
          "Limited technical information may be processed by platform, hosting, diagnostics, or infrastructure providers only as needed to operate, secure, troubleshoot, distribute, or improve the games.",
          "Eclipse Studios may disclose information if required to comply with law, protect rights, investigate misuse, or maintain security."
        ]
      },
      {
        heading: "Your Choices and Controls",
        body: [
          "You can remove locally stored web gameplay data by clearing browser storage for the site, using browser privacy controls, or using any in-game reset controls that may be available.",
          "You can remove locally stored app gameplay data by deleting the app, clearing app data where your platform supports it, or using any in-app reset controls that may be available.",
          "You can control Apple diagnostics and analytics sharing through your Apple device settings."
        ]
      },
      {
        heading: "Children's Privacy",
        body: [
          "The covered word games are designed to avoid collecting personal information from children.",
          "If you believe a child provided personal information through a related support channel, contact Eclipse Studios so we can help."
        ]
      },
      {
        heading: "International Users",
        body: [
          "If you use the games from outside the United States, information may be processed in the United States or other locations where platform, hosting, diagnostic, or infrastructure providers operate.",
          "Where privacy laws provide specific rights, you may contact Eclipse Studios to ask questions or request help with access, deletion, or correction where applicable."
        ]
      },
      {
        heading: "Changes to This Policy",
        body: [
          "Eclipse Studios may update this policy when the games, web site, app versions, platform rules, or legal requirements change.",
          "If new features materially change data practices, this policy should be updated before or when those features are released."
        ]
      },
      {
        heading: "Contact",
        body: [`Privacy questions can be sent to ${supportEmail}.`]
      }
    ]
  },
  "sequences-privacy": {
    kind: "Privacy",
    appName: "Sequences",
    title: "Sequences Privacy Policy",
    updated: "April 28, 2026",
    summary: "Sequences is covered by the unified Eclipse Games Privacy Policy.",
    canonicalPath: "docs/sequences/privacy.html",
    legacyPath: "privacy-policy.html",
    sections: [
      {
        heading: "Unified Privacy Policy",
        body: [
          "Sequences, Gridlock, and Tile Tangles are covered by one Eclipse Games Privacy Policy for web and Apple App Store app use."
        ],
        links: [{ label: "Read the Eclipse Games Privacy Policy", href: "docs/games/privacy.html" }]
      }
    ]
  },
  "spy-privacy": {
    kind: "Privacy",
    appName: "Spy",
    title: "Spy Privacy Policy",
    updated: "October 20, 2025",
    summary: "Spy is an offline pass-the-phone party game with no accounts, ads, analytics, or internet requirement.",
    canonicalPath: "docs/spy/privacy.html",
    legacyPath: "spy-privacy-policy.html",
    sections: [
      {
        heading: "Summary",
        body: [
          "Spy is an offline pass-the-phone party game.",
          "Eclipse Studios does not collect, track, sell, or share personal data through Spy.",
          "Spy does not use accounts, analytics, ads, or internet connectivity."
        ]
      },
      {
        heading: "What Spy Does Not Collect",
        body: [
          "Spy does not collect names, email addresses, phone numbers, contact lists, location data, device identifiers, advertising identifiers, usage analytics, crash analytics, or diagnostics sent to Eclipse Studios or third parties."
        ]
      },
      {
        heading: "Local Data",
        body: [
          "Spy may store local game settings, selected game options, or temporary gameplay state on your device.",
          "This information stays on your device and can be removed by clearing app data where your platform supports it or by deleting the app."
        ]
      },
      {
        heading: "Network, Accounts, Payments, and Permissions",
        body: [
          "Spy does not require network connectivity, user accounts, in-app payments, or subscriptions.",
          "Spy does not request sensitive permissions such as camera, microphone, contacts, photos, location, Bluetooth, or push notifications."
        ]
      },
      {
        heading: "Children's Privacy",
        body: [
          "Because Spy does not collect personal information, Eclipse Studios does not knowingly collect personal information from children through the app."
        ]
      },
      {
        heading: "International Users and Legal Basis",
        body: [
          "Spy does not process personal data. If privacy laws such as GDPR, UK GDPR, or CCPA apply, the relevant basis is that the app does not process personal data."
        ]
      },
      {
        heading: "Changes and Contact",
        body: [
          "If Eclipse Studios adds features that change Spy's data practices, this policy will be updated before or when those features are released.",
          `Questions can be sent to ${supportEmail}.`
        ]
      }
    ]
  },
  "patchit-privacy": {
    kind: "Privacy",
    appName: "PatchIt",
    title: "PatchIt Privacy Policy",
    updated: "April 29, 2025",
    summary: "PatchIt uses limited data needed to report potholes and road issues while avoiding user profiles and personally identifiable information.",
    canonicalPath: "docs/patchit/privacy.html",
    legacyPath: "patchit-privacy-policy.html",
    sections: [
      {
        heading: "Overview",
        body: [
          "PatchIt is developed and maintained by Eclipse Studios. This policy explains how information is handled when you use PatchIt to report potholes and road issues.",
          "PatchIt is designed to collect only the information needed for location-based reporting features."
        ]
      },
      {
        heading: "Information PatchIt Collects",
        body: [
          "PatchIt may use location only when you are actively reporting a pothole or road issue.",
          "PatchIt may collect device type and operating system version for app optimization.",
          "PatchIt may use anonymized crash and performance analytics to improve stability and user experience."
        ]
      },
      {
        heading: "How Information Is Used",
        body: [
          "Location is used to pin pothole and road issue reports accurately on the map.",
          "Device and performance information is used to maintain stability, fix bugs, and improve the app."
        ]
      },
      {
        heading: "Storage and Security",
        body: [
          "PatchIt does not collect personally identifiable information for reports.",
          "Reports are intended to be anonymous and stored without user identity.",
          "Location is accessed only when actively reporting.",
          "Transmissions use industry-standard encryption where data is sent from the app."
        ]
      },
      {
        heading: "Third-Party Services",
        body: [
          "PatchIt may use Apple Maps for map display.",
          "PatchIt may use Firebase for backend and data storage."
        ]
      },
      {
        heading: "Children's Privacy",
        body: [
          "PatchIt is not intended for children under 13. Eclipse Studios does not knowingly collect data from children through PatchIt."
        ]
      },
      {
        heading: "Your Choices",
        body: [
          "You can uninstall PatchIt at any time, which deletes local app data from your device.",
          "Eclipse Studios does not maintain user profiles for PatchIt reports."
        ]
      },
      {
        heading: "Contact",
        body: [`Questions or concerns can be sent to ${supportEmail}.`]
      }
    ]
  },
  "push-the-button-privacy": {
    kind: "Privacy",
    appName: "Push The Button",
    title: "Push The Button Privacy Policy",
    updated: "May 7, 2026",
    summary: "Push The Button is a fictional social debate experience that does not ask for names, email, contacts, location, payment information, or social accounts.",
    canonicalPath: "docs/push-the-button/privacy.html",
    sections: [
      {
        heading: "Overview",
        body: [
          "Push The Button is a fictional social debate experience from Eclipse Studios.",
          "The app is designed to avoid asking for your name, email address, contacts, location, payment information, or social account."
        ]
      },
      {
        heading: "Information Push The Button Does Not Ask For",
        body: [
          "Push The Button does not ask you to create an account.",
          "Push The Button does not ask for your name, email address, phone number, contact list, precise location, payment information, or social media account.",
          "Push The Button does not require you to sign in with Apple, Google, Facebook, or another social provider."
        ]
      },
      {
        heading: "Vote Data",
        body: [
          "If a backend is enabled, Push The Button may submit vote data so the app can count submissions and reveal the fictional debate result after the scheduled reveal time.",
          "Vote data is used only to count submissions, operate the debate experience, prevent obvious duplicate or invalid submissions where technically necessary, and show the final fictional result.",
          "Vote data is not intended to identify you personally."
        ]
      },
      {
        heading: "Device and Technical Information",
        body: [
          "Push The Button may process limited technical information needed to run the app, deliver app updates, host backend features, troubleshoot crashes, prevent abuse, and maintain security.",
          "This may include app version, device or operating-system version, browser or network request information for web use, crash details, or similar diagnostics provided by Apple, hosting providers, or infrastructure services."
        ]
      },
      {
        heading: "How Information Is Used",
        body: [
          "Eclipse Studios uses information from Push The Button to run the fictional debate experience, count votes, reveal scheduled results, troubleshoot problems, improve reliability, maintain security, and respond to support requests.",
          "Eclipse Studios does not use Push The Button vote data to build personal profiles."
        ]
      },
      {
        heading: "Sharing and Sale of Data",
        body: [
          "Eclipse Studios does not sell personal data from Push The Button.",
          "Eclipse Studios does not share Push The Button data for cross-context behavioral advertising.",
          "Limited technical information may be processed by platform, hosting, diagnostics, or infrastructure providers only as needed to operate, secure, troubleshoot, distribute, or improve the app."
        ]
      },
      {
        heading: "Local Storage and Retention",
        body: [
          "Push The Button may store local app state or settings on your device so the experience works correctly.",
          "If backend vote collection is enabled, vote records may be retained for as long as needed to count submissions, reveal the scheduled result, maintain integrity, troubleshoot issues, and operate the feature.",
          "You can remove local app data by deleting the app or clearing site or app storage where your platform supports it."
        ]
      },
      {
        heading: "Children's Privacy",
        body: [
          "Push The Button is designed to avoid asking for personal information from children.",
          "If you believe a child provided personal information through a support channel or app feature, contact Eclipse Studios so we can help."
        ]
      },
      {
        heading: "Changes to This Policy",
        body: [
          "Eclipse Studios may update this policy if Push The Button changes, if backend behavior changes, or if legal or platform requirements change.",
          "If future features materially change data practices, this policy should be updated before or when those features are released."
        ]
      },
      {
        heading: "Contact",
        body: [`Privacy questions can be sent to ${supportEmail}.`]
      }
    ]
  },
  support: {
    kind: "Support",
    appName: "Eclipse Studios",
    title: "Eclipse Studios Support",
    updated: "Current",
    summary: "Get help with Sequences, Spy, PatchIt, or Eclipse Studios documents.",
    canonicalPath: "docs/support.html",
    legacyPath: "user-support.html",
    sections: [
      {
        heading: "Contact Support",
        body: [
          `For questions, feedback, or support requests, email ${supportEmail}.`,
          "Please include the app name, device or platform, and a short description of what happened so we can help faster."
        ],
        links: [{ label: "Email Eclipse Studios Support", href: `mailto:${supportEmail}` }]
      },
      {
        heading: "Response Time",
        body: [
          "Eclipse Studios typically responds to support requests within 24 to 48 hours when possible."
        ]
      }
    ]
  }
};

export const docGroups = [
  {
    appName: "Eclipse Games",
    summary: "Unified policies and terms for Sequences, Gridlock, and Tile Tangles.",
    links: ["eclipse-games-terms", "eclipse-games-privacy"]
  },
  {
    appName: "Spy",
    summary: "Offline party game privacy policy.",
    links: ["spy-privacy"]
  },
  {
    appName: "PatchIt",
    summary: "Road issue reporting privacy policy.",
    links: ["patchit-privacy"]
  },
  {
    appName: "Push The Button",
    summary: "Fictional social debate privacy policy.",
    links: ["push-the-button-privacy"]
  },
  {
    appName: "Support",
    summary: "One support channel for Eclipse Studios apps.",
    links: ["support"]
  }
];
