// Группы задают четыре варианта перевода для слов схожей тематики.
const vocabulary = [
  [
    ['focus', 'сосредоточиться', 'Try to ____ on one detail at a time.'],
    ['notice', 'заметить', 'Can you ____ any change in the room?'],
    ['recall', 'вспомнить', 'Close the book and ____ three facts.'],
    ['review', 'пересмотреть', 'We should ____ the plan after the trial.'],
  ],
  [
    ['improve', 'улучшить', 'What could we do to ____ the design?'],
    ['adjust', 'отрегулировать', 'You can ____ the height of the chair.'],
    ['complete', 'завершить', 'We need to ____ the first draft by Monday.'],
    ['reduce', 'сократить', 'A shorter route will ____ the travel time.'],
  ],
  [
    ['goal', 'цель', 'My ____ is to read ten books this year.'],
    ['habit', 'привычка', 'Writing in the evening became a daily ____.'],
    ['effort', 'усилие', 'It takes ____ to lift this heavy box.'],
    ['progress', 'прогресс', 'Compare the two drafts to see your ____.'],
  ],
  [
    ['evidence', 'доказательства', 'The team collected ____ to support its claim.'],
    ['assumption', 'допущение', 'The whole plan rests on the ____ that costs will stay low.'],
    ['pattern', 'закономерность', 'We saw the same ____ in three different datasets.'],
    ['cause', 'причина', 'The report identifies the ____ of the delay.'],
  ],
  [
    ['compare', 'сравнить', 'Use the table to ____ the two offers.'],
    ['predict', 'предсказать', 'Can you ____ what will happen next?'],
    ['measure', 'измерить', 'Use the ruler to ____ the width of the desk.'],
    ['explain', 'объяснить', 'Could you ____ how this device works?'],
  ],
  [
    ['curious', 'любопытный', 'I am ____ about how birds find their way home.'],
    ['willing', 'готовый', 'She is ____ to try a different approach if we ask.'],
    ['patient', 'терпеливый', 'Be ____ while the paint dries.'],
    ['aware', 'осведомлённый', 'Are you ____ of the new deadline?'],
  ],
  [
    ['outline', 'план из основных пунктов', 'Start your talk with a brief ____ of the topics.'],
    ['draft', 'черновик', 'Send me the first ____ of your article.'],
    ['feedback', 'обратная связь', 'We asked the testers for specific ____ about the new screen.'],
    ['constraint', 'ограничение', 'The biggest ____ is our budget.'],
  ],
  [
    ['agreement', 'договорённость', 'Both sides signed the ____ on Friday.'],
    ['concern', 'опасение', 'Her main ____ is that the work may take too long.'],
    ['boundary', 'граница', 'Turning off work messages at night is a clear ____.'],
    ['request', 'просьба', 'He made a polite ____ for more time.'],
  ],
  [
    ['summarize', 'кратко изложить', 'Can you ____ the chapter in two sentences?'],
    ['clarify', 'уточнить', 'Please ____ what you mean by a short report.'],
    ['suggest', 'предложить', 'Can you ____ a place for lunch?'],
    ['listen', 'слушать', 'Please ____ to the entire story before you reply.'],
  ],
  [
    ['balance', 'равновесие', 'She held the rail to keep her ____.'],
    ['pace', 'темп', 'We walked at a steady ____ along the river.'],
    ['strength', 'сила', 'He used all his ____ to push the door open.'],
    ['recovery', 'восстановление', 'The athlete planned an easy day for ____ after the race.'],
  ],
  [
    ['explore', 'исследовать', 'Let us ____ the coast and see what we find.'],
    ['choose', 'выбрать', 'Please ____ one option from the menu.'],
    ['avoid', 'избегать', 'We took a side street to ____ the traffic.'],
    ['share', 'поделиться', 'Would you ____ your notes with the class?'],
  ],
  [
    ['subtle', 'едва заметный', 'There was a ____ difference between the two shades of blue.'],
    ['relevant', 'относящийся к делу', 'Add only facts that are ____ to the question.'],
    ['reliable', 'надёжный', 'We need a ____ source that we can verify.'],
    ['flexible', 'гибкий', 'Our schedule is ____ enough to allow a later start.'],
  ],
  [
    ['glance', 'беглый взгляд', 'One quick ____ at the clock told me I was late.'],
    ['route', 'маршрут', 'We chose a quiet ____ through the park.'],
    ['landmark', 'ориентир', 'Use the tower as a ____ when you give directions.'],
    ['sequence', 'последовательность', 'Copy the movements in the same ____.'],
  ],
]

export const words = vocabulary.flatMap((group) =>
  group.map(([en, ru, cloze]) => ({
    id: en,
    en,
    ru,
    example: cloze.replace('____', en),
    options: group.map(([, translation]) => translation),
    cloze,
  })),
)

