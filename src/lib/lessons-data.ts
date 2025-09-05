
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
    imageUrl: 'https://images.unsplash.com/photo-1545156521-a036e1238bff?w=800&h=450&fit=crop',
    imageAiHint: 'solar system',
    slides: [
      {
        title: 'Our Sun',
        content:
          'The Sun is the star at the center of the Solar System. It is a nearly perfect ball of hot plasma, heated to incandescence by nuclear fusion reactions in its core.',
        imageUrl: 'https://images.unsplash.com/photo-1614726353900-1553c8474276?w=600&h=400&fit=crop',
        imageAiHint: 'sun space',
      },
      {
        title: 'Mercury',
        content:
          'Mercury is the smallest planet in the Solar System and nearest to the Sun. It is named after the Roman messenger god.',
        imageUrl: 'https://images.unsplash.com/photo-1614313519321-a53a1f2072f2?w=600&h=400&fit=crop',
        imageAiHint: 'planet mercury',
      },
      {
        title: 'Venus',
        content:
          'Venus is the second planet from the Sun. It is a terrestrial planet and is sometimes called Earth\'s "sister planet" because of their similar size, mass, and proximity to the Sun.',
        imageUrl: 'https://images.unsplash.com/photo-1614313519321-a53a1f2072f2?w=600&h=400&fit=crop',
        imageAiHint: 'planet venus',
      },
      {
        title: 'Earth',
        content:
          'Our home planet, Earth, is the third planet from the Sun and the only astronomical object known to harbor life.',
        imageUrl: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=600&h=400&fit=crop',
        imageAiHint: 'planet earth',
      },
      {
        title: 'Mars',
        content:
          'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, being larger than only Mercury. It is often referred to as the "Red Planet".',
        imageUrl: 'https://images.unsplash.com/photo-1614313519321-a53a1f2072f2?w=600&h=400&fit=crop',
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
    imageUrl: 'https://images.unsplash.com/photo-1518133910546-b6c28738a572?w=800&h=450&fit=crop',
    imageAiHint: 'math equations',
    slides: [
      {
        title: 'What is a Variable?',
        content: 'In algebra, a variable is a symbol, usually a letter, that represents a number. For example, in x + 2 = 5, x is the variable.',
        imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&h=400&fit=crop',
        imageAiHint: 'letter x',
      },
      {
        title: 'Simple Equations',
        content: 'An equation is a statement that two things are equal. The goal is to find the value of the variable that makes the equation true.',
        imageUrl: 'https://images.unsplash.com/photo-1596495577886-d9256f43233c?w=600&h=400&fit=crop',
        imageAiHint: 'balancing scale',
      },
      {
        title: 'Solving for x',
        content: 'To solve an equation, you need to isolate the variable. If you have x + 3 = 7, you subtract 3 from both sides to find that x = 4.',
        imageUrl: 'https://images.unsplash.com/photo-1453733190371-0a9bedd82893?w=600&h=400&fit=crop',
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
    imageUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&h=450&fit=crop',
    imageAiHint: 'roman colosseum',
    slides: [
        {
            title: "Founding of Rome",
            content: "According to legend, Rome was founded in 753 BC by Romulus and Remus, twin sons of Mars, the god of war. They were raised by a she-wolf.",
            imageUrl: 'https://images.unsplash.com/photo-1591942736110-947723912a7a?w=600&h=400&fit=crop',
            imageAiHint: 'wolf statue'
        },
        {
            title: "The Roman Republic",
            content: "The Republic was established in 509 BC when the last king of Rome was overthrown. It was governed by elected senators.",
            imageUrl: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=600&h=400&fit=crop',
            imageAiHint: 'roman forum'
        },
        {
            title: "Julius Caesar",
            content: "A powerful general and statesman, Julius Caesar played a critical role in the events that led to the demise of the Roman Republic and the rise of the Roman Empire.",
            imageUrl: 'https://images.unsplash.com/photo-1621741151399-a8c9e2239d1b?w=600&h=400&fit=crop',
            imageAiHint: 'roman statue'
        },
        {
            title: "The Colosseum",
            content: "This large amphitheater in the center of Rome was used for gladiatorial contests and public spectacles. It is an iconic symbol of Imperial Rome.",
            imageUrl: 'https://images.unsplash.com/photo-1564590632-4742a73b2984?w=600&h=400&fit=crop',
            imageAiHint: 'ancient colosseum'
        }
    ]
  }
];
