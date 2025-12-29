// === КЛЮЧИ ===
const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_KEY;
const GROQ_KEY = import.meta.env.VITE_GROQ_KEY;

// === НАСТРОЙКИ ===
const GOOGLE_MODEL = "gemini-2.0-flash"; 
const GROQ_MODEL = "llama-3.3-70b-versatile";
const MAX_QUESTIONS = 15; 

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- 1. ФУНКЦИЯ GOOGLE ---
async function callGemini(systemPrompt, contextLog) {
  const fullPrompt = `${systemPrompt}\n\n=== ИСТОРИЯ СЕССИИ ===\n${contextLog}\n\nТВОЙ ХОД (JSON):`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GOOGLE_MODEL}:generateContent?key=${GOOGLE_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: fullPrompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.7 } // Температура ниже для строгости
    })
  });
  if (!response.ok) throw new Error(`Gemini Error: ${response.status}`);
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

// --- 2. ФУНКЦИЯ GROQ ---
async function callGroq(systemPrompt, contextLog) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `ИСТОРИЯ СЕССИИ:\n${contextLog}\n\nСформируй профессиональный отчет (JSON).` }
      ],
      temperature: 0.6,
      response_format: { type: "json_object" }
    })
  });
  if (!response.ok) throw new Error(`Groq Error: ${response.status}`);
  const data = await response.json();
  return data.choices[0].message.content;
}

// --- 3. ГЛАВНАЯ ЛОГИКА ---
export const generateNextStep = async (history) => {
  const realTurnCount = Math.floor(history.length / 2);

  // СТАРТОВЫЙ ВОПРОС
  if (history.length === 0) {
    return {
      type: "question",
      data: {
        text: "Для начала определим ваш базовый приоритет. Что для вас важнее в критической ситуации?",
        inputType: "options",
        options: [
          "Сохранить контроль над ситуацией (Рациональность)",
          "Сохранить хорошие отношения с людьми (Эмпатия)",
          "Защитить свои интересы любой ценой (Эго)",
          "Избежать конфликта (Безопасность)"
        ]
      }
    };
  }

  const contextLog = history.map((msg, i) => {
    const role = msg.role === 'assistant' ? 'Психолог' : 'Пациент';
    return `${role}: "${msg.content}"`;
  }).join("\n");

  const forcedInputType = realTurnCount % 2 === 0 ? 'options' : 'text';
  const isFinal = realTurnCount >= MAX_QUESTIONS;

  const systemPrompt = `
    РОЛЬ: Ты — профессиональный психолог-диагност.
    СТИЛЬ: Объективный, спокойный, научный. Без мистики, пафоса и угроз.
    ЯЗЫК: Русский.

    ЭТАП: ${realTurnCount + 1} / ${MAX_QUESTIONS}.

    ЗАДАЧА:
    Составить психологический профиль пользователя.

    ПРАВИЛА ДЛЯ ВОПРОСОВ (Если шаг < 15):
    1. Задавай уточняющие вопросы, чтобы выяснить ценности, страхи и модели поведения.
    2. Избегай повторов. Охвати разные сферы: работа, отношения, самооценка.
    3. Тип вопроса: "${forcedInputType}".

    ПРАВИЛА ДЛЯ ОТЧЕТА (Если шаг >= 15) -> ANALYSIS:
    Составь профессиональное заключение.
    
    В поле "summary" используй структуру:
    
    [ТИП ЛИЧНОСТИ]
    Опиши характер (например: Аналитический, Эмоционально-неустойчивый, Лидерский и т.д.).
    
    [СИЛЬНЫЕ СТОРОНЫ]
    Что помогает человеку добиваться успеха (дисциплина, креативность, чуткость?).
    
    [ЗОНЫ РОСТА И РИСКИ]
    Над чем стоит работать (тревожность, неумение делегировать, закрытость).
    
    [РЕКОМЕНДАЦИЯ]
    Один конкретный психологический совет.

    В поле "stats" выведи 5 СТАНДАРТНЫХ МЕТРИК (от 0 до 100%):
    1. "Рациональность / Логика"
    2. "Эмоциональный интеллект (EQ)"
    3. "Стрессоустойчивость"
    4. "Интроверсия (0) - Экстраверсия (100)"
    5. "Амбициозность"

    ФОРМАТ JSON:
    ВАРИАНТ 1 (ВОПРОС): { "type": "question", "data": { "text": "...", "inputType": "...", "options": [...] } }
    ВАРИАНТ 2 (ОТЧЕТ): { "type": "analysis", "data": { "summary": "...", "stats": [{ "label": "Рациональность", "value": 85 }, { "label": "Эмоциональный интеллект (EQ)", "value": 60 }] } }
  `;

  try {
    try {
      const text = await callGemini(systemPrompt, contextLog);
      return JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch (err) {
      const text = await callGroq(systemPrompt, contextLog);
      return JSON.parse(text.replace(/```json|```/g, "").trim());
    }
  } catch (finalError) {
    console.error("Critical Failure:", finalError);
    return {
      type: "question",
      data: { text: "Ошибка связи. Перезагрузите страницу.", inputType: "text", options: [] }
    };
  }
};