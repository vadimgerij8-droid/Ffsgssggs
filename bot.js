import telebot
import random
from datetime import datetime
import time

# Your Telegram Bot Token
TOKEN = '8505213082:AAEf6T3Q2a0aXmvVgskK_5vNTRHdXZa0i8Q'

bot = telebot.TeleBot(TOKEN)

# Fantasy world elements
world_name = "Магічний Ліс Ельфів"
bot_name = "Ельфійський Помічник Елві"
holidays = {
    "01-01": "День Нового Листя",
    "14-02": "Свято Чарівних Сердець",
    "01-04": "День Жартівливих Духів",
    "31-10": "Ніч Темних Чар",
    "25-12": "Свято Зимових Світлячків"
}

# Some funny events and news
news_items = [
    "Сьогодні в лісі ельфи влаштували танці з феями! Але один ельф випадково перетворився на жабу. Ха-ха!",
    "Новина: Гігантський гриб виріс біля старого дуба. Тепер там живе родина гномів-туристів.",
    "Смішна подія: Дракон чхнув і запалив ціле поле квітів. Тепер у нас феєрверк з пелюсток!",
    "Увага! Загубився чарівний капелюх. Якщо знайдете, він виконає одне бажання (але тільки смішне).",
    "Сьогоднішня новина: Ельфи винайшли новий еліксир сміху. Пийте обережно – сміятиметеся цілий день!"
]

# Quest states (simple dictionary for user quests)
user_quests = {}  # user_id: {'quest': quest_name, 'step': step}

# Sample quests
quests = {
    "Збір Чарівних Ягід": [
        "Вітаю у квесті 'Збір Чарівних Ягід'! Крок 1: Знайди червону ягоду. Напиши 'знайшов червону'.",
        "Чудово! Крок 2: Знайди синю ягоду. Напиши 'знайшов синю'.",
        "Супер! Крок 3: Змішай їх у еліксир. Напиши 'змішав'.",
        "Квест завершено! Ти отримав чарівний амулет сміху!"
    ],
    "Таємниця Старого Дуба": [
        "Квест 'Таємниця Старого Дуба' починається! Крок 1: Запитай дуба про секрет. Напиши 'дуб, який твій секрет?'.",
        "Дуб шепоче: 'Я ховаю скарб'. Крок 2: Копай біля коренів. Напиши 'копаю'.",
        "Знайшов скриню! Крок 3: Відкрий її. Напиши 'відкриваю'.",
        "Квест завершено! У скрині – вічний запас жартів!"
    ]
}

@bot.message_handler(commands=['start'])
def start(message):
    user_id = message.from_user.id
    today = datetime.now().strftime("%d-%m")
    holiday_msg = ""
    if today in holidays:
        holiday_msg = f"Сьогодні {holidays[today]}! Святкуємо з чарами і сміхом! 🎉"
    
    bot.reply_to(message, f"Привіт, мандрівнику! Я {bot_name} з {world_name}. {holiday_msg}\nЯ розповім тобі новини, смішні історії або почнемо квест? Напиши /news для новин, /fun для смішної події, /quest для квесту.")

@bot.message_handler(commands=['news'])
def news(message):
    random_news = random.choice(news_items)
    bot.reply_to(message, f"Новини з {world_name}: {random_news}")

@bot.message_handler(commands=['fun'])
def fun(message):
    random_fun = random.choice(news_items)
    bot.reply_to(message, f"Смішна подія: {random_fun} 😄")

@bot.message_handler(commands=['quest'])
def start_quest(message):
    user_id = message.from_user.id
    if user_id in user_quests:
        bot.reply_to(message, "Ти вже в квесті! Заверши поточний.")
        return
    
    quest_name = random.choice(list(quests.keys()))
    user_quests[user_id] = {'quest': quest_name, 'step': 0}
    bot.reply_to(message, quests[quest_name][0])

@bot.message_handler(func=lambda message: True)
def handle_message(message):
    user_id = message.from_user.id
    text = message.text.lower()
    
    if user_id in user_quests:
        quest = user_quests[user_id]['quest']
        step = user_quests[user_id]['step']
        expected_responses = {
            "Збір Чарівних Ягід": ["знайшов червону", "знайшов синю", "змішав"],
            "Таємниця Старого Дуба": ["дуб, який твій секрет?", "копаю", "відкриваю"]
        }
        
        if text == expected_responses[quest][step].lower():
            step += 1
            if step < len(quests[quest]):
                bot.reply_to(message, quests[quest][step])
                user_quests[user_id]['step'] = step
            else:
                bot.reply_to(message, quests[quest][-1])
                del user_quests[user_id]
        else:
            bot.reply_to(message, "Хм, це не той крок. Спробуй ще раз!")
        return
    
    # Interactive responses
    responses = {
        "привіт": f"Привіт з {world_name}! Як справи в твоєму світі?",
        "як справи?": "Чудово! Щойно танцював з феями. А в тебе?",
        "розкажи жарт": random.choice(["Чому ельф не грає в хованки? Бо він завжди 'ельфується'!", "Що каже дракон, коли чхає? 'Вогонь!'"]),
        "дякую": "Нема за що! Чари на те й чари, щоб допомагати. ✨"
    }
    
    if text in responses:
        bot.reply_to(message, responses[text])
    else:
        bot.reply_to(message, f"Цікаво! У {world_name} ми не чули про '{text}'. Розкажи більше, або спробуй /news чи /quest.")

# For Replit: Use polling
if __name__ == '__main__':
    while True:
        try:
            bot.polling(none_stop=True)
        except Exception as e:
            print(e)
            time.sleep(15)
