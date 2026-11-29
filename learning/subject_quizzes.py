"""Topic-specific 20-question assessments from the subject study guides."""

from .subjects import SUBJECTS

SUBJECT_QUIZZES = {}
QUESTION_STEMS = (
    'Which statement accurately describes {topic}?',
    'While reviewing {topic}, which idea should you remember?',
    'Which option would be accurate in a summary of {topic}?',
    'A learner is explaining {topic}. Which fact belongs in the explanation?',
    'Which claim about {topic} is supported by the study guide?',
    'Which principle is correctly connected with {topic}?',
    'Which statement would help someone understand {topic}?',
    'When revising {topic}, which idea is correct?',
    'Which fact is useful evidence about {topic}?',
    'Which sentence gives a sound description of {topic}?',
)

for slug, subject in SUBJECTS.items():
    quizzes = []
    for topic_index, topic in enumerate(subject['topics']):
        facts = topic['sentences']
        questions = []
        for index in range(20):
            answer_text = facts[index % len(facts)]
            distractors = [fact for fact in facts if fact != answer_text]
            # Rotate within the same topic to keep distractors relevant, and
            # rotate the answer position to avoid a visible pattern.
            start = (index * 7 + topic_index * 3) % len(distractors)
            choices = [distractors[(start + step * 3) % len(distractors)] for step in range(3)]
            answer_position = (index * 3 + topic_index) % 4
            choices.insert(answer_position, answer_text)
            questions.append({
                'prompt': QUESTION_STEMS[index % len(QUESTION_STEMS)].format(topic=topic['title']),
                'clue': ' '.join(answer_text.split()[:7]) + ' …',
                'choices': choices,
                'answer': answer_position,
                'explanation': answer_text,
            })
        quizzes.append({
            'id': f'{slug}_{topic_index + 1}',
            'title': topic['title'],
            'description': f"A focused 20-question check based on {topic['title'].lower()}.",
            'questions': questions,
        })
    SUBJECT_QUIZZES[slug] = quizzes
