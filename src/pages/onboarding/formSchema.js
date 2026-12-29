export const AUDIO_RULES = {
  extensions: ['.mp3', '.wav', '.m4a'],
  maxBytes: 104857600,
};

// Steps on the "How long will the drop be active?" slider, shortest first.
export const DURATION_STOPS = [
  '1 hour', '2 hours', '3 hours', '6 hours', '12 hours',
  ...Array.from({ length: 30 }, (_, i) => (i === 0 ? '1 day' : `${i + 1} days`)),
];

// Main heading shown on the first page.
export const FORM_TITLE = 'Pull Global Client Onboarding';

export const STEPS = [
  {
    id: 'welcome',
    title: 'Intro',
    fields: [
      { key: 'submitterName', label: 'Who is filling out this form?', type: 'text', required: true },
      {
        key: 'role',
        label: "What's your role?",
        type: 'choice',
        required: true,
        options: ['Label', 'Manager', 'Agent', 'I am the Artist', 'Other'],
      },
      { key: 'email', label: "What's your best email?", type: 'email', required: true },
      { key: 'musicLink', label: 'Please link us to your music or website!', type: 'text', required: true },
      {
        key: 'releaseType',
        label: 'Single or Project?',
        type: 'choice',
        required: true,
        options: ['Single', 'Project'],
      },
      {
        key: 'locationCount',
        label: 'How many locations will you be dropping in?',
        type: 'number',
        required: true,
      },
    ],
  },
  {
    id: 'release',
    title: 'Release Info',
    fields: [
      { key: 'releaseTitle', label: 'Release Title', type: 'text', required: true, width: 'half' },
      { key: 'artistNames', label: 'Artist Name(s)', type: 'text', required: true, width: 'half' },
      {
        key: 'releaseDate',
        label: 'Release Date',
        type: 'date',
        required: true,
        width: 'half',
        // Ticking this box answers the question instead of a date.
        optOut: { key: 'noReleaseDate', label: 'No release date.', answer: 'No release date' },
      },
      {
        key: 'dropDate',
        label: 'Pull Drop Date',
        type: 'date',
        required: true,
        width: 'half',
        // Spans two rows on desktop so Genre sits directly under Release Date.
        tall: true,
        note: 'We recommend that Pull Drops occur before streaming release date.',
      },
      { key: 'genre', label: 'Genre', type: 'text', required: true, width: 'half' },
      { key: 'audioFiles', label: 'Audio File(s)', type: 'audio', required: true, width: 'full' },
    ],
  },
  {
    id: 'goals',
    title: 'Your Goals',
    fields: [
      {
        key: 'dropLocation',
        label: "Pick one location you'd like to drop. Get specific, add more details later in the form if needed:",
        type: 'location',
        required: true,
        width: 'half',
        // Map coordinates are saved here when the client picks a suggestion.
        coordsKey: 'dropCoordinates',
        note: 'We may choose to add your song to other locations that we think will generate traffic!',
      },
      { key: 'goLiveTime', label: 'What time will it go live?', type: 'time', required: true, width: 'half' },
      {
        key: 'dropDuration',
        label: 'How long will the drop be active?',
        type: 'duration',
        required: true,
        width: 'half',
        default: '1 day',
      },
      {
        key: 'tips',
        label: 'Would you like to enable tips on your drop?',
        type: 'choice',
        required: true,
        width: 'half',
        options: ['Yes', 'No'],
      },
      {
        key: 'demographics',
        label: "Please list some target fan demographics you'd like to prioritize for these drops.",
        type: 'paragraph',
        required: true,
        width: 'full',
      },
      {
        key: 'locationIdeas',
        label:
          'Do you have more locations in mind for the song(s) you\'ve submitted? If yes, please relay them below. Otherwise, put "N/A." Get specific.',
        type: 'paragraph',
        required: true,
        width: 'full',
      },
      { key: 'heardAbout', label: 'How did you hear about the platform?', type: 'paragraph', required: false, width: 'full' },
      {
        key: 'dataReport',
        label: 'Are you interested in receiving a data report about your drop? (fees may apploy, listener emails are provided free of charge)',
        type: 'choice',
        required: true,
        width: 'full',
        options: ['Yes', 'No'],
      },
      { key: 'specialRequests', label: 'Do you have any special requests for this drop?', type: 'paragraph', required: false, width: 'full' },
    ],
  },
];
