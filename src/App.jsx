import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateNextStep } from './aiService';

function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [currentStep, setCurrentStep] = useState(null);
  const [inputValue, setInputValue] = useState("");

  // === ЗАЩИТА ОТ СПАМА ===
  const handleStart = async () => {
    if (loading) return; // <--- ЕСЛИ УЖЕ ГРУЗИТСЯ, СТОП!
    
    setLoading(true);
    setHasStarted(true);
    
    try {
      const step = await generateNextStep([]);
      setCurrentStep(step);
    } catch (e) { console.error(e); }
    
    setLoading(false);
  };

  const handleAnswer = async (answer) => {
    if (loading) return;
    if (!answer.trim()) return;

    // 1. ЗАПОМИНАЕМ ВОПРОС, КОТОРЫЙ БЫЛ ЗАДАН (Контекст)
    // Если это первый шаг, вопроса еще нет в истории, берем из currentStep
    const currentQuestionText = currentStep?.data?.text || "Начало сеанса";
    
    // 2. ФОРМИРУЕМ ИСТОРИЮ: Сначала Вопрос ИИ -> Потом Ответ Пользователя
    const newHistory = [
      ...history, 
      { role: 'assistant', content: currentQuestionText }, // ИИ запомнил свой вопрос
      { role: 'user', content: answer }                    // ИИ запомнил твой ответ
    ];

    setHistory(newHistory);
    setLoading(true);
    
    try {
      const nextStep = await generateNextStep(newHistory);
      setCurrentStep(nextStep);
    } catch (e) { console.error(e); }
    
    setInputValue("");
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAnswer(inputValue);
    }
  };

  const realGlassStyle = `
    w-full
    bg-gradient-to-br from-white/40 to-white/5 
    backdrop-blur-[20px] 
    border border-white/30 
    shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] 
    shadow-[inset_1px_1px_0_0_rgba(255,255,255,0.3)]
    rounded-none
    p-8 md:p-12
  `;

  return (
    <div className="relative min-h-screen w-full bg-[#D4D4D8] text-[#1a1a1a] font-sans overflow-hidden flex items-center justify-center p-4">
      
      {/* ФОН */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-purple-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-mist-1" />
        <div className="absolute top-[20%] right-[-10%] w-[50vw] h-[50vw] bg-cyan-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-mist-2" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60vw] h-[60vw] bg-pink-600 rounded-full mix-blend-multiply filter blur-[130px] opacity-30 animate-mist-1" />
        <div className="absolute inset-0 opacity-[0.08] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        
        <header className="flex justify-between items-end mb-8 px-2 mix-blend-darken">
          <div>
            <h1 className="text-xl font-bold tracking-tight uppercase text-black/80">Mirror Protocol</h1>
            <p className="text-[10px] font-mono text-black/50 mt-1 uppercase tracking-widest">Psycho-Analysis Unit v.3</p>
          </div>
          <div className="text-right">
             <span className="font-mono text-[10px] block text-black/50 tracking-widest">
               {loading ? "PROCESSING..." : "READY"}
             </span>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {!hasStarted ? (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
              className={realGlassStyle}
            >
              <h2 className="text-6xl md:text-8xl font-light leading-[0.85] tracking-tighter mb-10 text-black">
                WHO<br/>ARE<br/><span className="font-bold">YOU?</span>
              </h2>
              <div className="border-l-[3px] border-black/80 pl-6 mb-12">
                <p className="text-sm font-mono text-black/70 uppercase leading-relaxed tracking-wide">
                  Ваша личность — это набор паттернов. Этот алгоритм разберет их на части.
                </p>
              </div>
              <button
                onClick={handleStart}
                disabled={loading} // ОТКЛЮЧАЕМ КНОПКУ ПРИ ЗАГРУЗКЕ
                className="group relative bg-black/90 text-white px-10 py-5 text-xs font-bold uppercase tracking-[0.25em] hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10">{loading ? "ЗАГРУЗКА..." : "НАЧАТЬ СЕАНС"}</span>
              </button>
            </motion.div>
          ) : loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`${realGlassStyle} flex flex-col items-center justify-center min-h-[400px]`}
            >
              <div className="relative w-16 h-16 mb-8">
                <div className="absolute inset-0 border-2 border-black/10 rounded-full" />
                <div className="absolute inset-0 border-t-2 border-black rounded-full animate-spin" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] animate-pulse text-black/60">
                Синхронизация...
              </p>
            </motion.div>
          ) : currentStep?.type === 'analysis' ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className={realGlassStyle}
            >
              <div className="mb-8 flex justify-between items-center border-b border-black/10 pb-4">
                <span className="bg-black text-white text-[10px] font-mono px-3 py-1 uppercase tracking-widest">Клинический отчет</span>
              </div>
              
              <div className="prose prose-lg text-black/90 font-serif leading-loose mb-12 whitespace-pre-line">
                {currentStep.data.summary}
              </div>
              
              <div className="grid grid-cols-1 gap-8 mb-12">
                {currentStep.data.stats.map((stat, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-mono uppercase text-black/60 tracking-widest">{stat.label}</span>
                      <span className="text-sm font-bold font-mono text-black">{stat.value}%</span>
                    </div>
                    <div className="h-[2px] w-full bg-black/10 relative overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${stat.value}%` }}
                        transition={{ duration: 1.5, ease: "circOut", delay: idx * 0.1 }}
                        className={`h-full absolute top-0 left-0 ${stat.value > 85 ? 'bg-red-600' : 'bg-black'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => window.location.reload()}
                className="w-full border border-black/20 hover:border-black py-4 text-[10px] font-mono font-bold uppercase hover:bg-black hover:text-white transition-all tracking-widest"
              >
                Сжечь досье
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="question"
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -10 }}
              className={realGlassStyle}
            >
               <div className="flex justify-between font-mono text-[10px] text-black/40 mb-8 border-b border-black/5 pb-2 tracking-widest">
                 <span>УРОВЕНЬ {history.length + 1}</span>
                 <span>ОЖИДАНИЕ</span>
               </div>
               
               <h2 className="text-2xl md:text-3xl font-medium text-black leading-tight mb-10">
                 {currentStep?.data.text}
               </h2>

               {currentStep?.data.inputType === 'options' ? (
                 <div className="space-y-4">
                   {currentStep.data.options.map((option, idx) => (
                     <button
                       key={idx}
                       onClick={() => handleAnswer(option)}
                       disabled={loading} // ОТКЛЮЧАЕМ КНОПКИ ВАРИАНТОВ
                       className="w-full text-left p-5 border border-white/20 bg-white/30 hover:bg-black hover:text-white hover:border-black transition-all duration-300 font-mono text-xs uppercase flex justify-between group backdrop-blur-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                       <span className="tracking-wide">{option}</span>
                       <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                     </button>
                   ))}
                 </div>
               ) : (
                 <div className="relative mt-8">
                   <textarea
                     autoFocus
                     rows={1}
                     value={inputValue}
                     onChange={(e) => {
                       setInputValue(e.target.value);
                       e.target.style.height = 'auto';
                       e.target.style.height = e.target.scrollHeight + 'px';
                     }}
                     onKeyDown={handleKeyDown}
                     disabled={loading} // БЛОКИРУЕМ ПОЛЕ ВВОДА
                     placeholder="Введите мысль..."
                     className="w-full bg-transparent border-b border-black/20 py-4 text-xl font-serif text-black placeholder:text-black/20 focus:outline-none focus:border-black transition-all resize-none overflow-hidden min-h-[60px] disabled:opacity-50"
                   />
                   <div className="flex justify-end mt-6">
                     <button
                       onClick={() => handleAnswer(inputValue)}
                       disabled={!inputValue.trim() || loading} // ОТКЛЮЧАЕМ КНОПКУ
                       className="bg-black text-white px-8 py-3 text-[10px] font-mono uppercase tracking-[0.2em] hover:bg-gray-900 disabled:opacity-50 transition-all shadow-lg"
                     >
                       {loading ? "..." : "ОТПРАВИТЬ"}
                     </button>
                   </div>
                 </div>
               )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default App;