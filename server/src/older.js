// The website’s texts as they were until 22 December 2026. updates.js compares the database with these,
// so the update changes only what nobody has edited in the admin. Made from shared/seed.json; do not edit.
export default {
 "site": {
  "name": "Tajweed Academy",
  "whatsapp": "+92 321 2251019",
  "email": "",
  "sample": true,
  "heroTitle": "Learn the Quran. Live by its light.",
  "heroText": "Read every letter with care, and carry its lessons into everyday life.",
  "heroPhoto": "asset:girl",
  "freebies": [
   {
    "title": "Free trial class (includes level check)",
    "text": "Join a full live class with your teacher, and hear where the student should begin. No payment, no commitment."
   },
   {
    "title": "Free consultation",
    "text": "Not sure where to start? Talk to us about your goals and we will suggest the right course."
   }
  ],
  "cycle": [
   "Amanah",
   "Quran",
   "Tarbiya",
   "Character",
   "Responsibility",
   "Contribution"
  ],
  "ayah": {
   "arabic": "هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ",
   "text": "Are those who know equal to those who do not know?",
   "ref": "Surah Az-Zumar 39:9"
  },
  "steps": [
   {
    "title": "Free trial class (includes level check)",
    "text": "Meet the teacher in a live class. The teacher also checks the student’s level and tells you where to begin. No payment, no commitment."
   },
   {
    "title": "Registration",
    "text": "Happy with the class? Pick your course, your teacher and a schedule that suits you. You pay only now."
   },
   {
    "title": "One-on-one classes",
    "text": "Live lessons with one teacher, at times that suit you."
   }
  ],
  "why": [
   {
    "title": "Quran and Tarbiya together",
    "text": "Children learn to read the Quran, and to live by it."
   },
   {
    "title": "Patient teachers",
    "text": "We correct gently and focus on building a love for the Quran."
   },
   {
    "title": "A strong foundation",
    "text": "We begin with the basics and never rush."
   },
   {
    "title": "Male and female teachers",
    "text": "Female teachers for women and girls. In Quran classes, boys above 8 can learn with a male teacher."
   }
  ],
  "partners": [],
  "pricing": {
   "currency": "$",
   "includes": [
    "Live classes: Quran one-on-one, Tarbiya in a group",
    "A teacher who suits the student",
    "A free trial class before you pay (Quran courses)",
    "Regular progress updates",
    "Class times that can change when needed",
    "Cancel any time"
   ],
   "lengths": [
    30,
    45,
    60
   ],
   "months": [
    {
     "months": 1,
     "off": 0
    },
    {
     "months": 3,
     "off": 4
    },
    {
     "months": 6,
     "off": 7
    }
   ]
  }
 },
 "courses": [
  {
   "id": 1,
   "slug": "quran-for-kids",
   "title": "Quran for Kids",
   "category": "Quran",
   "layout": "standard",
   "pill": "Children",
   "color": "#ffc20e",
   "photo": "asset:boys",
   "tagline": "Learn to read the Quran, with one Tarbiya session included every month.",
   "summary": "Your child reads aloud in a live one-on-one class, and the teacher corrects mistakes gently as they happen. Once a month, the class is a Tarbiya session with a story and a lesson to live by.",
   "facts": [
    "One-on-one",
    "Tarbiya session every month"
   ],
   "stats": [],
   "outcomes": [
    {
     "title": "Letters and sounds",
     "text": "Recognising each letter and saying it correctly."
    },
    {
     "title": "Joining and reading",
     "text": "Reading joined letters and short words with the right vowels."
    },
    {
     "title": "Reading from the Quran",
     "text": "Reading aloud to the teacher, who listens and corrects."
    }
   ],
   "times": "",
   "home": true,
   "sort": 1,
   "published": true,
   "levels": [
    {
     "name": "Beginner",
     "text": "For children who are just starting.\nThe Arabic letters, their shapes and their sounds\nShort and long vowels\nJoining letters into words\nShort surahs by listening and repeating",
     "weeks": ""
    },
    {
     "name": "Intermediate",
     "text": "For children who can join letters.\nReading words and short verses smoothly\nThe first Tajweed rules, explained simply\nReading from the Mushaf with the teacher\nMemorising more short surahs",
     "weeks": ""
    },
    {
     "name": "Advanced",
     "text": "For children who read on their own.\nFluent reading with Tajweed\nLonger surahs and regular revision\nThe meaning of what they read",
     "weeks": ""
    }
   ],
   "why": [
    {
     "title": "Patient teachers",
     "text": "Mistakes are corrected gently, so your child keeps a love for the Quran."
    },
    {
     "title": "Tarbiya every month",
     "text": "One class a month is a Tarbiya session with a story and a lesson to live by."
    },
    {
     "title": "Progress you can see",
     "text": "Regular updates, so you always know how your child is doing."
    }
   ],
   "faqs": [
    {
     "q": "What will my child learn?",
     "a": "To read the Quran correctly, step by step: first the letters and sounds, then joined words, then reading from the Mushaf with Tajweed. Once a month the class is a Tarbiya session."
    },
    {
     "q": "How does the free trial work?",
     "a": "Book a free trial on this page. We contact you to agree a time, then the student joins a full live class with a teacher. There is no payment and no commitment."
    },
    {
     "q": "Are the classes one-on-one?",
     "a": "Yes. Every class is live, with one teacher and one student, so the lesson moves at the student’s own pace."
    },
    {
     "q": "Can we choose a male or female teacher?",
     "a": "Yes. A female teacher teaches women and children, and a male teacher teaches boys above 8. Tell us what you prefer when you book."
    },
    {
     "q": "What do we need for the class?",
     "a": "A phone, tablet or computer with a camera and a steady internet connection, and a quiet place to sit."
    }
   ]
  },
  {
   "id": 3,
   "slug": "kids-tarbiya",
   "title": "Tarbiya for Kids",
   "category": "Tarbiya",
   "layout": "modules",
   "pill": "Ages 7 to 12",
   "color": "#4fd1a5",
   "photo": "asset:girl",
   "tagline": "True stories that build character.",
   "summary": "Islam is a way of life, and it can’t be forced on children. So we inspire them instead, through the true stories of real-life heroes: the prophets and the Rashideen.",
   "facts": [
    "Ages 7 to 12",
    "23 sessions",
    "Live group classes"
   ],
   "stats": [
    [
     "7 to 12",
     "years old"
    ],
    [
     "6",
     "modules"
    ],
    [
     "23",
     "sessions"
    ],
    [
     "60",
     "minutes each"
    ]
   ],
   "outcomes": [
    {
     "title": "Real-life heroes",
     "text": "The stories of the prophets and the Rashideen, told so children can follow them."
    },
    {
     "title": "One lesson to live by",
     "text": "Every session ends with one clear takeaway, such as honesty or patience."
    },
    {
     "title": "Learning by doing",
     "text": "Children act, sort, draw, vote and solve puzzles, so the story stays with them."
    }
   ],
   "times": "",
   "home": true,
   "sort": 2,
   "published": true,
   "levels": [],
   "why": [],
   "faqs": [
    {
     "q": "What age is this course for?",
     "a": "Children aged 7 to 12."
    },
    {
     "q": "Is this a group class?",
     "a": "Yes. Tarbiya is a live online group class, so children learn and do the activities together. Each session is 60 minutes."
    },
    {
     "q": "Who teaches this course?",
     "a": "Rabiyya teaches Tarbiya for Kids, to girls and boys aged 7 to 12."
    }
   ]
  },
  {
   "id": 2,
   "slug": "quran-for-adults",
   "title": "Quran for Adults",
   "category": "Quran",
   "layout": "standard",
   "pill": "Adults",
   "color": "#5bc0eb",
   "photo": "asset:stand",
   "tagline": "It’s never too late to begin.",
   "summary": "Learn to read the Quran from the first letters, at your own pace, with a patient teacher. Sisters learn with a female teacher.",
   "facts": [
    "One-on-one",
    "Female teacher for sisters"
   ],
   "stats": [],
   "outcomes": [
    {
     "title": "Start from zero",
     "text": "No experience needed. We begin with the letters and their sounds."
    },
    {
     "title": "Read with confidence",
     "text": "Practise reading aloud until it feels natural."
    },
    {
     "title": "Learn at your pace",
     "text": "Lessons move on when you are ready, never before."
    }
   ],
   "times": "",
   "home": true,
   "sort": 3,
   "published": true,
   "levels": [
    {
     "name": "Beginner",
     "text": "For adults starting from the very beginning.\nThe Arabic letters and their sounds\nVowels and joining letters\nReading short words with confidence",
     "weeks": ""
    },
    {
     "name": "Intermediate",
     "text": "For adults who can read slowly.\nReading verses smoothly\nTajweed rules, one at a time\nReading from the Mushaf with the teacher",
     "weeks": ""
    },
    {
     "name": "Advanced",
     "text": "For adults who read on their own.\nFluent recitation with Tajweed\nMemorising surahs, if you would like to\nRegular revision",
     "weeks": ""
    }
   ],
   "why": [
    {
     "title": "It’s never too late",
     "text": "Start from the letters, with no one else in the class and no rush."
    },
    {
     "title": "Female teachers for sisters",
     "text": "Sisters learn with a female teacher."
    },
    {
     "title": "Times that fit your day",
     "text": "Pick class times around work and family."
    }
   ],
   "faqs": [
    {
     "q": "I can’t read Arabic at all. Can I still join?",
     "a": "Yes. Many adults start from the letters. The teacher begins at your level and moves at your pace."
    },
    {
     "q": "How does the free trial work?",
     "a": "Book a free trial on this page. We contact you to agree a time, then the student joins a full live class with a teacher. There is no payment and no commitment."
    },
    {
     "q": "Are the classes one-on-one?",
     "a": "Yes. Every class is live, with one teacher and one student, so the lesson moves at the student’s own pace."
    },
    {
     "q": "Can we choose a male or female teacher?",
     "a": "Yes. A female teacher teaches women and children, and a male teacher teaches boys above 8. Tell us what you prefer when you book."
    },
    {
     "q": "What do we need for the class?",
     "a": "A phone, tablet or computer with a camera and a steady internet connection, and a quiet place to sit."
    }
   ]
  },
  {
   "id": 4,
   "slug": "friends-with-allah",
   "title": "Let’s be friends with Allah",
   "category": "Tarbiya",
   "layout": "names",
   "pill": "Children",
   "color": "#b794f6",
   "photo": "asset:father",
   "tagline": "Knowing Allah through 18 of His names, with a short dua for each one.",
   "summary": "The second Tarbiya course. Children get to know Allah through 18 of His names, one name at a time.",
   "facts": [
    "18 names",
    "A dua with each"
   ],
   "stats": [],
   "outcomes": [
    {
     "title": "What the name means",
     "text": ""
    },
    {
     "title": "Where it is mentioned in the Quran",
     "text": ""
    },
    {
     "title": "How Allah is, in the light of that name",
     "text": ""
    },
    {
     "title": "How we can live by it",
     "text": ""
    },
    {
     "title": "A short dua related to the name",
     "text": ""
    }
   ],
   "times": "",
   "home": false,
   "sort": 4,
   "published": false,
   "levels": [],
   "why": [],
   "faqs": []
  }
 ],
 "teachers": [
  {
   "id": 1,
   "slug": "sualeha-maryam",
   "name": "Sualeha Maryam",
   "gender": "female",
   "title": "Quran and Tajweed teacher",
   "photo": "",
   "teaches": "Children and sisters",
   "intro": "Patient and gentle, she teaches every child at their own pace, with examples they love.",
   "bio": "Sualeha Maryam teaches Quran reading and Tajweed to children, from age 4, and to sisters. She shapes each class around the student’s age and personality, corrects mistakes gently, and teaches the basics of Islam alongside recitation. Families describe her as humble, patient and always helpful.",
   "languages": [],
   "subjects": [
    "Quran for Kids",
    "Quran for Adults"
   ],
   "education": [],
   "experience_years": null,
   "joined_year": null,
   "sample": false,
   "sort": 1,
   "published": true
  },
  {
   "id": 2,
   "slug": "rabiyya",
   "name": "Rabiyya",
   "gender": "female",
   "title": "Tarbiya teacher",
   "photo": "",
   "teaches": "Children",
   "intro": "",
   "bio": "",
   "languages": [],
   "subjects": [
    "Tarbiya for Kids"
   ],
   "education": [],
   "experience_years": null,
   "joined_year": null,
   "sample": false,
   "sort": 2,
   "published": true
  }
 ],
 "plans": [
  {
   "id": 1,
   "name": "Quran for Kids",
   "subtitle": "Reading, with a monthly Tarbiya session",
   "rate": 10,
   "unit": "hour",
   "features": [
    "One-on-one",
    "Male or female teacher",
    "Monthly Tarbiya session"
   ],
   "highlight": false,
   "sort": 1,
   "published": true
  },
  {
   "id": 2,
   "name": "Tarbiya for Kids",
   "subtitle": "Stories, lessons and activities",
   "rate": 12,
   "unit": "hour",
   "features": [
    "Ages 7 to 12",
    "23 sessions in 6 modules",
    "Printables included"
   ],
   "highlight": false,
   "sort": 2,
   "published": true
  },
  {
   "id": 3,
   "name": "Quran for Adults",
   "subtitle": "Learn at your own pace",
   "rate": 10,
   "unit": "hour",
   "features": [
    "One-on-one",
    "Female teacher for sisters",
    "Flexible times"
   ],
   "highlight": false,
   "sort": 3,
   "published": true
  }
 ],
 "modules": [
  {
   "id": 1,
   "title": "In the Beginning",
   "sub": "The Very First People",
   "color": "#ff8c61",
   "photo": "asset:garden",
   "sort": 1,
   "sessions": [
    {
     "id": 1,
     "module_id": 1,
     "n": 1,
     "title": "The First Human Ever!",
     "who": "Hazrat Adam & Hazrat Hawwa",
     "topic": "Arrogance",
     "explore": "How Allah created Adam; Adam learning the names of things; the angels bowing; why Shaytan refused",
     "takeaway": "Thinking “I’m better than others” is Shaytan’s trap; humble people win",
     "activity": "Arrogance or Humility? Showdown",
     "how": "Act out real-life scenarios and vote: arrogant or humble?",
     "refs": "Al-Baqarah 2:30–34; Al-A’raf 7:11–18"
    },
    {
     "id": 2,
     "module_id": 1,
     "n": 2,
     "title": "Oops! The Forbidden Tree",
     "who": "Hazrat Adam & Hazrat Hawwa",
     "topic": "Blame & Tauba",
     "explore": "The one tree Allah said not to eat from; Shaytan’s sneaky tricks; Adam saying sorry while Shaytan blamed others; arriving on Earth",
     "takeaway": "Brave people own their mistakes; Allah loves those who say sorry",
     "activity": "“What Should I Do?” Challenge",
     "how": "Pick the best move in each tricky situation: blame, tauba or gratitude?",
     "refs": "Al-A’raf 7:19–25 (dua: 7:23)"
    },
    {
     "id": 3,
     "module_id": 1,
     "n": 3,
     "title": "Two Brothers, Two Choices",
     "who": "Habeel & Qabeel",
     "topic": "Jealousy & Gunah-e-Jariah",
     "explore": "Two sacrifices; one accepted; jealousy growing into the first murder",
     "takeaway": "Jealousy grows if we feed it; our actions ripple out to others, good or bad",
     "activity": "Ripple Effect Game",
     "how": "Drop one action and watch the chain of consequences; spot the good and bad ripples",
     "refs": "Al-Ma’idah 5:27–31; Bukhari 3335"
    },
    {
     "id": 4,
     "module_id": 1,
     "n": 4,
     "title": "Did You Forget Your Salah?",
     "who": "The prophets and their salah",
     "topic": "Salah & Ghaflat",
     "explore": "How the prophets prayed: Ibrahim’s dua for salah, Ismail reminding his family, Allah’s command to Musa; how Shaytan distracts us",
     "takeaway": "Salah is our daily meeting with Allah, and no one should miss it",
     "activity": "Salah Hangman",
     "how": "Guess the words from the whole module before the hangman is complete!",
     "refs": "Ibrahim 14:40; Maryam 19:55, 19:59; Ta-Ha 20:14"
    }
   ]
  },
  {
   "id": 2,
   "title": "Big Boats & Mighty Nations",
   "sub": "Nuh, Hud and Salih",
   "color": "#5bc0eb",
   "photo": "asset:ship",
   "sort": 2,
   "sessions": [
    {
     "id": 5,
     "module_id": 2,
     "n": 5,
     "title": "The Statue Mystery",
     "who": "Pictures or Statues?",
     "topic": "Shirk",
     "explore": "How statues made to remember good people slowly turned into idols people worshipped",
     "takeaway": "Allah is One, and nothing deserves worship but Him; shirk is the biggest sin",
     "activity": "Tawheed or Shirk? Sorting Race",
     "how": "Teams race to sort examples into the right box",
     "refs": "Nuh 71:23; Bukhari 4920"
    },
    {
     "id": 6,
     "module_id": 2,
     "n": 6,
     "title": "The BIG Ship",
     "who": "Hazrat Nuh",
     "topic": "Persistence & Not Following the Crowd",
     "explore": "Prophet Nuh’s 950 years of dawah; building a giant Ark on dry land; the great flood; Nuh’s son who refused to come aboard",
     "takeaway": "Keep going even when everyone laughs; doing right matters more than fitting in",
     "activity": "Build Your Ark",
     "how": "Cut-and-paste your own Ark, where every plank is a quality that keeps you going (printable provided)",
     "refs": "Hud 11:25–48; Al-Ankabut 29:14"
    },
    {
     "id": 7,
     "module_id": 2,
     "n": 7,
     "title": "The Giants Who Thought They Were the Strongest",
     "who": "Hazrat Hud",
     "topic": "Arrogance about Strength",
     "explore": "The mighty people of Aad and their huge buildings; “Who is stronger than us?”; Hud’s warning; the powerful wind",
     "takeaway": "Every strength we have is a gift from Allah, so we use it with thanks, not pride",
     "activity": "“Who Gave Me This?” Treasure Hunt",
     "how": "Find things at home or on screen and trace each gift back to Allah",
     "refs": "Hud 11:50–60; Fussilat 41:15–16"
    },
    {
     "id": 8,
     "module_id": 2,
     "n": 8,
     "title": "The Camel From the Rock",
     "who": "Hazrat Salih",
     "topic": "Keeping a Trust (Amanah)",
     "explore": "The people of Thamud demanding a miracle; a she-camel coming out of a rock; the water-sharing rule; breaking the trust",
     "takeaway": "A promise is a promise, big or small",
     "activity": "Secret Amanah Mission",
     "how": "Each child gets a small “trust” to look after until next session",
     "refs": "Hud 11:61–68; Ash-Shu’ara 26:141–159; Ash-Shams 91:11–15"
    }
   ]
  },
  {
   "id": 3,
   "title": "Best Friends of Allah",
   "sub": "Ibrahim & Yusuf",
   "color": "#4fd1a5",
   "photo": "asset:desert",
   "sort": 3,
   "sessions": [
    {
     "id": 9,
     "module_id": 3,
     "n": 9,
     "title": "The Boy Who Looked at the Stars",
     "who": "Hazrat Ibrahim · Part 1",
     "topic": "Love for Allah",
     "explore": "Searching for Allah through the stars, moon and sun; standing up to the idols; becoming Khalil-ul-Allah, the friend of Allah",
     "takeaway": "The more we get to know Allah, the more we love Him",
     "activity": "“How Well Do You Know Allah?” Match-Up",
     "how": "Match Allah’s attributes to the situations that show them",
     "refs": "Al-An’am 6:74–83; An-Nisa 4:125"
    },
    {
     "id": 10,
     "module_id": 3,
     "n": 10,
     "title": "A Valley, a Spring and a Big Test",
     "who": "Hazrat Ibrahim · Part 2",
     "topic": "Complete Obedience",
     "explore": "Leaving his family in an empty valley; Hajar running and Zamzam bursting out; the dream of sacrifice; building the Kaabah together",
     "takeaway": "Loving Allah means obeying Him, and Allah never lets the obedient down",
     "activity": "Obedience Puzzle",
     "how": "Put the story pieces in order and find the act of obedience in each",
     "refs": "Ibrahim 14:37; As-Saffat 37:99–111; Al-Baqarah 2:127; Bukhari 3364"
    },
    {
     "id": 11,
     "module_id": 3,
     "n": 11,
     "title": "From the Well to the Jail",
     "who": "Hazrat Yusuf · Part 1",
     "topic": "Patience",
     "explore": "Jealous brothers; thrown into a well; sold and taken to Egypt; jailed unfairly; the cellmate who forgot him",
     "takeaway": "When life feels unfair, stay patient and keep making dua",
     "activity": "Sabr Toolbox",
     "how": "Draw or write your own “tools” for when things don’t go your way",
     "refs": "Yusuf 12:4–42"
    },
    {
     "id": 12,
     "module_id": 3,
     "n": 12,
     "title": "The Brothers Come Back",
     "who": "Hazrat Yusuf · Part 2",
     "topic": "Forgiveness",
     "explore": "The king’s strange dream; planning for the drought; the brothers asking for help; Yusuf forgiving them",
     "takeaway": "Forgiving is powerful, and you can forgive while still keeping yourself safe",
     "activity": "“Forgive or Set a Boundary?” Game",
     "how": "Decide what to do in each tricky scenario",
     "refs": "Yusuf 12:43–101 (forgiveness: 12:92)"
    }
   ]
  },
  {
   "id": 4,
   "title": "Brave Hearts",
   "sub": "Musa & Esa",
   "color": "#b794f6",
   "photo": "asset:river",
   "sort": 4,
   "sessions": [
    {
     "id": 13,
     "module_id": 4,
     "n": 13,
     "title": "A Baby in a Basket",
     "who": "Hazrat Musa · Part 1",
     "topic": "Tawakkul",
     "explore": "Cruel Pharaoh; Bani Israel enslaved; Musa’s mother placing him in the river; Allah bringing him back to her",
     "takeaway": "Do your part, then leave the rest to Allah",
     "activity": "Tawakkul Mission",
     "how": "Put the steps in order: take action → make dua → trust Allah → accept the outcome",
     "refs": "Al-Qasas 28:1–13; Ta-Ha 20:38–40"
    },
    {
     "id": 14,
     "module_id": 4,
     "n": 14,
     "title": "The Staff That Became a Snake",
     "who": "Hazrat Musa · Part 2",
     "topic": "Bravery",
     "explore": "Accidentally striking the Qibti man and making tauba; escaping to Madyan; the old man of Madyan (often identified as Prophet Shu’aib); Allah speaking to Musa; facing Pharaoh’s magicians",
     "takeaway": "Real bravery is speaking the truth, even when it’s scary",
     "activity": "Brave or Reckless? Decision Game",
     "how": "Decide which choices are truly brave",
     "refs": "Al-Qasas 28:14–35; Ta-Ha 20:9–36, 20:65–70"
    },
    {
     "id": 15,
     "module_id": 4,
     "n": 15,
     "title": "The Baby Who Spoke",
     "who": "Hazrat Esa",
     "topic": "Humbleness & Meaningful Goals",
     "explore": "Maryam and his miraculous birth; speaking from the cradle; miracles by Allah’s permission; his simple, humble life; the disciples; Allah raising him up",
     "takeaway": "Real honour comes from Allah, not from worldly things, so aim for goals that matter",
     "activity": "Goal Sorter",
     "how": "Sort goals into worldly-only, beneficial and faith-related",
     "refs": "Maryam 19:16–34; Al-Imran 3:45–55; An-Nisa 4:157–158"
    }
   ]
  },
  {
   "id": 5,
   "title": "Our Beloved Prophet ﷺ",
   "sub": "Hazrat Muhammad ﷺ",
   "color": "#f9c74f",
   "photo": "asset:madinah",
   "sort": 5,
   "sessions": [
    {
     "id": 16,
     "module_id": 5,
     "n": 16,
     "title": "The Most Trusted Man in Makkah",
     "who": "Part 1",
     "topic": "Honesty",
     "explore": "Growing up as an orphan under Allah’s care; earning the title Al-Amin; the call from Mount Safa",
     "takeaway": "Honest people are trusted, and Allah rewards honesty",
     "activity": "Honesty Challenge Card",
     "how": "Choose one honest action to practise all week",
     "refs": "Ad-Duha 93:6–8; Bukhari 4770"
    },
    {
     "id": 17,
     "module_id": 5,
     "n": 17,
     "title": "Secret Hideout: The Cave of Thawr",
     "who": "Part 2",
     "topic": "Dependence on Allah",
     "explore": "Hard times in Makkah; the Hijrah escape; hiding in the cave: “Do not grieve, Allah is with us”",
     "takeaway": "When we depend on Allah, we become braver",
     "activity": "“Allah Is With Me” Cards",
     "how": "Write a worry, then why you can trust Allah with it",
     "refs": "At-Tawbah 9:40"
    },
    {
     "id": 18,
     "module_id": 5,
     "n": 18,
     "title": "The Prophet’s ﷺ Kind Visit",
     "who": "Part 3",
     "topic": "Kindness",
     "explore": "Visiting the sick Jewish boy who served him; kindness to the elderly, children and animals",
     "takeaway": "Kindness to everyone is part of our deen",
     "activity": "Kindness Chain",
     "how": "Add a paper link for every kind act and watch the chain grow",
     "refs": "Bukhari 1356"
    },
    {
     "id": 19,
     "module_id": 5,
     "n": 19,
     "title": "Not Too Much, Not Too Little",
     "who": "Part 4",
     "topic": "Moderation & Looking Out for Each Other",
     "explore": "The three companions who wanted to give up everything for worship; his care for the whole Ummah",
     "takeaway": "Islam is balanced; true friends help each other towards Jannah",
     "activity": "Timeline Quiz",
     "how": "Drag the events of the Prophet’s ﷺ life into the right order",
     "refs": "Bukhari 5063; At-Tawbah 9:128"
    }
   ]
  },
  {
   "id": 6,
   "title": "The Four Shining Stars",
   "sub": "The Rashideen",
   "color": "#f78fb3",
   "photo": "asset:stars",
   "sort": 6,
   "sessions": [
    {
     "id": 20,
     "module_id": 6,
     "n": 20,
     "title": "The Best Friend",
     "who": "Hazrat Abu Bakr",
     "topic": "Patience & Companionship",
     "explore": "Travelling with the Prophet ﷺ on the Hijrah; giving everything he had; staying strong after the Prophet’s ﷺ passing; collecting the Quran into one book",
     "takeaway": "Be the friend who stays and helps, in hard times too",
     "activity": "“What Would Abu Bakr Do?”",
     "how": "Generosity and friendship scenarios",
     "refs": "At-Tawbah 9:40; Bukhari 4986"
    },
    {
     "id": 21,
     "module_id": 6,
     "n": 21,
     "title": "The Fearless One",
     "who": "Hazrat Umar",
     "topic": "Bravery & Spirit to Change",
     "explore": "His amazing change of heart; his bravery; the new systems and reforms he started; the accountability story of the cloth",
     "takeaway": "Be proud of your deen, and don’t be afraid to change for the better",
     "activity": "Mindset Makeover",
     "how": "Spot an unhelpful thought and transform it",
     "refs": "Bukhari 3683; Seerah sources"
    },
    {
     "id": 22,
     "module_id": 6,
     "n": 22,
     "title": "The Shy and Generous One",
     "who": "Hazrat Uthman",
     "topic": "Haya & Softness",
     "explore": "His modesty, even the angels felt shy of him; his gentleness; sending one standard copy of the Quran everywhere",
     "takeaway": "You can be gentle and kind while staying firm on your deen",
     "activity": "Haya Flower",
     "how": "Each petal is a way to show haya and gentle behaviour",
     "refs": "Muslim 2401; Bukhari 4987"
    },
    {
     "id": 23,
     "module_id": 6,
     "n": 23,
     "title": "The Young Hero",
     "who": "Hazrat Ali",
     "topic": "Acceptance & Implementation",
     "explore": "The first child to accept Islam; growing up close to the Prophet ﷺ; acting on every rule straight away",
     "takeaway": "Learn it, then live it, straight away",
     "activity": "Learn → Do Challenge",
     "how": "Match what you learnt with how to do it, e.g. miswak with brushing",
     "refs": "Bukhari 3706; Seerah sources"
    }
   ]
  }
 ]
}
