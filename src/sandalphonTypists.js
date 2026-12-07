/* Every passage below is real output from the Sandalphon engine (the build behind the "Try it here" box)
 for exactly these keystrokes, typed one key at a time. Each pair is [what was typed, what it became when
 the space was pressed]; `back` lists earlier words that typing this one repaired, as [index, new word].
 Speeds are milliseconds between keys, the low and high ends of a random pause. */

export const typists = [
  {
    id: "student",
    label: "Student",
    pace: "Fast and messy",
    keyDelay: [38, 82],
    passages: [
      [
        ["i", "I"], ["hvae", "have"], ["a", "a"], ["tset", "test"], ["tomorow", "tomorrow"], ["and", "and"],
        ["i", "I"], ["havent", "haven't"], ["startd", "started"], ["studyign", "studying"], ["yet.", "yet."],
        ["can", "Can"], ["soemone", "someone"], ["send", "send"], ["me", "me"], ["teh", "the"],
        ["notes", "notes"], ["form", "form"], ["wendesday?", "Wednesday?", { back: [[17, "from"]] }],
        ["i", "I"], ["thnik", "think"], ["the", "the"], ["profesor", "professor"], ["said", "said"],
        ["it", "it"], ["was", "was"], ["all", "all"], ["from", "from"], ["chpater", "chapter"],
        ["seven.", "seven."]
      ],
      [
        ["my", "My"], ["essya", "essay"], ["is", "is"], ["due", "due"], ["on", "on"], ["firday", "Friday"],
        ["and", "and"], ["i", "I"], ["dont", "don't"], ["thnik", "think"], ["ill", "I'll"],
        ["finsih", "finish"], ["it", "it"], ["in", "in"], ["tiem.", "time."], ["i", "I"], ["stil", "still"],
        ["need", "need"], ["a", "a"], ["few", "few"], ["mroe", "more"], ["sources", "sources"], ["and", "and"],
        ["the", "the"], ["introdcution", "introduction"], ["is", "is"], ["way", "way"], ["too", "too"],
        ["lnog", "long"], ["becuase", "because"], ["i", "I"], ["keep", "keep"], ["addign", "adding"],
        ["stuff.", "stuff."]
      ],
      [
        ["does", "Does"], ["anyoen", "anyone"], ["know", "know"], ["if", "if"], ["the", "the"],
        ["libary", "library"], ["is", "is"], ["oepn", "open"], ["late", "late"], ["tonihgt?", "tonight?"],
        ["i", "I"], ["want", "want"], ["to", "to"], ["get", "get"], ["a", "a"], ["gruop", "group"],
        ["togther", "together"], ["to", "to"], ["wrok", "work"], ["on", "on"], ["the", "the"],
        ["chemsitry", "chemistry"], ["lab", "lab"], ["reprot", "report"], ["before", "before"],
        ["monady.", "Monday."]
      ],
    ],
  },
  {
    id: "writer",
    label: "Writer",
    pace: "Steady, but the fingers still slip",
    keyDelay: [62, 108],
    passages: [
      [
        ["she", "She"], ["stood", "stood"], ["at", "at"], ["the", "the"], ["windwo", "window"], ["for", "for"],
        ["a", "a"], ["long", "long"], ["tiem,", "time,"], ["wathcing", "watching"], ["the", "the"],
        ["rain", "rain"], ["rnu", "rnu"], ["down", "down"], ["the", "the", { back: [[12, "run"]] }],
        ["galss.", "glass."], ["somewhere", "Somewhere"], ["bleow,", "below,"], ["a", "a"], ["car", "car"],
        ["door", "door"], ["shut", "shut"], ["and", "and"], ["someoen", "someone"], ["laughed.", "laughed."]
      ],
      [
        ["the", "The"], ["hosue", "house"], ["had", "had"], ["been", "been"], ["emtpy", "empty"],
        ["since", "since"], ["the", "the"], ["wniter.", "winter."], ["dust", "Dust"], ["covred", "covered"],
        ["every", "every"], ["surfcae,", "surface,"], ["and", "and"], ["the", "the"], ["clcoks", "clocks"],
        ["had", "had"], ["all", "all"], ["stopepd", "stopped"], ["at", "at"], ["the", "the"], ["same", "same"],
        ["minute.", "minute."]
      ],
      [
        ["he", "He"], ["wanted", "wanted"], ["to", "to"], ["tell", "tell"], ["her", "her"],
        ["everyting,", "everything,"], ["but", "but"], ["the", "the"], ["wrods", "words"], ["would", "would"],
        ["not", "not"], ["coem.", "come."], ["so", "So"], ["he", "he"], ["said", "said"],
        ["nothign,", "nothing,"], ["and", "and"], ["the", "the"], ["silecne", "silence"],
        ["setled", "settled"], ["between", "between"], ["them", "them"], ["liek", "like"], ["snow.", "snow."]
      ],
    ],
  },
  {
    id: "teacher",
    label: "Teacher",
    pace: "Unhurried, typing on a laptop",
    keyDelay: [55, 100],
    passages: [
      [
        ["remidner:", "Reminder:"], ["the", "the"], ["feild", "field"], ["trip", "trip"], ["froms", "froms"],
        ["are", "are"], ["due", "due", { back: [[4, "forms"]] }], ["on", "on"], ["thrusday.", "Thursday."],
        ["plaese", "Please"], ["make", "make"], ["sure", "sure"], ["your", "your"], ["chlid", "child"],
        ["brings", "brings"], ["a", "a"], ["packed", "packed"], ["lucnh", "lunch"], ["and", "and"], ["a", "a"],
        ["wtaer", "water"], ["botle.", "bottle."]
      ],
      [
        ["plese", "Please"], ["read", "read"], ["chapetrs", "chapters"], ["four", "four"], ["and", "and"],
        ["five", "five"], ["befor", "before"], ["class", "class"], ["on", "on"], ["tuesady.", "Tuesday."],
        ["we", "We"], ["will", "will"], ["discsus", "discuss"], ["the", "the"], ["main", "main"],
        ["charcters", "characters"], ["and", "and"], ["wirte", "write"], ["a", "a"], ["short", "short"],
        ["respnse", "response"], ["togehter.", "together."]
      ],
      [
        ["graet", "Great"], ["work", "work"], ["on", "on"], ["the", "the"], ["prjects", "projects"],
        ["this", "this"], ["week,", "week,"], ["everyoen.", "everyone."], ["i", "I"], ["was", "was"],
        ["realy", "really"], ["impresesd", "impressed"], ["by", "by"], ["how", "how"], ["much", "much"],
        ["effrot", "effort"], ["you", "you"], ["all", "all"], ["put", "put"], ["itno", "into"], ["the", "the"],
        ["reserach.", "research."]
      ],
    ],
  },
  {
    id: "work",
    label: "At work",
    pace: "Quick emails between meetings",
    keyDelay: [46, 90],
    passages: [
      [
        ["hi", "Hi"], ["sarah,", "Sarah,"], ["thanks", "thanks"], ["for", "for"], ["sendign", "sending"],
        ["the", "the"], ["reprot", "report"], ["over.", "over."], ["i", "I"], ["had", "had"], ["a", "a"],
        ["qucik", "quick"], ["look", "look"], ["and", "and"], ["it", "it"], ["seems", "seems"],
        ["fien,", "fine,"], ["but", "but"], ["can", "can"], ["we", "we"], ["go", "go"],
        ["throught", "through"], ["the", "the"], ["nubmers", "numbers"], ["togehter", "together"],
        ["on", "on"], ["monday?", "Monday?"]
      ],
      [
        ["i", "I"], ["got", "got"], ["the", "the"], ["slieds", "slides"], ["form", "form"], ["the", "the"],
        ["meeting,", "meeting,", { back: [[4, "from"]] }], ["so", "so"], ["ill", "ill"], ["send", "send"],
        ["tehm", "them", { back: [[8, "I'll"]] }], ["round", "round"], ["after", "after"],
        ["lunch.", "lunch."], ["the", "The"], ["numbres", "numbers"], ["this", "this"], ["month", "month"],
        ["look", "look"], ["much", "much"], ["beter", "better"], ["than", "than"], ["we", "we"],
        ["expetced.", "expected."]
      ],
      [
        ["just", "Just"], ["a", "a"], ["haeds", "heads"], ["up", "up"], ["that", "that"], ["the", "the"],
        ["meetign", "meeting"], ["has", "has"], ["been", "been"], ["moevd", "moved"], ["to", "to"],
        ["the", "the"], ["aftrenoon.", "afternoon."], ["let", "Let"], ["me", "me"], ["knwo", "know"],
        ["if", "if"], ["that", "that"], ["doesnt", "doesn't"], ["work", "work"], ["for", "for"],
        ["you", "you"], ["and", "and"], ["ill", "I'll"], ["find", "find"], ["anohter", "another"],
        ["time.", "time."]
      ],
    ],
  },
  {
    id: "developer",
    label: "Developer",
    pace: "Very fast, very sloppy",
    keyDelay: [32, 66],
    passages: [
      [
        ["the", "The"], ["biuld", "build"], ["is", "is"], ["failign", "failing"], ["on", "on"],
        ["main", "main"], ["agian.", "again."], ["looks", "Looks"], ["liek", "like"], ["someone", "someone"],
        ["mergde", "merged"], ["without", "without"], ["runnign", "running"], ["the", "the"],
        ["tests,", "tests,"], ["so", "so"], ["im", "I'm"], ["goign", "going"], ["to", "to"],
        ["reverrt", "revert"], ["it", "it"], ["and", "and"], ["open", "open"], ["an", "an"],
        ["isue.", "issue."]
      ],
      [
        ["teh", "The"], ["fucntion", "function"], ["was", "was"], ["retruning", "returning"], ["null", "null"],
        ["becuase", "because"], ["the", "the"], ["cahce", "cache"], ["was", "was"], ["emtpy", "empty"],
        ["on", "on"], ["the", "the"], ["frist", "first"], ["request.", "request."], ["i", "I"],
        ["addde", "added"], ["a", "a"], ["chekc", "check"], ["and", "and"], ["wroet", "wrote"], ["a", "a"],
        ["test", "test"], ["for", "for"], ["it.", "it."]
      ],
      [
        ["the", "The"], ["api", "API"], ["retruns", "returns"], ["json", "JSON"], ["but", "but"],
        ["the", "the"], ["cleint", "client"], ["expects", "expects"], ["xml,", "XML,"], ["so", "so"],
        ["i", "I"], ["wroet", "wrote"], ["a", "a"], ["smal", "small"], ["adapter.", "adapter."],
        ["its", "Its"], ["not", "not", { back: [[15, "It's"]] }], ["prety", "pretty"], ["but", "but"],
        ["it", "it"], ["wroks", "works"], ["for", "for"], ["now,", "now,"], ["i", "I"],
        ["promsie.", "promise."]
      ],
    ],
  },
];