export const dialogues = [
  {
    id: 'deadline', title: 'Два срочных запроса',
    situation: 'Коллега просит закончить новый отчёт к вечеру. У тебя уже согласована другая работа на сегодня.',
    options: [
      { reply: 'Постараюсь всё успеть.', feedback: 'Время и приоритеты остаются неясными. Коллега может рассчитывать на оба результата.', good: false },
      { reply: 'Сегодня успеваю закрыть одну задачу. Какой результат критичнее к вечеру? По отчёту могу прислать черновик утром.', feedback: 'Ты обозначил ограничение, запросил приоритет и назвал реальный срок.', good: true },
      { reply: 'Разбирайтесь сами, у меня и так полно задач.', feedback: 'Граница прозвучала, а необходимость согласовать приоритет осталась.', good: false },
    ],
  },
  {
    id: 'listening', title: 'Разговор после встречи',
    situation: 'Подруга говорит, что после выступления ей неловко. Ты ещё не знаешь, что её расстроило.',
    options: [
      { reply: 'Переживать вообще не о чем, ты отлично выступила.', feedback: 'Поощрение может пригодиться позже. Сейчас оно оставляет причину тревоги без внимания.', good: false },
      { reply: 'Наверное, тебе стоило больше репетировать.', feedback: 'Совет опирается на догадку и закрывает возможность узнать, что произошло.', good: false },
      { reply: 'Какой момент остался у тебя в голове? Могу выслушать.', feedback: 'Вопрос помогает уточнить, о чём человек хочет поговорить, и оставляет выбор за ним.', good: true },
    ],
  },
  {
    id: 'interpretation', title: 'Спор о процессе',
    situation: 'Участник команды говорит, что общая таблица усложняет работу. Ты считаешь её полезной.',
    options: [
      { reply: 'Можешь показать, на каком шаге теряешь время? Хочу понять, какую часть упростить.', feedback: 'Вопрос переводит общий спор в обсуждение проверяемого примера.', good: true },
      { reply: 'Остальные справляются. Нужно привыкнуть.', feedback: 'Ты узнаешь мало о проблеме и рискуешь пропустить дефект процесса.', good: false },
      { reply: 'Хорошо, завтра уберём таблицу для всех.', feedback: 'Уступка не выясняет причину и может создать новую проблему для команды.', good: false },
    ],
  },
  {
    id: 'feedback', title: 'Замечание к первому черновику',
    situation: 'Ты смотришь первый черновик коллеги. Два главных аргумента теряются среди примеров.',
    options: [
      { reply: 'Ещё сыровато, переделай.', feedback: 'Оценка звучит ясно, а конкретное изменение остаётся неизвестным.', good: false },
      { reply: 'Я нашёл оба аргумента только в конце. Давай вынесем их в начало и оставим по одному примеру.', feedback: 'Ты описал свой опыт чтения и предложил поправку, которую легко проверить.', good: true },
      { reply: 'Всё отлично, я потом подправлю.', feedback: 'Автор не узнает, где возникла проблема, и следующий черновик может её повторить.', good: false },
    ],
  },
  {
    id: 'delegation', title: 'Своя версия решения',
    situation: 'Ты передаёшь коллеге небольшой проект. Он спрашивает, по какому шаблону работать.',
    options: [
      { reply: 'Скопируй мой шаблон и согласуй со мной каждый шаг.', feedback: 'Шаблон даст опору, а постоянное согласование оставит каждое решение у тебя.', good: false },
      { reply: 'Делай как хочешь, разберёмся вечером.', feedback: 'Свобода есть, но критерии результата и срок остаются неясными.', good: false },
      { reply: 'К четвергу нужна одна страница с двумя вариантами и оценкой стоимости. Форму выбери сам, я доступен для вопросов.', feedback: 'Критерии и срок понятны. Ответственность за подход остаётся у коллеги.', good: true },
    ],
  },
  {
    id: 'boundary', title: 'Просьба в выходной',
    situation: 'Знакомый просит помочь с личной задачей в субботу. Ты оставил этот день для своих дел.',
    options: [
      { reply: 'В субботу не смогу. Могу помочь полчаса в понедельник, если тебе подойдёт.', feedback: 'Ты сообщил о своей доступности и предложил конкретную альтернативу.', good: true },
      { reply: 'Ладно, помогу, раз ты просишь.', feedback: 'Согласие расходится с твоими планами и не даёт собеседнику узнать, что ты занят.', good: false },
      { reply: 'Посмотрим, может быть.', feedback: 'Твои планы остаются подвешенными и у собеседника нет ясного ответа.', good: false },
    ],
  },
]
