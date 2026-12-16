import type { EnglishLevel, FeedbackVerdict, NativeLanguage, ScenarioCategory, SourceLanguage } from '../types';

export interface LanguageOption {
  code: NativeLanguage;
  label: string;
  short: string;
  englishName: string;
  locale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ru', label: 'Русский', short: 'RU', englishName: 'Russian', locale: 'ru-RU' },
  { code: 'uk', label: 'Українська', short: 'UK', englishName: 'Ukrainian', locale: 'uk-UA' },
  { code: 'en', label: 'English', short: 'EN', englishName: 'English', locale: 'en-US' },
  { code: 'es', label: 'Español', short: 'ES', englishName: 'Spanish', locale: 'es-ES' },
  { code: 'de', label: 'Deutsch', short: 'DE', englishName: 'German', locale: 'de-DE' },
  { code: 'fr', label: 'Français', short: 'FR', englishName: 'French', locale: 'fr-FR' },
];

export const LEVELS: EnglishLevel[] = ['A2', 'B1', 'B2', 'C1'];

export interface UiStrings {
  tabs: {
    practice: string;
    vocabulary: string;
    history: string;
    settings: string;
  };
  scenarios: {
    heading: string;
    subheading: string;
    levelLabel: string;
    continueLabel: string;
    continueAction: string;
    chooseAction: string;
    startAction: string;
    customTitle: string;
    customSubtitle: string;
    customAction: string;
    customSheetTitle: string;
    customFormatLabel: string;
    customTopicLabel: string;
    customTopicPlaceholder: string;
    customStart: string;
    backToFormats: string;
    countLabel: (n: number) => string;
    focusPrefix: string;
    startingDialogue: string;
    languageButtonAria: string;
    languageSheetTitle: string;
  };
  categories: Record<ScenarioCategory, string>;
  dialogue: {
    back: string;
    finish: string;
    summary: string;
    goalLabel: string;
    tapHint: string;
    listen: string;
    stopAudio: string;
    translate: string;
    hideTranslation: string;
    review: string;
    verdicts: Record<FeedbackVerdict, string>;
    howToAnswer: string;
    inputPlaceholder: string;
    send: string;
    recordStart: string;
    recordStop: string;
    recording: string;
    transcribing: string;
    typing: string;
    preparing: string;
    retry: string;
    close: string;
    micDenied: string;
    micUnsupported: string;
    railTitle: string;
    railEmpty: string;
    railTabBrief: string;
    railTabCoach: string;
    railTabHint: string;
  };
  feedback: {
    title: string;
    yourReply: string;
    naturalEnglish: string;
    languageNotes: string;
    softSkills: string;
    whatWorked: string;
    tryNext: string;
    alternative: string;
    noLanguageIssues: string;
  };
  hint: {
    title: string;
    loading: string;
    strategyLabel: string;
    optionsLabel: string;
    usePhrase: string;
  };
  summary: {
    title: string;
    loading: string;
    strengths: string;
    nextFocus: string;
    keyPhrases: string;
    save: string;
    saved: string;
    done: string;
    continueChat: string;
  };
  wordPopup: {
    loading: string;
    baseForm: string;
    transcriptionLabel: string;
    alsoMeans: string;
    example: string;
    save: string;
    saved: string;
    remove: string;
    listen: string;
    close: string;
  };
  vocabulary: {
    heading: string;
    subheading: string;
    searchPlaceholder: string;
    reviewButton: string;
    count: (n: number) => string;
    emptyTitle: string;
    emptyBody: string;
    emptyAction: string;
    noMatches: string;
    deleteConfirm: string;
    cancel: string;
    removeAria: string;
    cardReveal: string;
    cardTapHint: string;
    cardNext: string;
    cardDone: string;
    cardExit: string;
    cardProgress: (current: number, total: number) => string;
    reviewCompleteTitle: string;
    reviewCompleteBody: string;
    reviewAgain: string;
  };
  history: {
    heading: string;
    subheading: string;
    emptyTitle: string;
    emptyBody: string;
    emptyAction: string;
    replies: (n: number) => string;
    completed: string;
    inProgress: string;
    deleteConfirm: string;
    cancel: string;
    removeAria: string;
  };
  settings: {
    heading: string;
    subheading: string;
    languageTitle: string;
    languageHint: string;
    levelTitle: string;
    levelDescriptions: Record<EnglishLevel, string>;
    preferencesTitle: string;
    showPhoneticTitle: string;
    showPhoneticHint: string;
    autoSpeakTitle: string;
    autoSpeakHint: string;
    storageTitle: string;
    storageNote: string;
    clearHistory: string;
    clearConfirm: string;
    cancel: string;
    cleared: string;
  };
  translation: {
    sheetTitle: string;
    sectionTitle: string;
    sectionHint: string;
    toggleLabel: string;
    fromLabel: string;
    toLabel: string;
    autoLabel: string;
    autoShort: string;
    swapAria: string;
    interfaceTitle: string;
    disabledNote: string;
    pairAria: string;
    tapHintPair: (from: string, to: string) => string;
  };
}

