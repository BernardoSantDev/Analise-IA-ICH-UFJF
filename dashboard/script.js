
// =========================================
// CONFIGURAÇÕES INICIAIS
// =========================================

const screens = [...document.querySelectorAll(".screen")];

const charts = [...document.querySelectorAll(".chart")];

const navLinks = [...document.querySelectorAll("#nav a")];

const reduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let current = 0;


// =========================================
// EIXOS DOS GRÁFICOS
// =========================================

// Adiciona o eixo percentual aos gráficos
// que ainda não possuem um.

charts.forEach(chart => {

    const hasBars = chart.querySelector(".barrow");

    const hasAxis = chart.querySelector(".axis");

    if (hasBars && !hasAxis) {

        const axis = document.createElement("div");

        axis.className = "axis";

        axis.innerHTML = `
            <div>
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
            </div>
        `;

        chart.appendChild(axis);
    }

});


// =========================================
// ANIMAÇÃO DOS INDICADORES NUMÉRICOS
// =========================================

function animateCount(element) {

    if (element.dataset.animated) {
        return;
    }

    element.dataset.animated = "true";

    const original = element.textContent.trim();

    if (reduced.matches) {
        return;
    }

    // Não anima expressões como "1 de 67".

    if (!/^\d+(,\d+)?%?$/.test(original)) {
        return;
    }

    const target = parseFloat(
        original.replace(",", ".")
    );

    const decimals = original.includes(",") ? 1 : 0;

    const suffix = original.endsWith("%") ? "%" : "";

    const duration = 900;

    const start = performance.now();

    function update(now) {

        const progress = Math.min(
            (now - start) / duration,
            1
        );

        const easing =
            1 - Math.pow(1 - progress, 3);

        const value = target * easing;

        element.textContent =
            value.toFixed(decimals).replace(".", ",")
            + suffix;

        if (progress < 1) {

            requestAnimationFrame(update);

        } else {

            element.textContent = original;

        }

    }

    requestAnimationFrame(update);

}


// =========================================
// ANIMAÇÕES DE ENTRADA
// =========================================

// Define um atraso diferente para cada barra.

charts.forEach(chart => {

    chart.querySelectorAll(".track").forEach((bar, i) => {

        bar.style.setProperty(
            "--delay",
            `${i * 35}ms`
        );

    });

    chart.querySelectorAll(".heat td").forEach((cell, i) => {

        cell.style.setProperty(
            "--delay",
            `${i * 20}ms`
        );

    });

});


function revealSection(section) {

    section.classList.add("seen");

    section.querySelectorAll(".number").forEach(
        animateCount
    );

}


// Observa quando uma seção entra na tela.

if ("IntersectionObserver" in window && !reduced.matches) {

    document.documentElement.classList.add("js");

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                revealSection(entry.target);

                observer.unobserve(entry.target);

            }

        });

    }, {

        threshold: 0.05

    });

    screens.forEach(section => {

        observer.observe(section);

    });

} else {

    screens.forEach(revealSection);

}


// =========================================
// BARRA DE PROGRESSO
// =========================================

function updateProgress() {

    const maxScroll =
        document.documentElement.scrollHeight
        - window.innerHeight;

    const progress = maxScroll > 0

        ? window.scrollY / maxScroll * 100

        : 100;

    const percentage = Math.min(
        100,
        Math.max(0, progress)
    );

    document.querySelector(".progress i").style.width =
        `${percentage}%`;

    document.querySelector(".progress").setAttribute(
        "aria-valuenow",
        Math.round(percentage)
    );

    updateNavigation();

}


// =========================================
// NAVEGAÇÃO ENTRE SEÇÕES
// =========================================

function updateNavigation() {

    const marker = window.innerHeight * 0.38;

    current = 0;

    screens.forEach((section, index) => {

        if (section.getBoundingClientRect().top <= marker) {

            current = index;

        }

    });

    navLinks.forEach((link, index) => {

        const active = index === current;

        link.classList.toggle("active", active);

        if (active) {

            link.setAttribute("aria-current", "location");

        } else {

            link.removeAttribute("aria-current");

        }

    });

}


