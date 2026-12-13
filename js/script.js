// Menu do celular
const botaoMenu = document.querySelector('.menu-botao');
const menu = document.querySelector('.menu');

function alternarMenu(abrir) {
    botaoMenu.setAttribute('aria-expanded', abrir);
    menu.classList.toggle('aberto', abrir);
    // Com o painel aberto, o resto da página não rola nem recebe foco
    document.documentElement.classList.toggle('menu-aberto', abrir);
    document.querySelectorAll('main, footer, .topo').forEach((area) => {
        area.inert = abrir;
    });
}

// Se a tela aumentar com o menu aberto, ele é fechado
window.matchMedia('(max-width: 52rem)').addEventListener('change', () => alternarMenu(false));

botaoMenu.addEventListener('click', () => {
    alternarMenu(botaoMenu.getAttribute('aria-expanded') !== 'true');
});

// Fecha ao escolher um link, ao tocar fora ou com a tecla Esc
document.addEventListener('click', (evento) => {
    if (evento.target.closest('.menu a') || !evento.target.closest('.cabecalho')) {
        alternarMenu(false);
    }
});

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.classList.contains('aberto')) {
        alternarMenu(false);
        botaoMenu.focus();
    }
});

// Botão de voltar ao topo e link da seção atual no menu
const botaoTopo = document.querySelector('.topo');
const links = [...menu.querySelectorAll('ul a')];

const cabecalho = document.querySelector('.cabecalho');

