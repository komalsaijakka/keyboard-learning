from django.core.management.base import BaseCommand
from apps.curriculum.models import Lesson


LESSONS = [
    {
        "level": "Beginner",
        "order": 1,
        "title": "Meet the Home Row",
        "description": "Learn where your fingers rest on the keyboard.",
        "instructions": (
            "Place your left fingers on A, S, D, F and your right "
            "fingers on J, K, L, semicolon. Keep your thumbs near "
            "the spacebar. Relax your hands and look at the screen."
        ),
        "practice_text": "asdf jkl; asdf jkl; fj dk sl a; jf kd ls",
        "estimated_minutes": 5,
    },
    {
        "level": "Beginner",
        "order": 2,
        "title": "Left Hand Home Row",
        "description": "Practice using the four fingers of your left hand.",
        "instructions": (
            "Keep your right hand relaxed. Practice reaching the "
            "left home-row keys without looking at the keyboard."
        ),
        "practice_text": "asdf fdsa asdf fdsa sad fad dad lad",
        "estimated_minutes": 5,
    },
    {
        "level": "Beginner",
        "order": 3,
        "title": "Right Hand Home Row",
        "description": "Build control over your right-hand fingers.",
        "instructions": (
            "Keep your left hand on its home position. Use your "
            "right fingers to reach J, K, L and semicolon."
        ),
        "practice_text": "jkl; ;lkj jkl; ;lkj ask fall hall",
        "estimated_minutes": 5,
    },
    {
        "level": "Beginner",
        "order": 4,
        "title": "Home Row Combinations",
        "description": "Coordinate both hands while typing patterns.",
        "instructions": (
            "Use both hands together. Return each finger to the "
            "home row after pressing another key."
        ),
        "practice_text": "sad fall ask flask; dad had a salad",
        "estimated_minutes": 7,
    },
    {
        "level": "Beginner",
        "order": 5,
        "title": "Introduce the Spacebar",
        "description": "Learn to separate words with the spacebar.",
        "instructions": (
            "Use either thumb to press the spacebar. Keep your "
            "other fingers close to the home row."
        ),
        "practice_text": "a sad lad had a salad; ask a lad",
        "estimated_minutes": 5,
    },
    {
        "level": "Beginner",
        "order": 6,
        "title": "Home Row Review",
        "description": "Combine your new skills in a short passage.",
        "instructions": (
            "Type slowly and accurately. Focus on finger placement "
            "and avoid looking down at the keyboard."
        ),
        "practice_text": (
            "A lad had a salad. Ask Dad. "
            "A flask falls. A sad lad asks Dad."
        ),
        "estimated_minutes": 7,
    },

    {
        "level": "Intermediate",
        "order": 1,
        "title": "Reach the Top Row",
        "description": "Learn to reach the top row while keeping your fingers anchored.",
        "instructions": "Start with your fingers on the home row. Reach upward to the keys above each finger, then return to the home row.",
        "practice_text": "qwer uiop qwer uiop we were quiet",
        "estimated_minutes": 6,
    },
    {
        "level": "Intermediate",
        "order": 2,
        "title": "Reach the Bottom Row",
        "description": "Build control over the bottom-row keys.",
        "instructions": "Keep your wrists relaxed. Reach down from the home row to the bottom row, then return your fingers to their resting positions.",
        "practice_text": "zxcv nm zxcv nm mix many nice words",
        "estimated_minutes": 6,
    },
    {
        "level": "Intermediate",
        "order": 3,
        "title": "Combine All Letter Rows",
        "description": "Move smoothly between the top, home, and bottom rows.",
        "instructions": "Use the correct fingers for each key. Focus on smooth movement and accuracy rather than speed.",
        "practice_text": "quick brown fox jumps over the lazy dog",
        "estimated_minutes": 7,
    },
    {
        "level": "Intermediate",
        "order": 4,
        "title": "Capital Letters",
        "description": "Practice using Shift to type uppercase letters.",
        "instructions": "Use the opposite hand's Shift key when capitalizing a letter. Keep your other fingers near their home positions.",
        "practice_text": "My Name Is Alex. We Learn Every Day.",
        "estimated_minutes": 6,
    },
    {
        "level": "Intermediate",
        "order": 5,
        "title": "Punctuation Practice",
        "description": "Learn to type common punctuation marks.",
        "instructions": "Practice commas, periods, question marks, and apostrophes. Remember to use Shift when necessary.",
        "practice_text": "Hello, friend. How are you? I am doing well.",
        "estimated_minutes": 7,
    },
    {
        "level": "Intermediate",
        "order": 6,
        "title": "Intermediate Paragraph",
        "description": "Combine all your skills in a complete paragraph.",
        "instructions": "Type the paragraph carefully. Use correct capitalization, punctuation, and finger placement.",
        "practice_text": "Learning to type takes time. Practice every day, stay relaxed, and focus on accuracy. Your speed will improve with patience.",
        "estimated_minutes": 8,
    },

        {
        "level": "Advanced",
        "title": "Numbers and Number Row",
        "description": "Build confidence typing numbers using the top number row.",
        "instructions": "Keep your fingers near the home row. Reach for each number with the correct finger and return to the home position.",
        "practice_text": "12345 67890 2026 31415 98765",
        "estimated_minutes": 7,
        "order": 1,
    },
    {
        "level": "Advanced",
        "title": "Symbols and Special Characters",
        "description": "Practice typing common symbols accurately.",
        "instructions": "Use Shift when needed. Practice symbols slowly before increasing your speed.",
        "practice_text": "! @ # $ % ^ & * ( )",
        "estimated_minutes": 7,
        "order": 2,
    },
    {
        "level": "Advanced",
        "title": "Advanced Punctuation",
        "description": "Improve control of punctuation in longer sentences.",
        "instructions": "Focus on capitalization, quotation marks, commas, and punctuation placement.",
        "practice_text": 'She asked, "Are you ready?" I replied, "Yes, let us begin."',
        "estimated_minutes": 8,
        "order": 3,
    },
    {
        "level": "Advanced",
        "title": "Typing Long Paragraphs",
        "description": "Develop consistency when typing longer passages.",
        "instructions": "Maintain a steady rhythm. Avoid looking at the keyboard and prioritize accuracy.",
        "practice_text": "Typing is a valuable skill that improves with regular practice. Stay focused, maintain good posture, and use the correct fingers. With patience and consistency, your typing will become faster and more accurate.",
        "estimated_minutes": 10,
        "order": 4,
    },
    {
        "level": "Advanced",
        "title": "Speed and Accuracy Challenge",
        "description": "Combine speed and accuracy in a focused exercise.",
        "instructions": "Type at a comfortable pace. Avoid rushing, and correct mistakes by practicing carefully.",
        "practice_text": "A skilled typist balances speed with accuracy. Consistent practice builds confidence and creates better results.",
        "estimated_minutes": 8,
        "order": 5,
    },
    {
        "level": "Advanced",
        "title": "Professional Typing Practice",
        "description": "Practice a realistic professional passage.",
        "instructions": "Use proper finger placement, capitalization, punctuation, and spacing throughout the passage.",
        "practice_text": "Dear Team, Thank you for your hard work and dedication. Please review the attached report and share your feedback by Friday. Best regards, Alex.",
        "estimated_minutes": 10,
        "order": 6,
    },
]


class Command(BaseCommand):
    help = "Create the initial Keypath beginner curriculum."

    def handle(self, *args, **options):
        created_count = 0

        for lesson_data in LESSONS:
            lesson, created = Lesson.objects.update_or_create(
                level=lesson_data["level"],
                order=lesson_data["order"],
                defaults=lesson_data,
            )

            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f"Created: {lesson.title}"
                    )
                )
            else:
                self.stdout.write(
                    f"Already exists/updated: {lesson.title}"
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Curriculum setup complete. "
                f"{created_count} new lessons created."
            )
        )