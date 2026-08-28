/* Topics offered in step 1. `id` is what gets stored and emailed, so changing
   an id changes what past bookings can be matched against — add new topics
   rather than renaming old ones. */

export const TOPICS = [
  {
    id: 'relationship',
    title: 'Relationship',
    titleMr: 'रिलेशनशिप',
    desc: 'Something between you and someone you care about.',
    icon: 'heart',
  },
  {
    id: 'breakup',
    title: 'Breakup',
    titleMr: 'ब्रेकअप',
    desc: 'It ended, and you are still carrying it.',
    icon: 'broken',
  },
  {
    id: 'family',
    title: 'Family',
    titleMr: 'परिवार',
    desc: 'Home, parents, expectations, pressure.',
    icon: 'home',
  },
  {
    id: 'social',
    title: 'Social',
    titleMr: 'सामाजिक',
    desc: 'Friends, comparison, feeling alone in a crowd.',
    icon: 'people',
  },
  {
    id: 'other',
    title: 'Other',
    titleMr: 'इतर काही',
    desc: 'Anything else stuck in your head.',
    icon: 'sparkle',
  },
];

export const TOPIC_IDS = TOPICS.map((t) => t.id);

export function topicLabel(id) {
  const t = TOPICS.find((x) => x.id === id);
  return t ? t.title : '';
}