function goToSection(index) {

    const target = Math.max(
        0,
        Math.min(screens.length - 1, index)
    );

    screens[target].scrollIntoView({

        behavior: reduced.matches ? "auto" : "smooth",

        block: "start"

    });

}


window.addEventListener("scroll", updateProgress, {

    passive: true

});

window.addEventListener("resize", updateProgress);

updateProgress();


// =========================================
// MODO TELA CHEIA
// =========================================

const fullscreenButton = document.getElementById("full");

async function toggleFullscreen() {

    try {

        if (document.fullscreenElement) {

            await document.exitFullscreen();

        } else {

            await document.documentElement.requestFullscreen();

        }

    } catch (error) {

        alert("Tela cheia indisponível. Utilize F11.");

    }

}

fullscreenButton.addEventListener(
    "click",
    toggleFullscreen
);

document.addEventListener("fullscreenchange", () => {

    fullscreenButton.textContent = document.fullscreenElement

        ? "⛶ Sair da tela cheia"

        : "⛶ Tela cheia";

});


// =========================================
// ATALHOS DO TECLADO
// =========================================

document.addEventListener("keydown", event => {

    const panel = document.getElementById("panel");

    if (

        panel.open ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.shiftKey ||
        event.target.closest("input, select, textarea, button")

    ) {

        return;

    }

    if (event.key === "ArrowDown") {

        event.preventDefault();

        goToSection(current + 1);

    }

    if (event.key === "ArrowUp") {

        event.preventDefault();

        goToSection(current - 1);

    }

    if (event.key.toLowerCase() === "f") {

        event.preventDefault();

        toggleFullscreen();

    }

});


// =========================================
// INFORMAÇÕES DOS GRÁFICOS
// =========================================

const INFORMACOES = {

    "Perfil dos participantes": {

        mostra: "Distribuição dos participantes por vínculo institucional.",

        insight: "A consulta é predominantemente docente, com 94,4% das respostas."

    },

    "Departamentos": {

        mostra: "Distribuição dos participantes entre os departamentos informados.",

        insight: "História e Ciências Sociais possuem maior participação na amostra."

    },

    "Familiaridade com IA": {

        mostra: "Frequência de utilização das ferramentas de inteligência artificial.",

        insight: "57,7% dos participantes usam IA frequentemente ou diariamente."

    },

    "Atividades de pesquisa": {

        mostra: "Atividades de pesquisa realizadas com auxílio da inteligência artificial.",

        insight: "A IA é utilizada principalmente como ferramenta de apoio, especialmente em tradução e levantamento bibliográfico."

    },

    "Três usos por familiaridade": {

        mostra: "Comparação das atividades de pesquisa entre dois grupos de familiaridade.",

        insight: "Usuários frequentes ou diários apresentam maior utilização nas três atividades."

    },

    "Atividades de pesquisa por departamento": {

        mostra: "Percentual de utilização de IA em diferentes atividades dentro de cada departamento.",

        insight: "História destaca-se em tradução. Geociências apresenta destaque em levantamento bibliográfico. Turismo e Filosofia devem ser interpretados considerando suas bases reduzidas."

    },

    "Uso frequente ou diário por departamento": {

        mostra: "Proporção dos participantes que utilizam IA frequentemente ou diariamente em cada departamento.",

        insight: "Existem diferenças entre as áreas, mas as amostras pequenas não permitem generalizações."

    },

    "Orientação aos estudantes": {

        mostra: "Orientações declaradas pelos docentes sobre a utilização de IA.",

        insight: "Predominam orientações informais ou ausência de discussão sobre o tema."

    },

    "Prática de ensino mais apoiada": {

        mostra: "Preferências dos participantes sobre práticas de ensino com IA.",

        insight: "O uso crítico e transparente é a opção mais apoiada, com 49,3%."

    },

    "Riscos percebidos": {

        mostra: "Categorias temáticas identificadas nas respostas abertas sobre riscos.",

        insight: "Autonomia e pensamento crítico constituem a principal preocupação."

    },

    "Benefícios percebidos": {

        mostra: "Categorias temáticas identificadas nas respostas abertas sobre benefícios.",

        insight: "Agilidade e produtividade representam o benefício mais mencionado."

    },

    "Riscos na gestão": {

        mostra: "Riscos associados à utilização de IA na gestão acadêmica e administrativa.",

        insight: "Informações enviesadas são apontadas por 76,1% dos participantes."

    },

    "Proibição de IA em documentos sigilosos": {

        mostra: "Posicionamentos sobre estender a proibição de IA a documentos sigilosos.",

        insight: "50,7% dos respondentes concordam integralmente com a extensão da proibição."

    },

    "Concordância total por familiaridade": {

        mostra: "Comparação da concordância integral com a proibição entre grupos de familiaridade.",

        insight: "A concordância total é maior entre participantes com baixo ou nenhum uso de IA."

    },

    "Avaliação da Portaria do CNPq": {

        mostra: "Avaliação dos participantes sobre a Portaria do CNPq.",

        insight: "A avaliação é predominantemente favorável, embora existam desafios de implementação."

    },

    "Preparar para o uso ético": {

        mostra: "Propostas para preparar a comunidade acadêmica para o uso ético de IA.",

        insight: "Capacitação e formação são mencionadas por 60,6% dos participantes."

    },

    "Transparência e controle na gestão": {

        mostra: "Propostas de mecanismos de transparência e controle.",

        insight: "Declaração de uso, normas institucionais e supervisão humana aparecem entre as principais propostas."

    },

    "Comentários sobre a política do ICH": {

        mostra: "Temas identificados nas sugestões sobre a política institucional.",

        insight: "Os comentários destacados reforçam a importância da ética, formação e regulamentação."

    }

};


