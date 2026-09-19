/**
 * Diaspora — the download page.
 */

export const DOWNLOAD = {
  intro:
    'Diaspora is a mobile app. There is no web version and nothing to sign up for on this site — everything happens in the app, on the phone you already carry around.',
  benefits: [
    {
      title: 'Free to download, free to use',
      detail:
        'Housing, jobs, marketplace, guides, events, messaging — all of it, at no cost. Promotion is the only thing that is paid, and it is optional.',
    },
    {
      title: 'Built around where you are',
      detail:
        'Set your location and a radius, and the app shows you what is genuinely near you rather than a global feed.',
    },
    {
      title: 'You control what you share',
      detail:
        'Verify what you choose to verify, decide who sees it, and set how precisely your location appears.',
    },
    {
      title: 'No phone number handed out',
      detail:
        'Message sellers, landlords and employers inside the app. Message requests keep strangers out of your inbox.',
    },
  ],
  steps: [
    { title: 'Choose your platform', detail: 'Android or iPhone — the same app, built for both.' },
    { title: 'Install', detail: 'A couple of minutes on a normal connection.' },
    {
      title: 'Create your profile',
      detail: 'Verify your phone number, and add whatever else you want to.',
    },
    {
      title: 'Choose your community',
      detail: 'Where you live now, and where you are from. Both matter.',
    },
    { title: 'Start exploring', detail: 'Set your radius and see what is around you.' },
  ],
} as const;
