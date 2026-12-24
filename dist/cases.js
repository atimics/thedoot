// Clues point to whole fictional conversations. A reply can be the tell.
// The answer is the zero-based index of the correct choice.
const cases = [
  {
    title: 'The rain request',
    brief: 'A ferry passenger wants a private broadcast. “Play the rain again. Leave out that awful whistle.” What goes in the new studio?',
    clues: [
      { id: '2018-2-0', hint: 'Find out how the DJ played the rain.' },
      { id: '2012-2-0', hint: 'Listen for a complaint from the water on opening night.' },
      { id: '2024-2-0', hint: 'Catch the DJ on moving day. Look for a familiar listener.' }
    ],
    question: 'Which moving instructions would make @skipper happy?',
    choices: ['Keep the kettle. Close the window.', 'Take the window. Leave the kettle.', 'Bring the piano. Tune it to A.'],
    answer: 1,
    ending: 'The rain show goes out at six. Halfway across the harbour, the captain puts up an umbrella. Clear skies all the way.',
    reward: 'Headphones'
  },
  {
    title: 'Please hold',
    brief: 'A bill arrives for a twelve-year phone call. The ticket office needs to know if the caller still qualifies for a youth fare.',
    clues: [
      { id: '2018-7-0', hint: 'Look for the call that keeps time like a train.' },
      { id: '2012-7-0', hint: 'Find the original caller. Check who picked up.' },
      { id: '2024-7-0', hint: 'Find out who was on the other end when the caller finally answered.' }
    ],
    question: 'If the voice on the line was twenty in 2012, how old was the same person at the other end in 2024?',
    choices: ['Twenty', 'Twenty-six', 'Thirty-two'],
    answer: 2,
    ending: 'You feed the phone one last coin. Twelve years of change spill out. Somewhere down the line, @platform6 says, “Still here.”',
    reward: 'Railway cap'
  },
  {
    title: 'A wet signature',
    brief: 'The new ferry captain left a flipper print on the contract. The harbour office needs a witness.',
    clues: [
      { id: '2024-11-0', hint: 'Check the retirement announcement for a name with whiskers.' },
      { id: '2018-11-0', hint: 'Who spoke up for the stowaway during the delay?' },
      { id: '2012-11-0', hint: 'Check who welcomed the old captain home on that foggy first crossing.' }
    ],
    question: 'Who welcomed one captain home and gave the next one a job reference?',
    choices: ['@saltwater', '@lowtide', '@bellbird'],
    answer: 0,
    ending: 'The harbour office stamps the contract. The captain promptly takes shore leave. He seems to think you know a good place for lunch.',
    reward: 'Seal companion'
  }
]