function pluralSlavic(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const UI_STRINGS: Record<NativeLanguage, UiStrings> = {
  ru: {
    tabs: {
      practice: 'Практика',
      vocabulary: 'Словарь',
      history: 'История',
      settings: 'Настройки',
    },
    scenarios: {
      heading: 'Выберите разговор',
      subheading: 'Спокойная практика английского и уверенного общения.',
      levelLabel: 'Уровень',
      continueLabel: 'Последний диалог',
      continueAction: 'Продолжить',
      chooseAction: 'Открыть',
      startAction: 'Начать',
      customTitle: 'Своя ситуация',
      customSubtitle: 'Подготовьтесь к конкретному звонку, интервью или разговору.',
      customAction: 'Задать тему',
      customSheetTitle: 'Своя ситуация',
      customFormatLabel: 'Формат беседы',
      customTopicLabel: 'О чём хотите поговорить',
      customTopicPlaceholder: 'Например: попросить о повышении или обсудить перенос отпуска',
      customStart: 'Начать диалог',
      backToFormats: 'Все форматы',
      countLabel: (n) => pluralSlavic(n, 'сценарий', 'сценария', 'сценариев'),
      focusPrefix: 'Фокус',
      startingDialogue: 'Готовим диалог…',
      languageButtonAria: 'Выбрать язык перевода',
      languageSheetTitle: 'Язык интерфейса и переводов',
    },
    categories: {
      business: 'Деловая беседа',
      meeting: 'Рабочее совещание',
      everyday: 'Повседневный разговор',
    },
    dialogue: {
      back: 'Назад',
      finish: 'Завершить',
      summary: 'Итоги',
      goalLabel: 'Задача',
      tapHint: 'Нажмите на любое слово, чтобы увидеть перевод и транскрипцию.',
      listen: 'Озвучить',
      stopAudio: 'Остановить',
      translate: 'Перевод',
      hideTranslation: 'Скрыть перевод',
      review: 'Разбор ответа',
      verdicts: {
        great: 'Точно и естественно',
        good: 'Хорошо, можно чуть точнее',
        polish: 'Есть пара улучшений',
      },
      howToAnswer: 'Как ответить?',
      inputPlaceholder: 'Напишите ответ на английском…',
      send: 'Отправить',
      recordStart: 'Надиктовать ответ',
      recordStop: 'Остановить запись',
      recording: 'Идёт запись…',
      transcribing: 'Распознаём речь…',
      typing: 'Собеседник отвечает…',
      preparing: 'Подготавливаем первую реплику…',
      retry: 'Повторить',
      close: 'Закрыть',
      micDenied: 'Нет доступа к микрофону. Разрешите запись в настройках браузера или введите ответ текстом.',
      micUnsupported: 'Запись голоса недоступна в этом браузере.',
      railTitle: 'Помощь в диалоге',
      railEmpty: 'Нажмите «Как ответить?» перед отправкой или «Разбор ответа» под своей репликой.',
      railTabBrief: 'Контекст',
      railTabCoach: 'Разбор',
      railTabHint: 'Подсказка',
    },
    feedback: {
      title: 'Разбор ответа',
      yourReply: 'Ваш вариант',
      naturalEnglish: 'Естественнее по-английски',
      languageNotes: 'На что обратить внимание',
      softSkills: 'Софт-скиллы и тон',
      whatWorked: 'Что сработало хорошо',
      tryNext: 'Как сделать сильнее',
      alternative: 'Другой вариант фразы',
      noLanguageIssues: 'Звучит грамотно и естественно для этой ситуации.',
    },
    hint: {
      title: 'Как ответить',
      loading: 'Подбираем стратегию и фразы…',
      strategyLabel: 'Подход',
      optionsLabel: 'Варианты на английском',
      usePhrase: 'Подставить',
    },
    summary: {
      title: 'Итоги разговора',
      loading: 'Подводим итоги диалога…',
      strengths: 'Что получилось хорошо',
      nextFocus: 'Над чем поработать дальше',
      keyPhrases: 'Полезные фразы',
      save: 'Сохранить',
      saved: 'В словаре',
      done: 'К сценариям',
      continueChat: 'Вернуться в диалог',
    },
    wordPopup: {
      loading: 'Переводим слово…',
      baseForm: 'начальная форма',
      transcriptionLabel: 'Произношение',
      alsoMeans: 'Также',
      example: 'Пример',
      save: 'В словарь',
      saved: 'Сохранено',
      remove: 'Убрать',
      listen: 'Произнести',
      close: 'Закрыть',
    },
    vocabulary: {
      heading: 'Словарь',
      subheading: 'Сохранённые слова и фразы из ваших диалогов.',
      searchPlaceholder: 'Найти слово или перевод',
      reviewButton: 'Повторить',
      count: (n) => pluralSlavic(n, 'слово', 'слова', 'слов'),
      emptyTitle: 'Словарь пока пуст',
      emptyBody: 'Нажмите на любое незнакомое слово прямо в диалоге, чтобы посмотреть перевод и сохранить его здесь.',
      emptyAction: 'Перейти к диалогам',
      noMatches: 'Ничего не найдено по этому запросу.',
      deleteConfirm: 'Удалить',
      cancel: 'Отмена',
      removeAria: 'Удалить слово',
      cardReveal: 'Показать перевод',
      cardTapHint: 'Нажмите на карточку, чтобы проверить себя',
      cardNext: 'Дальше',
      cardDone: 'Завершить',
      cardExit: 'Закрыть',
      cardProgress: (c, t) => `${c} из ${t}`,
      reviewCompleteTitle: 'Повторение завершено',
      reviewCompleteBody: 'Вы просмотрели все слова в словаре. Можно вернуться к диалогам и попробовать их в речи.',
      reviewAgain: 'Повторить ещё раз',
    },
    history: {
      heading: 'История',
      subheading: 'Ваши недавние разговоры и сохранённые итоги.',
      emptyTitle: 'Пока нет завершённых бесед',
      emptyBody: 'Выберите сценарий и обменяйтесь парой реплик — диалог автоматически появится здесь.',
      emptyAction: 'Выбрать сценарий',
      replies: (n) => pluralSlavic(n, 'ответ', 'ответа', 'ответов'),
      completed: 'Завершён',
      inProgress: 'В процессе',
      deleteConfirm: 'Удалить',
      cancel: 'Отмена',
      removeAria: 'Удалить диалог',
    },
    settings: {
      heading: 'Настройки',
      subheading: 'Настройте язык переводов, уровень и озвучку.',
      languageTitle: 'Язык интерфейса и переводов',
      languageHint: 'На этом языке будут отображаться меню, переводы слов и советы по ответам.',
      levelTitle: 'Уровень английского',
      levelDescriptions: {
        A2: 'Простые фразы и спокойный темп',
        B1: 'Уверенная база для работы и жизни',
        B2: 'Свободный обмен мнениями и нюансы',
        C1: 'Тонкая дипломатия и живые идиомы',
      },
      preferencesTitle: 'Удобство',
      showPhoneticTitle: 'Русская транскрипция слов',
      showPhoneticHint: 'Показывать чтение кириллицей рядом с международной транскрипцией IPA.',
      autoSpeakTitle: 'Автоозвучка реплик',
      autoSpeakHint: 'Сразу проигрывать новые сообщения собеседника.',
      storageTitle: 'Хранение данных',
      storageNote: 'Словарь, история диалогов и настройки сохраняются локально на этом устройстве.',
      clearHistory: 'Очистить историю диалогов',
      clearConfirm: 'Подтвердить очистку',
      cancel: 'Отмена',
      cleared: 'История очищена.',
    },
    translation: {
      sheetTitle: 'Языки и перевод',
      sectionTitle: 'Перевод слова при нажатии',
      sectionHint: 'Выберите, с какого и на какой язык переводить слова в сообщениях.',
      toggleLabel: 'Переводить по нажатию',
      fromLabel: 'С какого',
      toLabel: 'На какой',
      autoLabel: 'Автоопределение',
      autoShort: 'Авто',
      swapAria: 'Поменять языки местами',
      interfaceTitle: 'Язык интерфейса и советов',
      disabledNote: 'Перевод выкл.',
      pairAria: 'Настроить языки перевода',
      tapHintPair: (from, to) => `Нажмите на любое слово для перевода (${from} → ${to}).`,
    },
  },
  uk: {
    tabs: { practice: 'Практика', vocabulary: 'Словник', history: 'Історія', settings: 'Налаштування' },
    scenarios: {
      heading: 'Оберіть розмову',
      subheading: 'Спокійна практика англійської та впевненого спілкування.',
      levelLabel: 'Рівень',
      continueLabel: 'Останній діалог',
      continueAction: 'Продовжити',
      chooseAction: 'Відкрити',
      startAction: 'Почати',
      customTitle: 'Власна ситуація',
      customSubtitle: 'Підготуйтеся до конкретного дзвінка чи співбесіди.',
      customAction: 'Задати тему',
      customSheetTitle: 'Власна ситуація',
      customFormatLabel: 'Формат бесіди',
      customTopicLabel: 'Про що хочете поговорити',
      customTopicPlaceholder: 'Наприклад: обговорити підвищення або перенесення дедлайну',
      customStart: 'Почати діалог',
      backToFormats: 'Усі формати',
      countLabel: (n) => pluralSlavic(n, 'сценарій', 'сценарії', 'сценаріїв'),
      focusPrefix: 'Фокус',
      startingDialogue: 'Готуємо діалог…',
      languageButtonAria: 'Обрати мову перекладу',
      languageSheetTitle: 'Мова інтерфейсу та перекладів',
    },
    categories: {
      business: 'Ділова бесіда',
      meeting: 'Робоча нарада',
      everyday: 'Повсякденна розмова',
    },
    dialogue: {
      back: 'Назад',
      finish: 'Завершити',
      summary: 'Підсумки',
      goalLabel: 'Завдання',
      tapHint: 'Натисніть на будь-яке слово, щоб побачити переклад і транскрипцію.',
      listen: 'Озвучити',
      stopAudio: 'Зупинити',
      translate: 'Переклад',
      hideTranslation: 'Сховати переклад',
      review: 'Розбір відповіді',
      verdicts: { great: 'Точно й природно', good: 'Добре, можна точніше', polish: 'Є кілька покращень' },
      howToAnswer: 'Як відповісти?',
      inputPlaceholder: 'Напишіть відповідь англійською…',
      send: 'Надіслати',
      recordStart: 'Надиктувати відповідь',
      recordStop: 'Зупинити запис',
      recording: 'Йде запис…',
      transcribing: 'Розпізнаємо мовлення…',
      typing: 'Співрозмовник відповідає…',
      preparing: 'Готуємо першу репліку…',
      retry: 'Повторити',
      close: 'Закрити',
      micDenied: 'Немає доступу до мікрофона. Дозвольте запис або введіть текст.',
      micUnsupported: 'Запис голосу недоступний у цьому браузері.',
      railTitle: 'Допомога в діалозі',
      railEmpty: 'Натисніть «Як відповісти?» або «Розбір відповіді» під своєю реплікою.',
      railTabBrief: 'Контекст',
      railTabCoach: 'Розбір',
      railTabHint: 'Підказка',
    },
    feedback: {
      title: 'Розбір відповіді',
      yourReply: 'Ваш варіант',
      naturalEnglish: 'Природніше англійською',
      languageNotes: 'На що звернути увагу',
      softSkills: 'Софт-скіли та тон',
      whatWorked: 'Що спрацювало добре',
      tryNext: 'Як зробити сильніше',
      alternative: 'Інший варіант фрази',
      noLanguageIssues: 'Звучить грамотно та природно для цієї ситуації.',
    },
    hint: {
      title: 'Як відповісти',
      loading: 'Підбираємо стратегію та фрази…',
      strategyLabel: 'Підхід',
      optionsLabel: 'Варіанти англійською',
      usePhrase: 'Підставити',
    },
    summary: {
      title: 'Підсумки розмови',
      loading: 'Підбиваємо підсумки діалогу…',
      strengths: 'Що вийшло добре',
      nextFocus: 'Над чим попрацювати далі',
      keyPhrases: 'Корисні фрази',
      save: 'Зберегти',
      saved: 'У словнику',
      done: 'До сценаріїв',
      continueChat: 'Повернутися в діалог',
    },
    wordPopup: {
      loading: 'Перекладаємо слово…',
      baseForm: 'початкова форма',
      transcriptionLabel: 'Вимова',
      alsoMeans: 'Також',
      example: 'Приклад',
      save: 'У словник',
      saved: 'Збережено',
      remove: 'Прибрати',
      listen: 'Вимовити',
      close: 'Закрити',
    },
    vocabulary: {
      heading: 'Словник',
      subheading: 'Збережені слова та фрази з ваших діалогів.',
      searchPlaceholder: 'Знайти слово або переклад',
      reviewButton: 'Повторити',
      count: (n) => pluralSlavic(n, 'слово', 'слова', 'слів'),
      emptyTitle: 'Словник поки порожній',
      emptyBody: 'Натисніть на будь-яке слово у діалозі, щоб переглянути переклад і зберегти його.',
      emptyAction: 'Перейти до діалогів',
      noMatches: 'Нічого не знайдено.',
      deleteConfirm: 'Видалити',
      cancel: 'Скасувати',
      removeAria: 'Видалити слово',
      cardReveal: 'Показати переклад',
      cardTapHint: 'Натисніть на картку, щоб перевірити себе',
      cardNext: 'Далі',
      cardDone: 'Завершити',
      cardExit: 'Закрити',
      cardProgress: (c, t) => `${c} з ${t}`,
      reviewCompleteTitle: 'Повторення завершено',
      reviewCompleteBody: 'Ви переглянули всі збережені слова.',
      reviewAgain: 'Повторити ще раз',
    },
    history: {
      heading: 'Історія',
      subheading: 'Ваші нещодавні розмови та підсумки.',
      emptyTitle: 'Поки немає розмов',
      emptyBody: 'Оберіть сценарій і почніть діалог — він збережеться тут.',
      emptyAction: 'Обрати сценарій',
      replies: (n) => pluralSlavic(n, 'відповідь', 'відповіді', 'відповідей'),
      completed: 'Завершено',
      inProgress: 'У процесі',
      deleteConfirm: 'Видалити',
      cancel: 'Скасувати',
      removeAria: 'Видалити діалог',
    },
    settings: {
      heading: 'Налаштування',
      subheading: 'Мова перекладів, рівень та озвучення.',
      languageTitle: 'Мова інтерфейсу та перекладів',
      languageHint: 'Цією мовою відображатимуться меню, переклади слів і поради.',
      levelTitle: 'Рівень англійської',
      levelDescriptions: {
        A2: 'Прості фрази та спокійний темп',
        B1: 'Впевнена база для роботи та життя',
        B2: 'Вільний обмін думками та нюанси',
        C1: 'Тонка дипломатія та живі ідіоми',
      },
      preferencesTitle: 'Зручність',
      showPhoneticTitle: 'Кирилична транскрипція',
      showPhoneticHint: 'Показувати вимову поруч із міжнародною транскрипцією IPA.',
      autoSpeakTitle: 'Автоозвучення реплік',
      autoSpeakHint: 'Одразу програвати нові повідомлення співрозмовника.',
      storageTitle: 'Зберігання даних',
      storageNote: 'Словник, історія діалогів і налаштування зберігаються локально на цьому пристрої.',
      clearHistory: 'Очистити історію діалогів',
      clearConfirm: 'Підтвердити очищення',
      cancel: 'Скасувати',
      cleared: 'Історію очищено.',
    },
    translation: {
      sheetTitle: 'Мови та переклад',
      sectionTitle: 'Переклад слова при натисканні',
      sectionHint: 'Оберіть, з якої та на яку мову перекладати слова в повідомленнях.',
      toggleLabel: 'Перекладати натисканням',
      fromLabel: 'З якої',
      toLabel: 'На яку',
      autoLabel: 'Автовизначення',
      autoShort: 'Авто',
      swapAria: 'Поміняти мови місцями',
      interfaceTitle: 'Мова інтерфейсу та порад',
      disabledNote: 'Переклад вимк.',
      pairAria: 'Налаштувати мови перекладу',
      tapHintPair: (from, to) => `Натисніть на будь-яке слово для перекладу (${from} → ${to}).`,
    },
  },
  en: {
    tabs: { practice: 'Practice', vocabulary: 'Words', history: 'History', settings: 'Settings' },
    scenarios: {
      heading: 'Choose a conversation',
      subheading: 'Calm practice for natural English and thoughtful responses.',
      levelLabel: 'Level',
      continueLabel: 'Recent dialogue',
      continueAction: 'Continue',
      chooseAction: 'Open',
      startAction: 'Start',
      customTitle: 'Your own situation',
      customSubtitle: 'Prepare for an upcoming call, interview, or chat.',
      customAction: 'Set topic',
      customSheetTitle: 'Your own situation',
      customFormatLabel: 'Conversation format',
      customTopicLabel: 'What would you like to practice',
      customTopicPlaceholder: 'Example: ask for a raise or reschedule a deadline',
      customStart: 'Start dialogue',
      backToFormats: 'All formats',
      countLabel: (n) => `${n} ${n === 1 ? 'scenario' : 'scenarios'}`,
      focusPrefix: 'Focus',
      startingDialogue: 'Preparing dialogue…',
      languageButtonAria: 'Choose translation language',
      languageSheetTitle: 'Interface & translation language',
    },
    categories: {
      business: 'Business conversation',
      meeting: 'Work meeting',
      everyday: 'Everyday conversation',
    },
    dialogue: {
      back: 'Back',
      finish: 'Finish',
      summary: 'Summary',
      goalLabel: 'Focus',
      tapHint: 'Tap any word to see its meaning and pronunciation.',
      listen: 'Listen',
      stopAudio: 'Stop',
      translate: 'Simplify',
      hideTranslation: 'Hide note',
      review: 'Review reply',
      verdicts: { great: 'Clear and natural', good: 'Solid, small polish', polish: 'A couple of tweaks' },
      howToAnswer: 'How to reply?',
      inputPlaceholder: 'Write your reply in English…',
      send: 'Send',
      recordStart: 'Speak reply',
      recordStop: 'Stop recording',
      recording: 'Recording…',
      transcribing: 'Transcribing…',
      typing: 'Replying…',
      preparing: 'Preparing opening line…',
      retry: 'Try again',
      close: 'Close',
      micDenied: 'Microphone access was denied. Enable it in browser settings or type instead.',
      micUnsupported: 'Voice recording is unavailable in this browser.',
      railTitle: 'Coaching notes',
      railEmpty: 'Tap “How to reply?” before sending, or “Review reply” under your message.',
      railTabBrief: 'Context',
      railTabCoach: 'Review',
      railTabHint: 'Hint',
    },
    feedback: {
      title: 'Reply review',
      yourReply: 'Your reply',
      naturalEnglish: 'More natural phrasing',
      languageNotes: 'Language notes',
      softSkills: 'Soft skills & tone',
      whatWorked: 'What worked well',
      tryNext: 'How to make it stronger',
      alternative: 'Another way to say it',
      noLanguageIssues: 'Sounds accurate and natural for this setting.',
    },
    hint: {
      title: 'How to reply',
      loading: 'Finding strategy and phrases…',
      strategyLabel: 'Approach',
      optionsLabel: 'English options',
      usePhrase: 'Use',
    },
    summary: {
      title: 'Conversation wrap-up',
      loading: 'Preparing your summary…',
      strengths: 'What went well',
      nextFocus: 'Next time, try',
      keyPhrases: 'Useful phrases',
      save: 'Save',
      saved: 'Saved',
      done: 'Back to scenarios',
      continueChat: 'Return to dialogue',
    },
    wordPopup: {
      loading: 'Looking up word…',
      baseForm: 'base form',
      transcriptionLabel: 'Pronunciation',
      alsoMeans: 'Also',
      example: 'Example',
      save: 'Save word',
      saved: 'Saved',
      remove: 'Remove',
      listen: 'Pronounce',
      close: 'Close',
    },
    vocabulary: {
      heading: 'Saved words',
      subheading: 'Words and phrases saved from your dialogues.',
      searchPlaceholder: 'Search words or meanings',
      reviewButton: 'Review',
      count: (n) => `${n} ${n === 1 ? 'word' : 'words'}`,
      emptyTitle: 'No saved words yet',
      emptyBody: 'Tap any word during a conversation to look it up and save it here.',
      emptyAction: 'Browse scenarios',
      noMatches: 'No matching words found.',
      deleteConfirm: 'Delete',
      cancel: 'Cancel',
      removeAria: 'Delete word',
      cardReveal: 'Show meaning',
      cardTapHint: 'Tap the card to test yourself',
      cardNext: 'Next',
      cardDone: 'Done',
      cardExit: 'Close',
      cardProgress: (c, t) => `${c} of ${t}`,
      reviewCompleteTitle: 'Review complete',
      reviewCompleteBody: 'You reviewed every saved word. Try using one in your next conversation.',
      reviewAgain: 'Review again',
    },
    history: {
      heading: 'History',
      subheading: 'Your recent dialogues and summaries.',
      emptyTitle: 'No conversations yet',
      emptyBody: 'Pick a scenario and send a reply—your dialogue will appear here automatically.',
      emptyAction: 'Choose scenario',
      replies: (n) => `${n} ${n === 1 ? 'reply' : 'replies'}`,
      completed: 'Finished',
      inProgress: 'In progress',
      deleteConfirm: 'Delete',
      cancel: 'Cancel',
      removeAria: 'Delete dialogue',
    },
    settings: {
      heading: 'Settings',
      subheading: 'Choose your language, English level, and audio.',
      languageTitle: 'Interface & translation language',
      languageHint: 'Menus, word translations, and coaching tips use this language.',
      levelTitle: 'English level',
      levelDescriptions: {
        A2: 'Simple phrases and a gentle pace',
        B1: 'Steady everyday and workplace phrasing',
        B2: 'Fluid discussion and subtle nuance',
        C1: 'Diplomacy, precision, and natural idioms',
      },
      preferencesTitle: 'Preferences',
      showPhoneticTitle: 'Phonetic pronunciation guide',
      showPhoneticHint: 'Show a plain pronunciation guide next to IPA.',
      autoSpeakTitle: 'Auto-play replies',
      autoSpeakHint: 'Automatically read new partner messages aloud.',
      storageTitle: 'Data storage',
      storageNote: 'Saved words, dialogue history, and settings are stored locally on this device.',
      clearHistory: 'Clear dialogue history',
      clearConfirm: 'Confirm clear',
      cancel: 'Cancel',
      cleared: 'History cleared.',
    },
    translation: {
      sheetTitle: 'Languages & translation',
      sectionTitle: 'Tap-to-translate words',
      sectionHint: 'Choose which language to translate from and into when tapping a word.',
      toggleLabel: 'Translate on tap',
      fromLabel: 'From',
      toLabel: 'To',
      autoLabel: 'Auto-detect',
      autoShort: 'Auto',
      swapAria: 'Swap languages',
      interfaceTitle: 'Interface & coaching language',
      disabledNote: 'Translate off',
      pairAria: 'Change translation languages',
      tapHintPair: (from, to) => `Tap any word to translate (${from} → ${to}).`,
    },
  },
  es: {
    tabs: { practice: 'Práctica', vocabulary: 'Vocabulario', history: 'Historial', settings: 'Ajustes' },
    scenarios: {
      heading: 'Elige una conversación',
      subheading: 'Práctica tranquila de inglés y comunicación segura.',
      levelLabel: 'Nivel',
      continueLabel: 'Último diálogo',
      continueAction: 'Continuar',
      chooseAction: 'Abrir',
      startAction: 'Empezar',
      customTitle: 'Tu propia situación',
      customSubtitle: 'Prepárate para una llamada, entrevista o charla concreta.',
      customAction: 'Definir tema',
      customSheetTitle: 'Tu propia situación',
      customFormatLabel: 'Formato',
      customTopicLabel: 'De qué quieres hablar',
      customTopicPlaceholder: 'Ej.: pedir un aumento o aplazar una fecha límite',
      customStart: 'Iniciar diálogo',
      backToFormats: 'Todos los formatos',
      countLabel: (n) => `${n} ${n === 1 ? 'escenario' : 'escenarios'}`,
      focusPrefix: 'Enfoque',
      startingDialogue: 'Preparando diálogo…',
      languageButtonAria: 'Cambiar idioma',
      languageSheetTitle: 'Idioma de interfaz y traducciones',
    },
    categories: {
      business: 'Charla de negocios',
      meeting: 'Reunión de trabajo',
      everyday: 'Conversación cotidiana',
    },
    dialogue: {
      back: 'Atrás',
      finish: 'Finalizar',
      summary: 'Resumen',
      goalLabel: 'Objetivo',
      tapHint: 'Toca cualquier palabra para ver su traducción y pronunciación.',
      listen: 'Escuchar',
      stopAudio: 'Detener',
      translate: 'Traducir',
      hideTranslation: 'Ocultar',
      review: 'Revisar respuesta',
      verdicts: { great: 'Claro y natural', good: 'Bien, un pequeño ajuste', polish: 'Un par de mejoras' },
      howToAnswer: '¿Cómo responder?',
      inputPlaceholder: 'Escribe tu respuesta en inglés…',
      send: 'Enviar',
      recordStart: 'Dictar respuesta',
      recordStop: 'Detener grabación',
      recording: 'Grabando…',
      transcribing: 'Transcribiendo…',
      typing: 'Respondiendo…',
      preparing: 'Preparando la primera frase…',
      retry: 'Reintentar',
      close: 'Cerrar',
      micDenied: 'Sin acceso al micrófono. Permite el acceso o escribe tu respuesta.',
      micUnsupported: 'La grabación de voz no está disponible en este navegador.',
      railTitle: 'Guía del diálogo',
      railEmpty: 'Toca «¿Cómo responder?» antes de enviar o «Revisar respuesta» bajo tu mensaje.',
      railTabBrief: 'Contexto',
      railTabCoach: 'Revisión',
      railTabHint: 'Sugerencia',
    },
    feedback: {
      title: 'Revisión de respuesta',
      yourReply: 'Tu respuesta',
      naturalEnglish: 'Más natural en inglés',
      languageNotes: 'Puntos clave',
      softSkills: 'Habilidades blandas y tono',
      whatWorked: 'Qué funcionó bien',
      tryNext: 'Cómo mejorarlo',
      alternative: 'Otra opción',
      noLanguageIssues: 'Suena correcto y natural para esta situación.',
    },
    hint: {
      title: 'Cómo responder',
      loading: 'Buscando enfoque y frases…',
      strategyLabel: 'Enfoque',
      optionsLabel: 'Opciones en inglés',
      usePhrase: 'Usar',
    },
    summary: {
      title: 'Resumen',
      loading: 'Preparando resumen…',
      strengths: 'Lo que salió bien',
      nextFocus: 'Para la próxima',
      keyPhrases: 'Frases útiles',
      save: 'Guardar',
      saved: 'Guardado',
      done: 'A escenarios',
      continueChat: 'Volver al diálogo',
    },
    wordPopup: {
      loading: 'Traduciendo…',
      baseForm: 'forma base',
      transcriptionLabel: 'Pronunciación',
      alsoMeans: 'También',
      example: 'Ejemplo',
      save: 'Guardar',
      saved: 'Guardado',
      remove: 'Quitar',
      listen: 'Pronunciar',
      close: 'Cerrar',
    },
    vocabulary: {
      heading: 'Vocabulario',
      subheading: 'Palabras y frases guardadas de tus diálogos.',
      searchPlaceholder: 'Buscar palabra o traducción',
      reviewButton: 'Repasar',
      count: (n) => `${n} ${n === 1 ? 'palabra' : 'palabras'}`,
      emptyTitle: 'Aún no hay palabras guardadas',
      emptyBody: 'Toca cualquier palabra durante un diálogo para ver su traducción y guardarla.',
      emptyAction: 'Ir a escenarios',
      noMatches: 'Sin resultados.',
      deleteConfirm: 'Eliminar',
      cancel: 'Cancelar',
      removeAria: 'Eliminar palabra',
      cardReveal: 'Mostrar traducción',
      cardTapHint: 'Toca la tarjeta para comprobar',
      cardNext: 'Siguiente',
      cardDone: 'Terminar',
      cardExit: 'Cerrar',
      cardProgress: (c, t) => `${c} de ${t}`,
      reviewCompleteTitle: 'Repaso completo',
      reviewCompleteBody: 'Has repasado todas tus palabras guardadas.',
      reviewAgain: 'Repasar de nuevo',
    },
    history: {
      heading: 'Historial',
      subheading: 'Tus diálogos recientes y resúmenes.',
      emptyTitle: 'Aún no hay conversaciones',
      emptyBody: 'Elige un escenario y responde para guardarlo aquí.',
      emptyAction: 'Elegir escenario',
      replies: (n) => `${n} ${n === 1 ? 'respuesta' : 'respuestas'}`,
      completed: 'Finalizado',
      inProgress: 'En curso',
      deleteConfirm: 'Eliminar',
      cancel: 'Cancelar',
      removeAria: 'Eliminar diálogo',
    },
    settings: {
      heading: 'Ajustes',
      subheading: 'Idioma de traducciones, nivel y audio.',
      languageTitle: 'Idioma de interfaz y traducciones',
      languageHint: 'Los menús, traducciones y consejos se mostrarán en este idioma.',
      levelTitle: 'Nivel de inglés',
      levelDescriptions: {
        A2: 'Frases simples y ritmo tranquilo',
        B1: 'Base segura para trabajo y vida diaria',
        B2: 'Conversación fluida y matices',
        C1: 'Diplomacia y expresiones naturales',
      },
      preferencesTitle: 'Preferencias',
      showPhoneticTitle: 'Guía fonética de lectura',
      showPhoneticHint: 'Mostrar pronunciación aproximada junto al IPA.',
      autoSpeakTitle: 'Reproducción automática',
      autoSpeakHint: 'Leer en voz alta las nuevas respuestas.',
      storageTitle: 'Almacenamiento',
      storageNote: 'Las palabras, el historial y los ajustes se guardan localmente en este dispositivo.',
      clearHistory: 'Borrar historial',
      clearConfirm: 'Confirmar',
      cancel: 'Cancelar',
      cleared: 'Historial borrado.',
    },
    translation: {
      sheetTitle: 'Idiomas y traducción',
      sectionTitle: 'Traducción al tocar una palabra',
      sectionHint: 'Elige desde qué idioma y a cuál traducir las palabras en los mensajes.',
      toggleLabel: 'Traducir al tocar',
      fromLabel: 'Desde',
      toLabel: 'A',
      autoLabel: 'Detectar idioma',
      autoShort: 'Auto',
      swapAria: 'Intercambiar idiomas',
      interfaceTitle: 'Idioma de interfaz y consejos',
      disabledNote: 'Desactivado',
      pairAria: 'Cambiar idiomas de traducción',
      tapHintPair: (from, to) => `Toca cualquier palabra para traducir (${from} → ${to}).`,
    },
  },
  de: {
    tabs: { practice: 'Praxis', vocabulary: 'Wörter', history: 'Verlauf', settings: 'Optionen' },
    scenarios: {
      heading: 'Gespräch wählen',
      subheading: 'Ruhiges Training für Englisch und sicheres Auftreten.',
      levelLabel: 'Niveau',
      continueLabel: 'Letzter Dialog',
      continueAction: 'Fortsetzen',
      chooseAction: 'Öffnen',
      startAction: 'Starten',
      customTitle: 'Eigene Situation',
      customSubtitle: 'Bereite dich auf ein bestimmtes Gespräch oder Interview vor.',
      customAction: 'Thema angeben',
      customSheetTitle: 'Eigene Situation',
      customFormatLabel: 'Format',
      customTopicLabel: 'Worüber möchtest du sprechen',
      customTopicPlaceholder: 'Z. B. eine Frist verschieben oder Gehalt besprechen',
      customStart: 'Dialog starten',
      backToFormats: 'Alle Formate',
      countLabel: (n) => `${n} ${n === 1 ? 'Szenario' : 'Szenarien'}`,
      focusPrefix: 'Fokus',
      startingDialogue: 'Dialog wird vorbereitet…',
      languageButtonAria: 'Sprache ändern',
      languageSheetTitle: 'Sprache für Oberfläche & Übersetzung',
    },
    categories: {
      business: 'Geschäftsgespräch',
      meeting: 'Arbeitsmeeting',
      everyday: 'Alltagsgespräch',
    },
    dialogue: {
      back: 'Zurück',
      finish: 'Beenden',
      summary: 'Fazit',
      goalLabel: 'Ziel',
      tapHint: 'Tippe auf ein beliebiges Wort für Übersetzung und Aussprache.',
      listen: 'Anhören',
      stopAudio: 'Stoppen',
      translate: 'Übersetzen',
      hideTranslation: 'Ausblenden',
      review: 'Feedback ansehen',
      verdicts: { great: 'Klar und natürlich', good: 'Gut, kleine Feinschliff-Idee', polish: 'Ein paar Verbesserungen' },
      howToAnswer: 'Wie antworten?',
      inputPlaceholder: 'Antwort auf Englisch schreiben…',
      send: 'Senden',
      recordStart: 'Antwort einsprechen',
      recordStop: 'Aufnahme stoppen',
      recording: 'Aufnahme läuft…',
      transcribing: 'Wird erkannt…',
      typing: 'Antwortet…',
      preparing: 'Erster Satz wird vorbereitet…',
      retry: 'Erneut versuchen',
      close: 'Schließen',
      micDenied: 'Kein Mikrofonzugriff. Bitte im Browser erlauben oder tippen.',
      micUnsupported: 'Sprachaufnahme wird in diesem Browser nicht unterstützt.',
      railTitle: 'Gesprächshilfe',
      railEmpty: 'Tippe auf „Wie antworten?“ oder „Feedback ansehen“ unter deiner Nachricht.',
      railTabBrief: 'Kontext',
      railTabCoach: 'Feedback',
      railTabHint: 'Hinweis',
    },
    feedback: {
      title: 'Feedback zur Antwort',
      yourReply: 'Deine Antwort',
      naturalEnglish: 'Natürlicher auf Englisch',
      languageNotes: 'Sprachhinweise',
      softSkills: 'Soft Skills & Ton',
      whatWorked: 'Was gut war',
      tryNext: 'Noch stärker',
      alternative: 'Alternative Formulierung',
      noLanguageIssues: 'Klingt korrekt und natürlich für diese Situation.',
    },
    hint: {
      title: 'Wie antworten',
      loading: 'Strategie und Formulierungen laden…',
      strategyLabel: 'Ansatz',
      optionsLabel: 'Vorschläge auf Englisch',
      usePhrase: 'Übernehmen',
    },
    summary: {
      title: 'Gesprächsfazit',
      loading: 'Fazit wird erstellt…',
      strengths: 'Das lief gut',
      nextFocus: 'Beim nächsten Mal',
      keyPhrases: 'Nützliche Ausdrücke',
      save: 'Speichern',
      saved: 'Gespeichert',
      done: 'Zu Szenarien',
      continueChat: 'Zurück zum Dialog',
    },
    wordPopup: {
      loading: 'Wird übersetzt…',
      baseForm: 'Grundform',
      transcriptionLabel: 'Aussprache',
      alsoMeans: 'Auch',
      example: 'Beispiel',
      save: 'Merken',
      saved: 'Gemerkt',
      remove: 'Entfernen',
      listen: 'Vorlesen',
      close: 'Schließen',
    },
    vocabulary: {
      heading: 'Wortschatz',
      subheading: 'Gespeicherte Wörter aus deinen Dialogen.',
      searchPlaceholder: 'Wort oder Übersetzung suchen',
      reviewButton: 'Üben',
      count: (n) => `${n} ${n === 1 ? 'Wort' : 'Wörter'}`,
      emptyTitle: 'Noch keine Wörter gespeichert',
      emptyBody: 'Tippe im Dialog auf ein Wort, um es nachzuschlagen und hier zu speichern.',
      emptyAction: 'Zu den Szenarien',
      noMatches: 'Keine Treffer.',
      deleteConfirm: 'Löschen',
      cancel: 'Abbrechen',
      removeAria: 'Wort löschen',
      cardReveal: 'Übersetzung zeigen',
      cardTapHint: 'Tippe auf die Karte zum Prüfen',
      cardNext: 'Weiter',
      cardDone: 'Fertig',
      cardExit: 'Schließen',
      cardProgress: (c, t) => `${c} von ${t}`,
      reviewCompleteTitle: 'Übung abgeschlossen',
      reviewCompleteBody: 'Du hast alle gespeicherten Wörter wiederholt.',
      reviewAgain: 'Nochmal üben',
    },
    history: {
      heading: 'Verlauf',
      subheading: 'Deine letzten Gespräche und Zusammenfassungen.',
      emptyTitle: 'Noch keine Gespräche',
      emptyBody: 'Wähle ein Szenario aus, um zu beginnen.',
      emptyAction: 'Szenario wählen',
      replies: (n) => `${n} ${n === 1 ? 'Antwort' : 'Antworten'}`,
      completed: 'Beendet',
      inProgress: 'Offen',
      deleteConfirm: 'Löschen',
      cancel: 'Abbrechen',
      removeAria: 'Dialog löschen',
    },
    settings: {
      heading: 'Einstellungen',
      subheading: 'Sprache, Niveau und Audio anpassen.',
      languageTitle: 'Sprache für Oberfläche & Übersetzung',
      languageHint: 'Menüs, Wortübersetzungen und Tipps erscheinen in dieser Sprache.',
      levelTitle: 'Englischniveau',
      levelDescriptions: {
        A2: 'Einfache Sätze und ruhiges Tempo',
        B1: 'Sichere Basis für Alltag und Beruf',
        B2: 'Flüssiger Austausch und Nuancen',
        C1: 'Diplomatie und natürliche Wendungen',
      },
      preferencesTitle: 'Komfort',
      showPhoneticTitle: 'Lautschrift-Hilfe',
      showPhoneticHint: 'Einfache Aussprachehilfe neben IPA anzeigen.',
      autoSpeakTitle: 'Antworten vorlesen',
      autoSpeakHint: 'Neue Nachrichten automatisch abspielen.',
      storageTitle: 'Speicherung',
      storageNote: 'Wörter, Verlauf und Einstellungen werden lokal auf diesem Gerät gespeichert.',
      clearHistory: 'Verlauf löschen',
      clearConfirm: 'Bestätigen',
      cancel: 'Abbrechen',
      cleared: 'Verlauf gelöscht.',
    },
    translation: {
      sheetTitle: 'Sprachen & Übersetzung',
      sectionTitle: 'Wortübersetzung per Tipp',
      sectionHint: 'Wähle Ausgangs- und Zielsprache für angetippte Wörter in Nachrichten.',
      toggleLabel: 'Per Tipp übersetzen',
      fromLabel: 'Von',
      toLabel: 'Nach',
      autoLabel: 'Automatisch',
      autoShort: 'Auto',
      swapAria: 'Sprachen tauschen',
      interfaceTitle: 'Sprache für Oberfläche & Tipps',
      disabledNote: 'Aus',
      pairAria: 'Übersetzungssprachen ändern',
      tapHintPair: (from, to) => `Tippe auf ein Wort zum Übersetzen (${from} → ${to}).`,
    },
  },
  fr: {
    tabs: { practice: 'Pratique', vocabulary: 'Mots', history: 'Historique', settings: 'Réglages' },
    scenarios: {
      heading: 'Choisir une conversation',
      subheading: 'Pratique sereine de l’anglais et de la communication.',
      levelLabel: 'Niveau',
      continueLabel: 'Dernier dialogue',
      continueAction: 'Continuer',
      chooseAction: 'Ouvrir',
      startAction: 'Démarrer',
      customTitle: 'Votre propre situation',
      customSubtitle: 'Préparez un appel, un entretien ou une discussion précise.',
      customAction: 'Définir un sujet',
      customSheetTitle: 'Votre propre situation',
      customFormatLabel: 'Format',
      customTopicLabel: 'De quoi souhaitez-vous parler',
      customTopicPlaceholder: 'Ex. : renégocier un délai ou préparer un entretien',
      customStart: 'Lancer le dialogue',
      backToFormats: 'Tous les formats',
      countLabel: (n) => `${n} ${n === 1 ? 'scénario' : 'scénarios'}`,
      focusPrefix: 'Focus',
      startingDialogue: 'Préparation…',
      languageButtonAria: 'Changer de langue',
      languageSheetTitle: 'Langue de l’interface et des traductions',
    },
    categories: {
      business: 'Entretien professionnel',
      meeting: 'Réunion de travail',
      everyday: 'Conversation quotidienne',
    },
    dialogue: {
      back: 'Retour',
      finish: 'Terminer',
      summary: 'Bilan',
      goalLabel: 'Objectif',
      tapHint: 'Appuyez sur un mot pour voir sa traduction et sa prononciation.',
      listen: 'Écouter',
      stopAudio: 'Arrêter',
      translate: 'Traduire',
      hideTranslation: 'Masquer',
      review: 'Voir le retour',
      verdicts: { great: 'Clair et naturel', good: 'Bien, petite nuance', polish: 'Quelques ajustements' },
      howToAnswer: 'Comment répondre ?',
      inputPlaceholder: 'Écrivez votre réponse en anglais…',
      send: 'Envoyer',
      recordStart: 'Dicter la réponse',
      recordStop: 'Arrêter',
      recording: 'Enregistrement…',
      transcribing: 'Transcription…',
      typing: 'Répond…',
      preparing: 'Préparation de la première phrase…',
      retry: 'Réessayer',
      close: 'Fermer',
      micDenied: 'Accès au micro refusé. Autorisez-le ou tapez votre message.',
      micUnsupported: 'La dictée vocale n’est pas disponible sur ce navigateur.',
      railTitle: 'Aide au dialogue',
      railEmpty: 'Appuyez sur « Comment répondre ? » ou sur « Voir le retour » sous votre message.',
      railTabBrief: 'Contexte',
      railTabCoach: 'Retour',
      railTabHint: 'Conseil',
    },
    feedback: {
      title: 'Retour sur la réponse',
      yourReply: 'Votre réponse',
      naturalEnglish: 'Plus naturel en anglais',
      languageNotes: 'Points de langue',
      softSkills: 'Soft skills et ton',
      whatWorked: 'Points forts',
      tryNext: 'Pour aller plus loin',
      alternative: 'Autre formulation',
      noLanguageIssues: 'C’est juste et naturel pour cette situation.',
    },
    hint: {
      title: 'Comment répondre',
      loading: 'Recherche d’idées…',
      strategyLabel: 'Approche',
      optionsLabel: 'Exemples en anglais',
      usePhrase: 'Utiliser',
    },
    summary: {
      title: 'Bilan de l’échange',
      loading: 'Préparation du bilan…',
      strengths: 'Ce qui a bien fonctionné',
      nextFocus: 'Pour la prochaine fois',
      keyPhrases: 'Expressions utiles',
      save: 'Enregistrer',
      saved: 'Enregistré',
      done: 'Aux scénarios',
      continueChat: 'Revenir au dialogue',
    },
    wordPopup: {
      loading: 'Traduction…',
      baseForm: 'forme de base',
      transcriptionLabel: 'Prononciation',
      alsoMeans: 'Aussi',
      example: 'Exemple',
      save: 'Enregistrer',
      saved: 'Enregistré',
      remove: 'Retirer',
      listen: 'Prononcer',
      close: 'Fermer',
    },
    vocabulary: {
      heading: 'Vocabulaire',
      subheading: 'Mots et expressions enregistrés depuis vos dialogues.',
      searchPlaceholder: 'Rechercher un mot',
      reviewButton: 'Réviser',
      count: (n) => `${n} ${n === 1 ? 'mot' : 'mots'}`,
      emptyTitle: 'Aucun mot enregistré',
      emptyBody: 'Appuyez sur un mot dans un dialogue pour voir sa traduction et le garder ici.',
      emptyAction: 'Voir les scénarios',
      noMatches: 'Aucun résultat.',
      deleteConfirm: 'Supprimer',
      cancel: 'Annuler',
      removeAria: 'Supprimer le mot',
      cardReveal: 'Afficher la traduction',
      cardTapHint: 'Appuyez sur la carte pour vérifier',
      cardNext: 'Suivant',
      cardDone: 'Terminer',
      cardExit: 'Fermer',
      cardProgress: (c, t) => `${c} sur ${t}`,
      reviewCompleteTitle: 'Révision terminée',
      reviewCompleteBody: 'Vous avez revu tous vos mots enregistrés.',
      reviewAgain: 'Recommencer',
    },
    history: {
      heading: 'Historique',
      subheading: 'Vos échanges récents et bilans.',
      emptyTitle: 'Aucune conversation',
      emptyBody: 'Choisissez un scénario pour commencer un échange.',
      emptyAction: 'Choisir un scénario',
      replies: (n) => `${n} ${n === 1 ? 'réponse' : 'réponses'}`,
      completed: 'Terminé',
      inProgress: 'En cours',
      deleteConfirm: 'Supprimer',
      cancel: 'Annuler',
      removeAria: 'Supprimer le dialogue',
    },
    settings: {
      heading: 'Réglages',
      subheading: 'Langue, niveau et audio.',
      languageTitle: 'Langue de l’interface et des traductions',
      languageHint: 'Les menus, traductions et conseils utilisent cette langue.',
      levelTitle: 'Niveau d’anglais',
      levelDescriptions: {
        A2: 'Phrases simples et rythme posé',
        B1: 'Base solide pour le quotidien et le travail',
        B2: 'Échange fluide et nuances',
        C1: 'Diplomatie et tournures naturelles',
      },
      preferencesTitle: 'Préférences',
      showPhoneticTitle: 'Guide de prononciation',
      showPhoneticHint: 'Afficher une lecture phonétique à côté de l’API.',
      autoSpeakTitle: 'Lecture automatique',
      autoSpeakHint: 'Lire automatiquement les nouvelles réponses.',
      storageTitle: 'Stockage',
      storageNote: 'Vos mots, votre historique et vos réglages sont enregistrés localement sur cet appareil.',
      clearHistory: 'Effacer l’historique',
      clearConfirm: 'Confirmer',
      cancel: 'Annuler',
      cleared: 'Historique effacé.',
    },
    translation: {
      sheetTitle: 'Langues et traduction',
      sectionTitle: 'Traduction au toucher',
      sectionHint: 'Choisissez la langue source et la langue cible pour les mots touchés.',
      toggleLabel: 'Traduire au toucher',
      fromLabel: 'De',
      toLabel: 'Vers',
      autoLabel: 'Détection auto',
      autoShort: 'Auto',
      swapAria: 'Inverser les langues',
      interfaceTitle: 'Langue de l’interface et des conseils',
      disabledNote: 'Désactivé',
      pairAria: 'Configurer les langues de traduction',
      tapHintPair: (from, to) => `Appuyez sur un mot pour traduire (${from} → ${to}).`,
    },
  },
};

export function getLanguageMeta(code: NativeLanguage): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function formatSourceShort(code: SourceLanguage, autoShort = 'Auto'): string {
  if (code === 'auto') return autoShort;
  return getLanguageMeta(code).short;
}
