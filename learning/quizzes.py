"""Short, server-graded checks for the Study Hub science guide."""

QUIZZES = [
    {
        'id': 'solar-system',
        'number': '01',
        'title': 'Map the Solar System',
        'description': 'Check the order and basic features of our planetary neighborhood.',
        'questions': [
            {
                'prompt': 'Which planet is closest to the Sun?',
                'choices': ['Venus', 'Mercury', 'Earth'],
                'answer': 1,
                'explanation': 'Mercury is the innermost planet; Venus comes next.',
            },
            {
                'prompt': 'Which planet is the largest in our solar system?',
                'choices': ['Saturn', 'Neptune', 'Jupiter'],
                'answer': 2,
                'explanation': 'Jupiter is the largest planet in our solar system.',
            },
            {
                'prompt': 'Which group contains the four rocky inner planets?',
                'choices': [
                    'Mercury, Venus, Earth, and Mars',
                    'Earth, Mars, Jupiter, and Saturn',
                    'Jupiter, Saturn, Uranus, and Neptune',
                ],
                'answer': 0,
                'explanation': 'The four inner planets are Mercury, Venus, Earth, and Mars.',
            },
        ],
    },
    {
        'id': 'motion-seasons',
        'number': '02',
        'title': 'Motion, Orbits & Seasons',
        'description': 'Tell rotation from revolution and explore what causes the seasons.',
        'questions': [
            {
                'prompt': 'What causes day and night on Earth?',
                'choices': ['Earth rotating on its axis', 'Earth orbiting the Sun', 'The Moon orbiting Earth'],
                'answer': 0,
                'explanation': 'As Earth rotates, your location turns toward and away from sunlight.',
            },
            {
                'prompt': 'What is the main reason Earth has seasons?',
                'choices': ['Earth moves much closer to the Sun in summer', 'Earth’s axis is tilted as it orbits the Sun', 'Clouds trap more heat in summer'],
                'answer': 1,
                'explanation': 'Earth’s tilted axis changes how directly sunlight reaches each hemisphere during the year.',
            },
            {
                'prompt': 'What keeps a planet in orbit around the Sun?',
                'choices': ['The Sun’s gravity continually changes its direction', 'There is no gravity in space', 'The planet’s atmosphere pushes it around'],
                'answer': 0,
                'explanation': 'A planet keeps moving forward while the Sun’s gravity continually bends its path into an orbit.',
            },
        ],
    },
    {
        'id': 'space-observations',
        'number': '03',
        'title': 'Think Like a Space Scientist',
        'description': 'Practice using evidence, observations, and clear scientific ideas.',
        'questions': [
            {
                'prompt': 'The Sun is best described as…',
                'choices': ['a planet', 'a star', 'a moon'],
                'answer': 1,
                'explanation': 'The Sun is the star at the center of our solar system.',
            },
            {
                'prompt': 'Which statement is a testable prediction?',
                'choices': ['Mars is the most interesting planet', 'If a surface is darker, it may warm faster in sunlight', 'Space is beautiful'],
                'answer': 1,
                'explanation': 'A testable prediction describes an outcome that observations or an experiment can check.',
            },
            {
                'prompt': 'Why do scientists compare observations from different missions?',
                'choices': ['To check patterns using more evidence', 'To make every planet look the same', 'To avoid recording results'],
                'answer': 0,
                'explanation': 'Independent observations help scientists check whether a pattern is reliable.',
            },
        ],
    },
]
