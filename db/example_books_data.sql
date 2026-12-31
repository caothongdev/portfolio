-- Example Books Data for Testing
-- Insert these into your Neon Postgres books table after running migrations

INSERT INTO books (
  title,
  author,
  category,
  slug,
  summary,
  content,
  tags,
  rating,
  key_takeaways,
  cover_image,
  published,
  reading_date
) VALUES
(
  'Show Your Work!',
  'Austin Kleon',
  'Self-help',
  'show-your-work',
  '10 ways to share your creativity and get discovered. A bedside book for anyone who wants to thrive in the digital age.',
  '<h2>Introduction</h2><p>Austin Kleon, author of the hit book "Steal Like An Artist", delivers another standout work: Show Your Work! This book is not just a marketing guide for artists, but a manifesto for how to live and work in the digital age.</p><h2>Main Ideas</h2><p>The book is divided into 10 chapters, each a golden rule to help you share your work as effectively as possible.</p>',
  ARRAY['creativity', 'marketing', 'personal-brand', 'sharing'],
  5,
  ARRAY[
    'You do not have to be a genius - Find a community (scenius) instead of trying to be a lone genius',
    'Think process, not product - Audiences want to see how you make it',
    'Share something small every day - Do not wait for a masterpiece',
    'Open up your cabinet of curiosities - Share what inspires you',
    'Tell good stories - Your work does not speak for itself',
    'Teach what you know - Teaching creates connection and credibility',
    'Do not turn into spam - Be a contributor, not an advertiser',
    'Learn to take a punch - Get used to criticism',
    'Sell out - Do not be afraid to make money from your passion',
    'Stick around - The game is a long haul'
  ],
  'https://images-na.ssl-images-amazon.com/images/S/compressed.photo.goodreads.com/books/1404204732i/18290401.jpg',
  true,
  '2024-01-15'
),
(
  'Atomic Habits',
  'James Clear',
  'Self-help',
  'atomic-habits',
  'A guide to building good habits, breaking bad ones, and mastering the tiny actions that deliver extraordinary results.',
  '<h2>Why do habits matter?</h2><p>Habits are automatic actions we repeat every day. If you want to change your life, start by changing your habits.</p><h2>The 4 Laws of Behavior Change</h2><ol><li>Make it Obvious</li><li>Make it Attractive</li><li>Make it Easy</li><li>Make it Satisfying</li></ol>',
  ARRAY['habits', 'productivity', 'self-improvement'],
  5,
  ARRAY[
    'A 1% improvement every day makes you 37 times better after a year',
    'Focus on systems, not goals',
    'Environment matters more than motivation',
    'Identity-based habits: Change WHO you are, not just WHAT you do'
  ],
  'https://m.media-amazon.com/images/I/51Tlm0GZTXL.jpg',
  true,
  '2024-02-20'
),
(
  'Deep Work',
  'Cal Newport',
  'Productivity',
  'deep-work',
  'In an age of distraction, the ability to focus deeply (deep work) is a rare and extremely valuable superpower.',
  '<h2>What is Deep Work?</h2><p>Deep Work is the ability to focus without distraction on a cognitively demanding task. It is a rare and valuable skill in the modern economy.</p><h2>Why Does Deep Work Matter?</h2><p>While most people are busy with email, social media, and pointless meetings, you can create real value by going deep into important work.</p>',
  ARRAY['productivity', 'focus', 'career'],
  5,
  ARRAY[
    'Deep Work = Time x Intensity of focus',
    'Eliminate "Shallow Work" - tasks that do not create value',
    'Build awareness of "Attention Residue" - the cost of constantly switching tasks',
    'Schedule every minute of your day to avoid wasting time'
  ],
  'https://m.media-amazon.com/images/I/41gVN8Ms+pL.jpg',
  true,
  '2023-11-10'
);
