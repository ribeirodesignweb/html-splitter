// Scripts extraídos automaticamente

// Inicializa ícones
        lucide.createIcons();

        // Variáveis globais para armazenar o conteúdo processado
        let processedHTML = '';
        let processedCSS = '';
        let processedJS = '';

        function switchTab(type) {
            // Esconde todos
            document.getElementById('out-html').classList.add('hidden');
            document.getElementById('out-css').classList.add('hidden');
            document.getElementById('out-js').classList.add('hidden');
            
            // Reseta abas
            ['html', 'css', 'js'].forEach(t => {
                const tab = document.getElementById(`tab-${t}`);
                tab.classList.remove('border-blue-500', 'text-blue-400');
                tab.classList.add('border-transparent', 'text-slate-400');
            });

            // Ativa o selecionado
            document.getElementById(`out-${type}`).classList.remove('hidden');
            const activeTab = document.getElementById(`tab-${type}`);
            activeTab.classList.remove('border-transparent', 'text-slate-400');
            activeTab.classList.add('border-blue-500', 'text-blue-400');
        }

        function clearAll() {
            document.getElementById('inputCode').value = '';
            document.getElementById('out-html').value = '';
            document.getElementById('out-css').value = '';
            document.getElementById('out-js').value = '';
            document.getElementById('empty-state').classList.remove('hidden');
            document.getElementById('downloadBtn').disabled = true;
            document.getElementById('stats-msg').textContent = 'Aguardando processamento...';
            processedHTML = '';
            processedCSS = '';
            processedJS = '';
        }

        function processCode() {
            const rawCode = document.getElementById('inputCode').value;
            if (!rawCode.trim()) {
                alert("Por favor, insira algum código HTML primeiro.");
                return;
            }

            // Usando DOMParser para manipular o HTML com segurança
            const parser = new DOMParser();
            const doc = parser.parseFromString(rawCode, 'text/html');

            // 1. Extrair e Processar CSS
            const styleTags = doc.querySelectorAll('style');
            let cssContent = "/* Estilos extraídos automaticamente */\n\n";
            
            if (styleTags.length > 0) {
                styleTags.forEach(tag => {
                    cssContent += tag.innerHTML.trim() + "\n\n";
                    tag.remove(); // Remove do HTML
                });
            } else {
                cssContent += "/* Nenhum estilo inline encontrado */";
            }

            // 2. Extrair e Processar JS
            const scriptTags = doc.querySelectorAll('script');
            let jsContent = "// Scripts extraídos automaticamente\n\n";
            let hasScript = false;

            scriptTags.forEach(tag => {
                // Ignora scripts externos (que já têm src) e scripts de tipo module se necessário, mas aqui focamos no básico
                if (!tag.hasAttribute('src') && tag.type !== 'application/json' && tag.type !== 'application/ld+json') {
                    jsContent += tag.innerHTML.trim() + "\n\n";
                    tag.remove(); // Remove do HTML
                    hasScript = true;
                }
            });
            
            if (!hasScript) jsContent += "// Nenhum script inline encontrado";


            // 3. Adicionar links para os novos arquivos no HTML
            
            // Link CSS (no head)
            const linkTag = doc.createElement('link');
            linkTag.rel = 'stylesheet';
            linkTag.href = 'css/style.css';
            doc.head.appendChild(linkTag);

            // Script JS (no final do body)
            if (hasScript || jsContent.length > 50) { // Só adiciona se tiver conteúdo
                const scriptTag = doc.createElement('script');
                scriptTag.src = 'js/script.js';
                // Tenta adicionar no final do body, se não existir body, adiciona no final do html
                if (doc.body) {
                    doc.body.appendChild(scriptTag);
                } else {
                    doc.documentElement.appendChild(scriptTag);
                }
            }

            // 4. Formatar HTML Final
            // DOMParser remove o doctype, precisamos recolocar
            processedHTML = "<!DOCTYPE html>\n" + doc.documentElement.outerHTML;
            processedCSS = cssContent;
            processedJS = jsContent;

            // 5. Atualizar UI
            document.getElementById('out-html').value = processedHTML;
            document.getElementById('out-css').value = processedCSS;
            document.getElementById('out-js').value = processedJS;
            
            document.getElementById('empty-state').classList.add('hidden');
            document.getElementById('downloadBtn').disabled = false;
            
            // Atualizar stats
            const cssCount = styleTags.length;
            const jsCount = hasScript ? "Sim" : "Não";
            document.getElementById('stats-msg').textContent = `Sucesso! Extraído: ${cssCount} blocos de estilo e scripts JS.`;
        }

        function downloadZip() {
            if (!processedHTML) return;

            const zip = new JSZip();

            // Estrutura de pastas solicitada
            // Raiz: index.html
            zip.file("index.html", processedHTML);

            // Pasta css: style.css
            const cssFolder = zip.folder("css");
            cssFolder.file("style.css", processedCSS);

            // Pasta js: script.js
            const jsFolder = zip.folder("js");
            jsFolder.file("script.js", processedJS);

            // Gerar e baixar
            zip.generateAsync({type:"blob"})
            .then(function(content) {
                // Nome do arquivo com timestamp para não duplicar
                const fileName = `projeto-web-${new Date().getTime()}.zip`;
                saveAs(content, fileName);
            });
        }

