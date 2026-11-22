"""Short, server-graded checks across the main science study areas."""

QUIZZES = [
    {
        'id': 'chemistry',
        'number': '01',
        'title': 'Chemistry & Matter',
        'description': 'Atoms, substances, and changes you can observe.',
        'questions': [
            {
                'prompt': 'What is the smallest basic unit of an element?',
                'choices': ['An atom', 'A cell', 'A rock'],
                'answer': 0,
                'explanation': 'An element is made from one type of atom.',
            },
            {
                'prompt': 'Why is rusting iron a chemical change?',
                'choices': ['The iron changes shape only', 'A new substance forms', 'The iron disappears'],
                'answer': 1,
                'explanation': 'Rust is a new substance formed when iron reacts with oxygen and water.',
            },
        ],
    },
    {
        'id': 'plants-cells',
        'number': '02',
        'title': 'Plants & Cells',
        'description': 'How plants capture energy and what living things are made of.',
        'questions': [
            {
                'prompt': 'Which process lets green plants use light to make sugars?',
                'choices': ['Photosynthesis', 'Evaporation', 'Erosion'],
                'answer': 0,
                'explanation': 'Photosynthesis uses light energy, water, and carbon dioxide to make sugars and releases oxygen.',
            },
            {
                'prompt': 'What is the basic unit of life?',
                'choices': ['A molecule', 'A cell', 'An ecosystem'],
                'answer': 1,
                'explanation': 'Cells are the smallest units that carry out the processes of life.',
            },
        ],
    },
    {
        'id': 'animals-ecosystems',
        'number': '03',
        'title': 'Animals & Ecosystems',
        'description': 'Habitats, food webs, and the roles organisms play.',
        'questions': [
            {
                'prompt': 'What does a decomposer do in an ecosystem?',
                'choices': ['Break down dead material and return nutrients', 'Make sunlight', 'Stop all energy from moving'],
                'answer': 0,
                'explanation': 'Decomposers break down dead organisms and waste, helping nutrients return to the ecosystem.',
            },
            {
                'prompt': 'What is an animal’s habitat?',
                'choices': ['The place where it lives and finds resources', 'Its scientific name', 'The food it eats only'],
                'answer': 0,
                'explanation': 'A habitat is the natural home that provides an organism with resources such as food, water, and shelter.',
            },
        ],
    },
    {
        'id': 'earth-physics',
        'number': '04',
        'title': 'Rocks, Earth & Forces',
        'description': 'Rock formation and the forces that change motion.',
        'questions': [
            {
                'prompt': 'How does an igneous rock form?',
                'choices': ['Sediments are pressed into layers', 'Melted rock cools and solidifies', 'A living thing grows a shell'],
                'answer': 1,
                'explanation': 'Igneous rocks form as molten rock—magma underground or lava at the surface—cools and solidifies.',
            },
            {
                'prompt': 'What can a force do to an object?',
                'choices': ['Change its motion or shape', 'Remove its mass', 'Make it stop existing'],
                'answer': 0,
                'explanation': 'A push or pull can change an object’s speed, direction, or shape.',
            },
        ],
    },
]
