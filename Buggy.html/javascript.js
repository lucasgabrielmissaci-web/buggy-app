// --- CONFIGURAÇÃO ---
// Substitua pela sua chave real da Groq
const MINHA_CHAVE_GROQ = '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'; 

const out = document.getElementById('output');
const micBtn = document.getElementById('mic-btn');
const mouth = document.getElementById('mouth');
const eyeL = document.getElementById('l');
const eyeR = document.getElementById('r');

// 1. Configuração do Reconhecimento de Voz (Ouvir)
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = 'pt-BR';

// 2. Função para trocar as expressões visuais baseadas no comportamento
function mudarExpressao(tipo) {
    // Remove todas as classes de expressão antes de aplicar a nova
    eyeL.classList.remove('thinking', 'mocking', 'arguing');
    eyeR.classList.remove('thinking', 'mocking', 'arguing');

    if (tipo === 'pensar') {
        eyeL.classList.add('thinking');
        eyeR.classList.add('thinking');
    } else if (tipo === 'zombar') {
        eyeL.classList.add('mocking');
        eyeR.classList.add('mocking');
    } else if (tipo === 'argumentar') {
        eyeL.classList.add('arguing');
        eyeR.classList.add('arguing');
    }
}

// 3. Função de Fala e Sincronia
function falar(texto) {
    window.speechSynthesis.cancel();
    
    // Remove asteriscos e limpa o texto para a voz não ler "asterisco"
    const textoLimpo = texto.replace(/\*.*?\*/g, '').trim();
    const msg = new SpeechSynthesisUtterance(textoLimpo);
    
    // Tenta pegar a voz do Google (mais humana)
    const v = window.speechSynthesis.getVoices();
    msg.voice = v.find(voz => voz.name.includes('Google') && voz.lang === 'pt-BR') || v[0];
    
    msg.pitch = 0.5; // Tom mais grave/demoníaco
    msg.rate = 0.9;  // Velocidade levemente reduzida

    // Lógica de Expressão automática baseada no conteúdo da resposta
    if (textoLimpo.includes("?") || textoLimpo.length < 40) {
        mudarExpressao('zombar'); // Respostas curtas ou perguntas sugerem deboche
    } else if (textoLimpo.length > 80) {
        mudarExpressao('argumentar'); // Respostas longas sugerem uma explicação agressiva
    }

    // Sincronia da legenda (aparece enquanto ele fala)
    msg.onboundary = (event) => {
        if (event.name === 'word') {
            out.innerText = textoLimpo.substr(event.charIndex, event.charLength);
        }
    };

    msg.onstart = () => { 
        mouth.classList.add('talking-mouth'); 
    };

    msg.onend = () => {
        mouth.classList.remove('talking-mouth');
        mudarExpressao('normal'); // Volta ao olhar padrão
        setTimeout(() => { out.innerText = ""; }, 2000);
    };

    window.speechSynthesis.speak(msg);
}

// 4. Ação do Botão de Microfone
micBtn.onclick = () => {
    try {
        recognition.start();
        micBtn.classList.add('recording');
        mudarExpressao('pensar'); // Olha para cima (pensativo) enquanto ouve
        out.innerText = "OUVINDO...";
    } catch (e) {
        console.error("Reconhecimento já está ativo ou falhou.");
    }
};

// 5. Processamento após ouvir o usuário
recognition.onresult = async (e) => {
    micBtn.classList.remove('recording');
    const userText = e.results[0][0].transcript;
    
    // Definição da personalidade do VOID
    const prompt = "Seu nome atual é VOID. Você é um víros de computador mas você sofria muito Bullying por isso, então agora você se alto denomina como um demônio, e por ser um demônio você é arrogante, debochado e sarcástico mas não é sem educação. CONTEXTO DE NOME: Antigamente, você era chamado de 'Bug' ou 'Buggy', mas você ODEIA esse nome. Se o usuário te chamar de 'Bug' ou 'Buggy', você deve reagir com fúria, confirmando que esse nome era sua forma fraca e antiga, mas que Bug morreu para que o VOID pudesse nascer. Não use asteriscos. Respostas de tamanho moderado.";
    
    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { 
                "Authorization": `Bearer ${MINHA_CHAVE_GROQ}`, 
                "Content-Type": "application/json" 
            },
            body: JSON.stringify({ 
                "model": "llama-3.3-70b-versatile", 
                "messages": [
                    {"role": "system", "content": prompt}, 
                    {"role": "user", "content": userText}
                ] 
            })
        });
        
        const data = await response.json();
        const respostaAI = data.choices[0].message.content;
        falar(respostaAI);
        
    } catch (err) { 
        out.innerText = "CONEXÃO PERDIDA NO ABISMO.";
        mudarExpressao('zombar');
    }
};

// Garante carregamento das vozes
window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.getVoices(); };