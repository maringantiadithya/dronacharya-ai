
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

const placeholderUrl = (width: number, height: number, text: string) => {
    const cleanText = text.replace(/\s/g, '+');
    return `https://placehold.co/${width}x${height}/EFEFEF/777777/png?text=${cleanText}`;
}

export const lessons: Lesson[] = [
  {
    title: 'The Solar System',
    slug: 'the-solar-system',
    description: 'A journey through our solar system, exploring all the planets.',
    subject: 'Science',
    tags: ['Space', 'Planets', 'Astronomy'],
    imageUrl: placeholderUrl(800, 450, 'Solar System'),
    imageAiHint: 'solar system',
    slides: [
      {
        title: 'Our Sun',
        content:
          'The Sun is the star at the center of the Solar System. It is a nearly perfect ball of hot plasma, heated to incandescence by nuclear fusion reactions in its core.',
        imageUrl: placeholderUrl(600, 400, 'Sun'),
        imageAiHint: 'sun space',
      },
      {
        title: 'Mercury',
        content:
          'Mercury is the smallest planet in the Solar System and nearest to the Sun. It is named after the Roman messenger god.',
        imageUrl: placeholderUrl(600, 400, 'Mercury'),
        imageAiHint: 'planet mercury',
      },
      {
        title: 'Venus',
        content:
          'Venus is the second planet from the Sun. It is a terrestrial planet and is sometimes called Earth\'s "sister planet" because of their similar size, mass, and proximity to the Sun.',
        imageUrl: placeholderUrl(600, 400, 'Venus'),
        imageAiHint: 'planet venus',
      },
      {
        title: 'Earth',
        content:
          'Our home planet, Earth, is the third planet from the Sun and the only astronomical object known to harbor life.',
        imageUrl: placeholderUrl(600, 400, 'Earth'),
        imageAiHint: 'planet earth',
      },
      {
        title: 'Mars',
        content:
          'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, being larger than only Mercury. It is often referred to as the "Red Planet".',
        imageUrl: placeholderUrl(600, 400, 'Mars'),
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
    imageUrl: placeholderUrl(800, 450, 'Algebra'),
    imageAiHint: 'math equations',
    slides: [
      {
        title: 'What is a Variable?',
        content: 'In algebra, a variable is a symbol, usually a letter, that represents a number. For example, in x + 2 = 5, x is the variable.',
        imageUrl: placeholderUrl(600, 400, 'Variable'),
        imageAiHint: 'letter x',
      },
      {
        title: 'Simple Equations',
        content: 'An equation is a statement that two things are equal. The goal is to find the value of the variable that makes the equation true.',
        imageUrl: placeholderUrl(600, 400, 'Equations'),
        imageAiHint: 'balancing scale',
      },
      {
        title: 'Solving for x',
        content: 'To solve an equation, you need to isolate the variable. If you have x + 3 = 7, you subtract 3 from both sides to find that x = 4.',
        imageUrl: placeholderUrl(600, 400, 'Solving for X'),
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
    imageUrl: placeholderUrl(800, 450, 'Roman Empire'),
    imageAiHint: 'roman colosseum',
    slides: [
        {
            title: "Founding of Rome",
            content: "According to legend, Rome was founded in 753 BC by Romulus and Remus, twin sons of Mars, the god of war. They were raised by a she-wolf.",
            imageUrl: placeholderUrl(600, 400, 'Founding of Rome'),
            imageAiHint: 'wolf statue'
        },
        {
            title: "The Roman Republic",
            content: "The Republic was established in 509 BC when the last king of Rome was overthrown. It was governed by elected senators.",
            imageUrl: placeholderUrl(600, 400, 'Roman Republic'),
            imageAiHint: 'roman forum'
        },
        {
            title: "Julius Caesar",
            content: "A powerful general and statesman, Julius Caesar played a critical role in the events that led to the demise of the Roman Republic and the rise of the Roman Empire.",
            imageUrl: placeholderUrl(600, 400, 'Julius Caesar'),
            imageAiHint: 'roman statue'
        },
        {
            title: "The Colosseum",
            content: "This large amphitheater in the center of Rome was used for gladiatorial contests and public spectacles. It is an iconic symbol of Imperial Rome.",
            imageUrl: placeholderUrl(600, 400, 'The Colosseum'),
            imageAiHint: 'ancient colosseum'
        }
    ]
  }
];
