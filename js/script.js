document.documentElement.classList.add('js');

// Menu do celular
const botaoMenu = document.querySelector('.menu-botao');
const menu = document.querySelector('.menu');

function alternarMenu(abrir) {
    botaoMenu.setAttribute('aria-expanded', abrir);
    menu.classList.toggle('aberto', abrir);
}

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
const links = [...menu.querySelectorAll('a')];

function aoRolar() {
    botaoTopo.classList.toggle('visivel', window.scrollY > window.innerHeight);

    const fimDaPagina = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const atual = fimDaPagina
        ? links[links.length - 1]
        : links.filter((link) => {
            const secao = document.querySelector(link.hash);
            return secao.getBoundingClientRect().top <= window.innerHeight / 3;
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