function aoRolar() {
    cabecalho.classList.toggle('rolado', window.scrollY > 8);
    botaoTopo.classList.toggle('visivel', window.scrollY > window.innerHeight);

    const fimDaPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const atual = fimDaPagina
        ? links[links.length - 1]
        : links.filter((link) => {
            const secao = document.querySelector(link.hash);
            const { top, bottom } = secao.getBoundingClientRect();
            return top <= window.innerHeight / 3 && bottom > window.innerHeight / 3;
        }).pop();

    links.forEach((link) => {
        if (link === atual) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

botaoTopo.addEventListener('click', () => window.scrollTo({ top: 0 }));

// As barras de decomposição crescem quando a tabela aparece na tela
const tabela = document.querySelector('.tabela');

if ('IntersectionObserver' in window && tabela.getBoundingClientRect().top > window.innerHeight) {
    tabela.classList.add('aguardando');

    const observador = new IntersectionObserver(([entrada]) => {
        if (entrada.isIntersecting) {
            tabela.classList.remove('aguardando');
            observador.disconnect();
        }
    }, { rootMargin: '0px 0px -20% 0px' });

    observador.observe(tabela);
}

// Materiais: a ficha usa os mesmos dados da tabela, na mesma ordem
const materiais = [...document.querySelectorAll('.material')];
const linhas = tabela.querySelectorAll('tbody tr');
const ficha = document.querySelector('.ficha');

function mostrarMaterial(indice) {
    // A linha é procurada pelo nome, porque a tabela está ordenada por tempo
    const nome = materiais[indice].textContent.trim();
    const linha = [...linhas].find((item) => item.querySelector('th').textContent.trim() === nome);

    materiais.forEach((botao, i) => botao.setAttribute('aria-pressed', i === indice));
    ficha.querySelector('.ficha-icone').src = materiais[indice].querySelector('img').src;
    ficha.querySelector('.ficha-nome').textContent = nome;
    ficha.querySelector('.ficha-tempo').textContent = linha.querySelector('.tempo span').textContent;
    ficha.querySelector('.ficha-destino').textContent = linha.lastElementChild.textContent.trim();

    const { processo, impacto } = materiais[indice].dataset;
    ficha.querySelector('.ficha-processo').textContent = processo || '';
    ficha.querySelector('.ficha-impacto').textContent = impacto || '';
    ficha.querySelectorAll('.extra').forEach((item) => {
        item.hidden = !processo;
    });

    const aviso = ficha.querySelector('.ficha-aviso');
    aviso.textContent = materiais[indice].dataset.aviso || '';
    aviso.hidden = !aviso.textContent;

    const mensagem = `Olá! Quero reciclar ${nome.toLowerCase()}.`;
    ficha.querySelector('.ficha-link').href =
        `https://api.whatsapp.com/send?phone=5511977522043&text=${encodeURIComponent(mensagem)}`;
    ficha.querySelector('.ficha-link span').textContent = `Quero reciclar ${nome.toLowerCase()}`;
}

materiais.forEach((botao, indice) => {
    botao.addEventListener('click', () => {
        mostrarMaterial(indice);
        ficha.classList.remove('trocando');
        void ficha.offsetWidth; // reinicia a animação
        ficha.classList.add('trocando');

        // No celular a ficha fica abaixo dos círculos: rola o necessário para vê-la
        const { bottom } = ficha.getBoundingClientRect();
        if (bottom > window.innerHeight && window.matchMedia('(max-width: 62rem)').matches) {
            ficha.scrollIntoView({ block: 'nearest' });
        }
    });
});

mostrarMaterial(0);
ficha.hidden = false;

// Rio: cada lixo retirado clareia a água e traz peixes de volta
const rio = document.querySelector('.rio');
const lixos = [...rio.querySelectorAll('.lixo')];
const peixes = [...rio.querySelectorAll('.peixe')];
const painel = rio.querySelector('.rio-painel');
const aviso = painel.querySelector('p');
const reiniciar = painel.querySelector('.rio-reiniciar');

function atualizarRio() {
    const restantes = lixos.filter((lixo) => !lixo.classList.contains('retirado')).length;
    const retirados = lixos.length - restantes;

    rio.style.setProperty('--sujeira', restantes / lixos.length);
    peixes.forEach((peixe, i) => peixe.classList.toggle('voltou', i < 1 + retirados * 1.5));
    reiniciar.hidden = restantes > 0;

    if (retirados === 0) {
        aviso.textContent = 'Toque no lixo para limpar o rio.';
    } else if (restantes > 0) {
        aviso.textContent = `Muito bem! Falta retirar ${restantes} de ${lixos.length}.`;
    } else {
        aviso.textContent = 'Rio limpo, e os peixes voltaram!';
    }
}

lixos.forEach((lixo) => {
    lixo.addEventListener('click', () => {
        lixo.classList.add('retirado');
        atualizarRio();
        const proximo = lixos.find((item) => !item.classList.contains('retirado')) || reiniciar;
        proximo.focus({ preventScroll: true });
    });
});

reiniciar.addEventListener('click', () => {
    lixos.forEach((lixo) => lixo.classList.remove('retirado'));
    atualizarRio();
    lixos[0].focus({ preventScroll: true });
});

atualizarRio();
painel.hidden = false;

// Blocos abaixo da primeira tela surgem conforme a rolagem
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if ('IntersectionObserver' in window && !semMovimento) {
    const blocos = document.querySelectorAll(`.quem-foto, .quem-texto, .proposito, .ambiente .container,
        .entrega-conteudo > *, .corporativo h2, .corporativo-intro, .plano, .empresas, .impacto`);

    const revelador = new IntersectionObserver((entradas) => {
        entradas.filter((entrada) => entrada.isIntersecting).forEach(({ target }, ordem) => {
            target.style.setProperty('--atraso', `${ordem * 0.08}s`);
            target.classList.add('revelado');
            revelador.unobserve(target);

            // Terminada a entrada, o bloco volta ao estilo normal (e ao seu próprio hover)
            setTimeout(() => target.classList.remove('revelar', 'revelado'), 700 + ordem * 80);
        });
    }, { rootMargin: '0px 0px -8% 0px' });

    blocos.forEach((bloco) => {
        if (bloco.getBoundingClientRect().top > window.innerHeight) {
            bloco.classList.add('revelar');
            revelador.observe(bloco);
        }
    });
}
