// The mock exams. Each form is a fixed list of held-out items (questions/mock-d*.js), in the order shown.
// `v` is the version in use, `vs` holds the id list of every version ever shipped: a saved result is drawn
// from the version it was sat with. Never edit a shipped list or reorder an item's options (a test pins
// both): add a new version, and give a changed item a new id. `need`: Studied objectives before it is suggested.
const FORMS = [
  { id: "full-1", title: "Full mock 1", min: 180, need: 56, v: 1, vs: {
    1: [
      "mock-8.4-01", "mock-4.3-05", "mock-2.5-01", "mock-1.10-01", "mock-4.2-05", "mock-5.3-02", "mock-1.1-01", "mock-1.2-01",
      "mock-2.4-02", "mock-6.4-02", "mock-8.3-03", "mock-4.1-03", "mock-8.4-02", "mock-3.5-02", "mock-1.3-01", "mock-2.3-01",
      "mock-8.3-02", "mock-1.8-02", "mock-5.6-01", "mock-3.6-02", "mock-7.9-02", "mock-3.10-05", "mock-6.1-02", "mock-1.5-01",
      "mock-7.8-01", "mock-5.4-02", "mock-6.5-01", "mock-2.1-02", "mock-1.4-02", "mock-5.5-01", "mock-1.4-01", "mock-5.2-01",
      "mock-1.11-02", "mock-6.5-03", "mock-7.4-01", "mock-2.6-01", "mock-6.4-01", "mock-4.3-02", "mock-3.6-01", "mock-4.2-02",
      "mock-2.4-01", "mock-1.9-01", "mock-3.7-02", "mock-5.5-03", "mock-5.6-03", "mock-1.6-01", "mock-5.1-02", "mock-5.4-03",
      "mock-7.9-01", "mock-6.3-02", "mock-4.1-05", "mock-6.5-02", "mock-6.1-03", "mock-5.4-01", "mock-2.2-02", "mock-2.5-03",
      "mock-8.1-03", "mock-6.3-01", "mock-1.12-01", "mock-8.5-01", "mock-7.7-01", "mock-7.13-01", "mock-6.2-01", "mock-1.1-02",
      "mock-7.6-01", "mock-2.6-02", "mock-1.9-02", "mock-1.7-01", "mock-7.14-01", "mock-4.3-01", "mock-1.8-01", "mock-3.5-01",
      "mock-7.3-01", "mock-6.2-03", "mock-1.12-02", "mock-1.6-02", "mock-6.4-03", "mock-7.5-01", "mock-3.2-01", "mock-7.2-01",
      "mock-2.3-02", "mock-3.1-01", "mock-4.2-01", "mock-8.2-01", "mock-8.4-03", "mock-3.3-01", "mock-3.10-02", "mock-2.1-01",
      "mock-1.11-01", "mock-6.1-01", "mock-8.2-02", "mock-4.1-02", "mock-5.2-02", "mock-3.7-01", "mock-2.5-02", "mock-8.1-02",
      "mock-5.5-02", "mock-7.12-01", "mock-4.3-04", "mock-4.2-04", "mock-5.3-01", "mock-8.5-02", "mock-6.3-03", "mock-8.3-01",
      "mock-6.2-02", "mock-7.11-01", "mock-5.1-01", "mock-3.4-02", "mock-7.15-01", "mock-8.1-01", "mock-3.9-01", "mock-5.6-02",
      "mock-4.3-03", "mock-4.1-04", "mock-5.2-03", "mock-3.8-01", "mock-3.2-02", "mock-4.2-03", "mock-1.10-02", "mock-4.1-06",
      "mock-7.10-01", "mock-7.1-01", "mock-4.1-01", "mock-2.2-01", "mock-3.4-01"
    ]
  } },
  { id: "full-2", title: "Full mock 2", min: 180, need: 56, v: 1, vs: {
    1: [
      "mock-5.2-06", "mock-3.2-03", "mock-6.3-06", "mock-6.2-06", "mock-1.3-02", "mock-4.1-10", "mock-1.5-02", "mock-8.4-05",
      "mock-2.6-03", "mock-1.2-03", "mock-1.3-03", "mock-2.2-04", "mock-5.3-05", "mock-3.10-03", "mock-2.4-04", "mock-4.2-06",
      "mock-7.11-02", "mock-8.5-05", "mock-8.2-04", "mock-8.1-04", "mock-6.2-04", "mock-2.2-03", "mock-5.5-04", "mock-4.1-09",
      "mock-4.3-08", "mock-7.9-03", "mock-4.2-09", "mock-7.7-02", "mock-5.1-03", "mock-6.3-05", "mock-4.3-09", "mock-3.8-02",
      "mock-2.4-03", "mock-1.8-03", "mock-6.1-05", "mock-8.2-05", "mock-1.2-04", "mock-4.1-07", "mock-5.4-04", "mock-2.6-04",
      "mock-8.4-04", "mock-5.3-04", "mock-3.6-03", "mock-7.5-02", "mock-8.3-05", "mock-1.9-03", "mock-6.1-06", "mock-4.2-10",
      "mock-1.10-03", "mock-6.5-05", "mock-2.1-03", "mock-7.14-02", "mock-6.5-06", "mock-4.1-11", "mock-1.5-03", "mock-8.2-03",
      "mock-3.3-03", "mock-1.5-04", "mock-8.3-04", "mock-7.15-02", "mock-2.3-04", "mock-3.1-03", "mock-4.3-07", "mock-2.2-05",
      "mock-4.2-07", "mock-5.3-03", "mock-5.2-04", "mock-4.3-06", "mock-3.8-04", "mock-7.1-02", "mock-3.9-02", "mock-7.13-02",
      "mock-2.1-04", "mock-4.3-11", "mock-7.4-02", "mock-6.2-05", "mock-3.7-04", "mock-3.4-03", "mock-8.5-04", "mock-5.4-05",
      "mock-6.4-04", "mock-7.10-02", "mock-7.12-02", "mock-8.1-05", "mock-5.3-06", "mock-4.1-08", "mock-7.2-02", "mock-5.1-05",
      "mock-5.6-04", "mock-3.9-03", "mock-8.2-06", "mock-1.6-03", "mock-1.2-02", "mock-6.4-06", "mock-3.5-03", "mock-1.12-03",
      "mock-2.3-03", "mock-8.5-03", "mock-1.11-03", "mock-3.7-03", "mock-1.9-04", "mock-5.5-05", "mock-7.6-02", "mock-6.1-04",
      "mock-1.11-04", "mock-5.1-04", "mock-7.8-02", "mock-1.7-02", "mock-2.4-05", "mock-7.3-02", "mock-7.15-03", "mock-3.3-02",
      "mock-1.7-03", "mock-4.3-10", "mock-3.8-03", "mock-1.4-03", "mock-1.1-03", "mock-4.2-08", "mock-6.3-04", "mock-5.2-05",
      "mock-5.6-05", "mock-3.1-02", "mock-6.5-04", "mock-6.4-05", "mock-2.5-07"
    ]
  } },
  { id: "half-1", title: "Half mock", min: 90, need: 31, v: 1, vs: {
    1: [
      "mock-1.6-04", "mock-3.5-04", "mock-1.10-04", "mock-3.6-04", "mock-7.1-03", "mock-3.2-04", "mock-6.5-07", "mock-3.10-04",
      "mock-1.8-04", "mock-4.1-12", "mock-8.4-06", "mock-5.4-06", "mock-1.3-04", "mock-6.3-08", "mock-8.1-06", "mock-6.3-07",
      "mock-4.2-11", "mock-5.1-06", "mock-6.2-07", "mock-4.3-14", "mock-6.4-07", "mock-7.4-03", "mock-5.6-06", "mock-3.3-04",
      "mock-7.13-03", "mock-7.5-03", "mock-1.7-04", "mock-3.1-04", "mock-8.5-06", "mock-6.1-08", "mock-1.7-05", "mock-8.2-07",
      "mock-2.2-06", "mock-1.1-04", "mock-8.3-06", "mock-2.6-05", "mock-5.6-07", "mock-4.2-12", "mock-5.4-07", "mock-3.4-04",
      "mock-5.5-06", "mock-4.2-13", "mock-2.3-05", "mock-8.5-07", "mock-4.3-12", "mock-5.1-07", "mock-2.5-05", "mock-4.3-13",
      "mock-7.2-03", "mock-3.9-04", "mock-2.5-06", "mock-1.4-04", "mock-5.3-07", "mock-4.1-13", "mock-7.6-03", "mock-7.7-03",
      "mock-1.12-04", "mock-7.11-03", "mock-2.1-05", "mock-6.1-07"
    ]
  } }
];
