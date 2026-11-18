// Twin Trigger Outbreak ("Outbreak" on the home screen) privacy policy and support page.
// Exported as a function of the studio contact address so legalDocs.js can pass
// its supportEmail without a circular import.
export function outbreakDocs(supportEmail) {
  return {
    "outbreak-privacy": {
      kind: "Privacy",
      appName: "Twin Trigger Outbreak",
      title: "Twin Trigger Outbreak Privacy Policy",
      updated: "November 18, 2026",
      summary:
        "Twin Trigger Outbreak needs no account. This policy explains the data used for online co-op, gameplay analytics, cheat prevention, purchase verification, optional Sign in with Apple backups and optional rewarded ads.",
      canonicalPath: "docs/outbreak/privacy/",
      sections: [
        {
          heading: "Overview",
          body: [
            "Effective date: November 18, 2026.",
            "This policy covers Twin Trigger Outbreak (shown as \"Outbreak\" on your home screen), an iPhone and iPad game from Eclipse Studios. It explains what information the game uses, why, and how you can delete it.",
            "You do not need to create an account to play. The solo campaign and free play work with progress saved on your device."
          ]
        },
        {
          heading: "Online play, friends and co-op",
          body: [
            "To make online co-op and friends work, the game stores a small player record on our server, which runs on Supabase and is hosted in the United States. The record contains:",
            "a random player ID created by the game (not linked to your name or email address);",
            "the callsign you type in;",
            "your player level;",
            "your friend code and your friends list;",
            "while you are hosting or joining a game, the public network address (IP address and port) needed to connect players directly to each other.",
            "Game traffic itself is peer to peer: during a match, devices talk directly to each other rather than through our server. As with any direct connection, the other players in your game can see the public network address used for that connection. Your callsign is shown to your friends and to the players in your games.",
            "There is no text or voice chat in the game."
          ]
        },
        {
          heading: "Gameplay analytics",
          body: [
            "The game sends usage events to our own server (Supabase, hosted in the United States). Analytics are on by default. They are tied to a random install ID that the game creates on your device. This ID is not your Apple ID, is not the device advertising identifier, and is not linked to your name.",
            "The events cover: play sessions and how long they last; which screens and buttons are used; runs played (map, mode, waves reached, kills, time played, weapons used and when you go down); level-ups; items used; store pages opened; purchases started, completed or failed; rewarded ads offered and watched; and your device model, OS platform, app version, language and region setting, and screen size.",
            "We use this only to balance the game, find bugs and progression problems, and understand which features are used. Analytics are first-party: they are not sold, not shared with third parties, not used for advertising and not used to track you across other companies' apps or websites."
          ]
        },
        {
          heading: "Cheat prevention",
          body: [
            "When you play online, changes to your in-game currency (cash and crystals earned and spent, and the reason for each change) are recorded against your online player ID on our server. The server keeps the official balance. Unusual gains may be rejected or flagged for review.",
            "This record is used only to keep the game fair and to fix balance problems. It is not used for advertising."
          ]
        },
        {
          heading: "Optional Sign in with Apple",
          body: [
            "Signing in with Apple is optional and lets your progress follow you to other devices. The game asks Apple for no name and no email address. We receive only Apple's anonymous user identifier for the game, which is used to link your online identity and cloud backup to your Apple account. Your callsign is only ever what you type in the game, and it is shown to your friends and to the players in your games.",
            "After you sign in, a backup of your game progress is stored with your player record so it can be restored on another device."
          ]
        },
        {
          heading: "In-app purchases",
          body: [
            "In-app purchases are processed by Apple. We never receive or store your payment card details.",
            "After a purchase, the game sends the App Store receipt for that purchase to our server, which checks it with Apple before the purchase is credited to your account. This prevents fraudulent purchases. The receipt information is used only to verify and credit purchases and to restore them."
          ]
        },
        {
          heading: "Rewarded ads",
          body: [
            "The game offers rewarded ads that you choose to watch in exchange for an in-game reward. Watching them is always optional. These ads are served by Google AdMob. Google may collect device identifiers, coarse location derived from your IP address, and usage and diagnostic data to deliver, measure and secure ads, as described in Google's privacy policy.",
            "The game does not ask for permission to track you across other companies' apps and websites."
          ],
          links: [
            { label: "Google Privacy Policy", href: "https://policies.google.com/privacy" },
            { label: "How Google uses data from apps that use its services", href: "https://policies.google.com/technologies/partner-sites" }
          ]
        },
        {
          heading: "What the game does not collect",
          body: [
            "Twin Trigger Outbreak has no chat and does not access your contacts, photos, microphone, camera or precise location."
          ]
        },
        {
          heading: "Local Network permission",
          body: [
            "iOS may ask for permission to find devices on your local network. The game uses this only to find co-op games on the same Wi-Fi network. Declining only affects finding games on the same Wi-Fi."
          ]
        },
        {
          heading: "How information is used and shared",
          body: [
            "We use the information above only to run and improve the game: to connect players for co-op, show friends lists, back up and restore progress, verify purchases, prevent cheating, and balance the game and fix bugs using analytics. We do not sell personal information, do not share analytics with third parties, and do not use it to build advertising profiles or to track you across other companies' apps and websites.",
            "Service providers process information on our behalf only as described here: Supabase (server, database and analytics storage), Apple (Sign in with Apple, purchase verification and app distribution) and Google AdMob (rewarded ads). We may disclose information if required by law or to protect the security of the game and its players."
          ]
        },
        {
          heading: "Children",
          body: [
            "Twin Trigger Outbreak is not directed at children under 13, and we do not knowingly collect personal information from children under 13. If you believe a child under 13 has provided information through the game, contact us and we will delete it."
          ]
        },
        {
          heading: "Retention and deletion",
          body: [
            "Your player record, cloud backup and currency record are kept until you delete them, or they may be removed after a long period of inactivity. Analytics events are kept for up to 24 months and are not linked to your name.",
            "To delete your data, open Settings > Account > Delete Account in the game. This immediately erases your server record: your online player ID, friend code, friends list, cloud backup and currency record. Progress saved only on your device stays there until you delete the game.",
            "To ask us to delete analytics tied to your install ID, or any other data, contact us. Include your friend code if you have one so we can find your records."
          ]
        },
        {
          heading: "Changes to this policy",
          body: [
            "If the game's data practices change, we will update this policy and its effective date before or when the change is released."
          ]
        },
        {
          heading: "Contact",
          body: [
            `Questions about privacy, or requests to access or delete your data, can be sent to Eclipse Studios at ${supportEmail}.`
          ],
          links: [
            { label: "Email Eclipse Studios", href: `mailto:${supportEmail}?subject=${encodeURIComponent("Twin Trigger Outbreak privacy")}` },
            { label: "Twin Trigger Outbreak support", href: "docs/outbreak/support/" }
          ]
        }
      ]
    },
    "outbreak-support": {
      kind: "Support",
      appName: "Twin Trigger Outbreak",
      title: "Twin Trigger Outbreak Support",
      updated: "November 18, 2026",
      summary: "Get help with Twin Trigger Outbreak: contact the studio, and answers to common questions about friends, co-op, purchases and your account.",
      canonicalPath: "docs/outbreak/support/",
      sections: [
        {
          heading: "Contact support",
          body: [
            `Email ${supportEmail} for help, bug reports or feedback.`,
            "Please mention Twin Trigger Outbreak and include your device, the game version and a short description of what happened. We typically reply within 24 to 48 hours."
          ],
          links: [
            { label: "Email Eclipse Studios Support", href: `mailto:${supportEmail}?subject=${encodeURIComponent("Twin Trigger Outbreak support")}` }
          ]
        },
        {
          heading: "How do I add a friend?",
          body: [
            "Open CO-OP to find your 6-letter friend code. Share it with your friend and have them enter it in CO-OP on their device (or enter theirs on yours)."
          ]
        },
        {
          heading: "How do I join a game?",
          body: [
            "Enter the host's game code, or tap JOIN next to a friend in your friends list while they are hosting. Players on the same Wi-Fi can also find each other's games nearby."
          ]
        },
        {
          heading: "Co-op won't connect",
          body: [
            "Co-op needs every player on the same version of the game. If you cannot join a friend, update Twin Trigger Outbreak from the App Store on all devices and try again."
          ]
        },
        {
          heading: "How do I restore purchases?",
          body: [
            "Go to Armory > BANK > Restore Purchases, signed in to the same Apple Account you used to buy."
          ]
        },
        {
          heading: "How do I back up my progress?",
          body: [
            "Go to Settings > Account > Sign in with Apple. Your progress is then backed up and follows you to other devices where you sign in with the same Apple Account."
          ]
        },
        {
          heading: "Why did my crystals or cash change after going online?",
          body: [
            "When you play online, our server keeps the official balance of your cash and crystals, so your balance may update to match it when you reconnect. Purchases are credited once Apple confirms them. If something looks wrong, email us with your friend code (found in CO-OP) and we will look into it."
          ]
        },
        {
          heading: "How do I delete my account?",
          body: [
            "Go to Settings > Account > Delete Account. This immediately erases your server record, including your player ID, friend code, friends list and cloud backup. You can also email us to ask for deletion."
          ]
        },
        {
          heading: "Privacy",
          body: ["Read how the game handles your information."],
          links: [{ label: "Twin Trigger Outbreak Privacy Policy", href: "docs/outbreak/privacy/" }]
        }
      ]
    }
  };
}
