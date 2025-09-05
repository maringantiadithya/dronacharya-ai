
export type Lesson = {
  title: string;
  slug: string;
  description: string;
  subject: string;
  tags: string[];
  imageUrl: string;
  imageAiHint: string;
  slides: {
    title: string;
    content: string;
    imageUrl: string;
    imageAiHint: string;
  }[];
};

export const lessons: Lesson[] = [
  {
    title: 'The Solar System',
    slug: 'the-solar-system',
    description: 'A journey through our solar system, exploring all the planets.',
    subject: 'Science',
    tags: ['Space', 'Planets', 'Astronomy'],
    imageUrl: 'https://picsum.photos/seed/galaxy/800/450',
    imageAiHint: 'solar system',
    slides: [
      {
        title: 'Our Sun',
        content:
          'The Sun is the star at the center of the Solar System. It is a nearly perfect ball of hot plasma, heated to incandescence by nuclear fusion reactions in its core.',
        imageUrl: 'https://picsum.photos/seed/sun/600/400',
        imageAiHint: 'sun space',
      },
      {
        title: 'Mercury',
        content:
          'Mercury is the smallest planet in the Solar System and nearest to the Sun. It is named after the Roman messenger god.',
        imageUrl: 'https://picsum.photos/seed/mercury/600/400',
        imageAiHint: 'planet mercury',
      },
      {
        title: 'Venus',
        content:
          'Venus is the second planet from the Sun. It is a terrestrial planet and is sometimes called Earth\'s "sister planet" because of their similar size, mass, and proximity to the Sun.',
        imageUrl: 'https://picsum.photos/seed/venus/600/400',
        imageAiHint: 'planet venus',
      },
      {
        title: 'Earth',
        content:
          'Our home planet, Earth, is the third planet from the Sun and the only astronomical object known to harbor life.',
        imageUrl: 'https://picsum.photos/seed/earth/600/400',
        imageAiHint: 'planet earth',
      },
      {
        title: 'Mars',
        content:
          'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, being larger than only Mercury. It is often referred to as the "Red Planet".',
        imageUrl: 'https://picsum.photos/seed/mars/600/400',
        imageAiHint: 'planet mars',
      },
    ],
  },
  {
    title: 'Introduction to Algebra',
    slug: 'introduction-to-algebra',
    description: 'Learn the basics of algebra, including variables and equations.',
    subject: 'Mathematics',
    tags: ['Algebra', 'Variables', 'Equations'],
    imageUrl: 'https://picsum.photos/seed/math/800/450',
    imageAiHint: 'math equations',
    slides: [
      {
        title: 'What is a Variable?',
        content: 'In algebra, a variable is a symbol, usually a letter, that represents a number. For example, in x + 2 = 5, x is the variable.',
        imageUrl: 'https://picsum.photos/seed/variable/600/400',
        imageAiHint: 'letter x',
      },
      {
        title: 'Simple Equations',
        content: 'An equation is a statement that two things are equal. The goal is to find the value of the variable that makes the equation true.',
        imageUrl: 'https://picsum.photos/seed/equation/600/400',
        imageAiHint: 'balancing scale',
      },
      {
        title: 'Solving for x',
        content: 'To solve an equation, you need to isolate the variable. If you have x + 3 = 7, you subtract 3 from both sides to find that x = 4.',
        imageUrl: 'https://picsum.photos/seed/solve/600/400',
        imageAiHint: 'chalkboard math',
      },
    ],
  },
  {
    title: 'The Roman Empire',
    slug: 'the-roman-empire',
    description: 'Discover the history of the ancient Roman Empire.',
    subject: 'History',
    tags: ['Rome', 'Ancient History', 'Emperors'],
    imageUrl: 'https://picsum.photos/seed/rome/800/450',
    imageAiHint: 'roman colosseum',
    slides: [
        {
            title: "Founding of Rome",
            content: "According to legend, Rome was founded in 753 BC by Romulus and Remus, twin sons of Mars, the god of war. They were raised by a she-wolf.",
            imageUrl: 'https://picsum.photos/seed/wolf/600/400',
            imageAiHint: 'wolf statue'
        },
        {
            title: "The Roman Republic",
            content: "The Republic was established in 509 BC when the last king of Rome was overthrown. It was governed by elected senators.",
            imageUrl: 'https://picsum.photos/seed/republic/600/400',
            imageAiHint: 'roman forum'
        },
        {
            title: "Julius Caesar",
            content: "A powerful general and statesman, Julius Caesar played a critical role in the events that led to the demise of the Roman Republic and the rise of the Roman Empire.",
            imageUrl: 'https://picsum.photos/seed/caesar/600/400',
            imageAiHint: 'roman statue'
        },
        {
            title: "The Colosseum",
            content: "This large amphitheater in the center of Rome was used for gladiatorial contests and public spectacles. It is an iconic symbol of Imperial Rome.",
            imageUrl: 'https://picsum.photos/seed/colosseum/600/400',
            imageAiHint: 'ancient colosseum'
        }
    ]
  }
];