// =========================================
// PAINEL DE INFORMAÇÕES
// =========================================

const panel = document.getElementById("panel");

const panelTitle = document.getElementById("panel-title");

const panelBody = document.getElementById("panel-body");

const closeButton = document.getElementById("close");

let lastButton = null;


// Adiciona um título e um parágrafo ao painel.

function addPanelSection(title, content) {

    const heading = document.createElement("h3");

    heading.textContent = title;

    const paragraph = document.createElement("p");

    paragraph.textContent = content;

    panelBody.append(heading, paragraph);

}


// Abre o painel de um gráfico.

function openInfo(chart, button) {

    lastButton = button;

    const title = chart.querySelector("h3").textContent.trim();

    const data = INFORMACOES[title] || {};

    const base = chart.querySelector(".meta").textContent.trim();

    panelTitle.textContent = title;

    panelBody.replaceChildren();

    addPanelSection(

        "O que o gráfico mostra",

        data.mostra || "Distribuição das respostas da consulta."

    );

    addPanelSection("Base (n)", base);

    addPanelSection(

        "Insight",

        data.insight || ""

    );

    let reading = "Cada barra começa em zero e representa a porcentagem da base indicada.";

    if (chart.querySelector(".pie")) {

        reading = "Cada setor representa a proporção dos participantes em uma categoria.";

    } else if (chart.querySelector(".heat")) {

        reading = "Cada linha utiliza o departamento como base. Tons mais claros indicam maior percentual.";

    } else if (chart.classList.contains("comparison")) {

        reading = "Compare os percentuais dentro de cada grupo de familiaridade.";

    }

    addPanelSection("Como ler", reading);

    addPanelSection(

        "Fonte",

        "Formulário consultivo · ICH / UFJF."

    );

    document.getElementById("tooltip").hidden = true;

    panel.showModal();

    panel.scrollTop = 0;

}


// Criação automática dos botões + INFO.

charts.forEach(chart => {

    const head = chart.querySelector(".chart-head");

    const title = chart.querySelector("h3").textContent.trim();

    const button = document.createElement("button");

    button.className = "info";

    button.type = "button";

    button.textContent = "+ INFO";

    button.setAttribute(

        "aria-label",

        `Mais informações sobre ${title}`

    );

    button.addEventListener("click", () => {

        openInfo(chart, button);

    });

    head.appendChild(button);

});


// Fechamento do painel.

closeButton.addEventListener("click", () => {

    panel.close();

});


panel.addEventListener("click", event => {

    if (event.target !== panel) {
        return;
    }

    const bounds = panel.getBoundingClientRect();

    const outside =

        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom;

    if (outside) {

        panel.close();

    }

});


panel.addEventListener("close", () => {

    lastButton?.focus();

});


