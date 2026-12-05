// Full test settings.
// The "Full test" card shows on the home screen only when enabled is true.
// Students take the sections in exam order: Listening, Reading, Writing, Speaking.
// Change the exercises below for each new test. Exercise ids:
//   listening: one test id, e.g. 'L1'
//   reading:   three passage ids in Part 1, 2, 3 order, e.g. 'R1-1'
//   writing:   a Task 1 id then a Task 2 id, e.g. 'W1-LG-01', 'W2-OP-01'
//   speaking:  three Part 1 topic ids and one cue card id (the cue card brings its own Part 3 questions)
window.IELTS_FULL_TEST = {
  enabled: true,
  name: 'Test: December 5, 2026',
  listening: 'L17',
  reading: ['R24-2', 'R24-4', 'R24-8'],
  writing: ['W1-DG-31', 'W2-OP-23'],
  speaking: { topics: ['S1-09', 'S1-30', 'S1-55'], card: 'S2-075' }
};
