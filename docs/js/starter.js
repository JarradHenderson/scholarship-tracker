// Jarrad's starting list. The backend seeds the Scholarships tab with these
// rows the first time it creates the tab. Deadlines marked "estimated" come
// from last year's cycle; confirm them when the new application opens.
export const STARTER_SCHOLARSHIPS = [
  {
    id: 's_kdl_black_gold',
    name: 'KDL Foundation Black & Gold Scholarship',
    sponsor: 'KDL Foundation, Inc. (Kappa Delta Lambda Chapter, Alpha Phi Alpha)',
    url: 'https://docs.google.com/forms/d/1k6KlS1OojwT9oRzP7LV3-SDiQa5POJJV37Tg499QtuQ/viewform',
    amount: '1000',
    deadline: '2027-04-16',
    requirements: 'application form, one-page resume, official transcript, essays (750 words max each), college acceptance letter, head/shoulder photo, GPA 3.0+',
    local: 'yes',
    status: 'Researching',
    notes: 'Deadline estimated: the 2025 packet was due (postmarked) Fri Apr 18, 2025. Greater Lansing area graduating seniors. Multiple $1,000 awards. Questions: KDLF.Chair@gmail.com.',
  },
  {
    id: 's_naacp_lansing_ftl',
    name: 'NAACP Lansing Branch Free to Learn Scholarship',
    sponsor: 'NAACP Lansing Branch',
    url: 'https://naacplansing.org/site/wp-content/uploads/NAACP-Lansing-Branch-Website-Updates_Scholarships-04.15.2026.pdf',
    amount: '',
    deadline: '2027-04-15',
    requirements: 'live in Ingham, Eaton or Clinton County, NAACP member 30+ days before deadline, graduating senior, GPA 2.5+, under 26, African-American or person of color, U.S. resident or citizen',
    local: 'yes',
    status: 'Researching',
    notes: 'Deadline estimated: the 2026 round closed Apr 15, 2026 at 5 p.m. EST. Join the NAACP at least 30 days before the deadline. Amount not listed. Questions: education@naacplansing.org. Late or incomplete applications are not considered.',
  },
];