// =========================================
// FILTROS DE FAMILIARIDADE
// =========================================

document.querySelectorAll(".comparison").forEach(chart => {

    const filter = document.createElement("label");

    filter.className = "filter";

    filter.innerHTML = `

        Comparação por familiaridade

        <select>

            <option value="all">Todos</option>

            <option value="0">Baixo ou nenhum uso</option>

            <option value="1">Frequente ou diário</option>

        </select>

    `;

    const legend = chart.querySelector(".compare-legend");

    legend.before(filter);

    const select = filter.querySelector("select");

    select.addEventListener("change", () => {

        const value = select.value;

        chart.querySelectorAll("[data-series]").forEach(item => {

            item.hidden =

                value !== "all" &&
                item.dataset.series !== value;

        });

    });

});


// =========================================
// PREPARAÇÃO DOS TOOLTIPS
// =========================================

// Extrai os dados das barras diretamente do HTML.

document.querySelectorAll(".barrow").forEach(row => {

    const label = row.querySelector("span").textContent.trim();

    const percent = row.querySelector("strong").textContent.trim();

    const count = row.dataset.count;

    const base =

        row.dataset.base ||
        row.closest(".chart").dataset.base;

    const group = row.closest(".group");

    const groupName = group

        ? group.querySelector("h4").textContent.trim() + " · "

        : "";

    row.dataset.tip =
        `${groupName}${label}: ${count} de ${base} (${percent})`;

    row.tabIndex = 0;

    row.setAttribute("aria-label", row.dataset.tip);

});


// Prepara os dados das células do mapa de calor.

document.querySelectorAll(".heat td").forEach(cell => {

    const row = cell.closest("tr");

    const table = cell.closest("table");

    const department = row.querySelector("th").textContent.trim();

    const activity = table.tHead.rows[0].cells[
        cell.cellIndex
    ].textContent.trim();

    const base = Number(row.dataset.base);

    const percent = parseFloat(

        cell.textContent.replace(",", ".")

    );

    const count = Math.round(

        percent * base / 100

    );

    cell.dataset.tip =

        `${department} · ${activity}: ` +
        `${count} de ${base} (${cell.textContent.trim()})`;

    cell.tabIndex = 0;

    cell.setAttribute("aria-label", cell.dataset.tip);

});


document.querySelectorAll(".pie-item").forEach(item => {

    item.tabIndex = 0;

    item.setAttribute("aria-label", item.dataset.tip);

});


// =========================================
// EXIBIÇÃO DOS TOOLTIPS
// =========================================

const tooltip = document.getElementById("tooltip");


function showTooltip(element, x, y) {

    tooltip.textContent = element.dataset.tip;

    tooltip.hidden = false;

    const bounds = tooltip.getBoundingClientRect();

    const left = Math.max(

        8,

        Math.min(
            window.innerWidth - bounds.width - 8,
            x + 12
        )

    );

    const top = Math.max(

        8,

        Math.min(
            window.innerHeight - bounds.height - 8,
            y + 12
        )

    );

    tooltip.style.left = `${left}px`;

    tooltip.style.top = `${top}px`;

}


function hideTooltip() {

    tooltip.hidden = true;

}


// Mouse.

document.addEventListener("pointerover", event => {

    const element = event.target.closest("[data-tip]");

    if (element) {

        showTooltip(

            element,
            event.clientX,
            event.clientY

        );

    }

});


document.addEventListener("pointermove", event => {

    const element = event.target.closest("[data-tip]");

    if (element) {

        showTooltip(

            element,
            event.clientX,
            event.clientY

        );

    }

});


document.addEventListener("pointerout", event => {

    const element = event.target.closest("[data-tip]");

    if (element && !element.contains(event.relatedTarget)) {

        hideTooltip();

    }

});


// Navegação por teclado.

document.addEventListener("focusin", event => {

    const element = event.target.closest("[data-tip]");

    if (element) {

        const bounds = element.getBoundingClientRect();

        showTooltip(

            element,
            bounds.left,
            bounds.bottom

        );

    }

});


document.addEventListener("focusout", event => {

    if (event.target.closest("[data-tip]")) {

        hideTooltip();

    }

});


window.addEventListener("scroll", hideTooltip, {

    passive: true

});
