// Envio do formulário de test drive pelo WhatsApp.
// Para receber em outro número, troque o valor abaixo (código do país + DDD + número, só dígitos).
const WHATSAPP_NUMERO = '5534996357570';

const form = document.getElementById('agendamento-form');
const aviso = document.getElementById('form-aviso');

function formatarData(valor) {
    const [ano, mes, dia] = valor.split('-');
    return `${dia}/${mes}/${ano}`;
}

form.addEventListener('submit', (evento) => {
    evento.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const dados = new FormData(form);
    const texto = [
        'Olá! Quero agendar um test drive pela JSCar.',
        '',
        `Carro: ${dados.get('carro')}`,
        `Data: ${formatarData(dados.get('data'))}`,
        `Horário: ${dados.get('horario')}`,
        `Nome: ${dados.get('nome')} ${dados.get('sobrenome')}`,
        `E-mail: ${dados.get('email')}`,
        '',
        `Mensagem: ${dados.get('mensagem')}`,
    ].join('\n');

    const link = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
    window.open(link, '_blank', 'noopener');

    aviso.textContent = 'Abrimos o WhatsApp com o seu pedido. É só tocar em enviar por lá.';
    form.reset();
});

// Impede datas no passado no campo de data.
const campoData = document.getElementById('data');
campoData.min = new Date().toISOString().split('T')[0];

// ---------- Ano automático no rodapé ----------
document.getElementById('ano').textContent = new Date().getFullYear();

// ---------- Menu no celular ----------
const header = document.querySelector('.header');
const botaoMenu = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');

function fecharMenu() {
    header.classList.remove('menu-aberto');
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
}

botaoMenu.addEventListener('click', () => {
    const aberto = header.classList.toggle('menu-aberto');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
    botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
});

menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', fecharMenu));

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') fecharMenu();
});

// ---------- Menu fica sólido ao rolar e botão de voltar ao topo ----------
const botaoTopo = document.querySelector('.voltar-topo');

function aoRolar() {
    const rolou = window.scrollY > 40;
    header.classList.toggle('rolou', rolou);
    botaoTopo.classList.toggle('visivel', window.scrollY > window.innerHeight);
}

window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

botaoTopo.addEventListener('click', () => window.scrollTo({ top: 0 }));

// ---------- Destaca no menu a seção que está na tela ----------
const linksMenu = [...menu.querySelectorAll('a[href^="#"]')];
const secoes = linksMenu
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

const observadorSecoes = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        const id = `#${entrada.target.id}`;
        linksMenu.forEach((link) => {
            const ativo = link.getAttribute('href') === id;
            link.classList.toggle('ativo', ativo);
            if (ativo) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    });
}, { rootMargin: '-45% 0px -50% 0px' });

secoes.forEach((secao) => observadorSecoes.observe(secao));

// ---------- Seções aparecem suavemente ao rolar ----------
const observadorRevelar = new IntersectionObserver((entradas, observador) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('revelado');
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.08 });

document.querySelectorAll('[data-revelar]').forEach((secao) => observadorRevelar.observe(secao));

// ---------- Vídeos: escolher o modelo do vídeo em destaque ----------
const videoDestaque = document.getElementById('videoDestaque');
const opcoesVideo = [...document.querySelectorAll('.opcao-video')];

opcoesVideo.forEach((opcao, indice) => {
    opcao.addEventListener('click', () => {
        if (opcao.classList.contains('ativo')) {
            videoDestaque.play().catch(() => {});
            return;
        }

        opcoesVideo.forEach((outra) => {
            const ativa = outra === opcao;
            outra.classList.toggle('ativo', ativa);
            outra.setAttribute('aria-pressed', String(ativa));
        });

        const { video, poster, titulo, descricao } = opcao.dataset;
        videoDestaque.pause();
        videoDestaque.poster = poster;
        videoDestaque.src = video;
        videoDestaque.setAttribute('aria-label', `Vídeo do ${titulo}`);
        document.getElementById('videoTitulo').textContent = titulo;
        document.getElementById('videoDescricao').textContent = descricao;
        document.getElementById('videoNumero').textContent = String(indice + 1).padStart(2, '0');

        videoDestaque.play().catch(() => {});
        videoDestaque.scrollIntoView({ block: 'nearest' });
    });
});

// ---------- Galeria com foto ampliada ----------
const fotos = [...document.querySelectorAll('.galeria img')];
const lightbox = document.querySelector('.lightbox');
const fotoAmpliada = lightbox.querySelector('img');
const legenda = lightbox.querySelector('figcaption');
let fotoAtual = 0;

function mostrarFoto(indice) {
    fotoAtual = (indice + fotos.length) % fotos.length;
    const foto = fotos[fotoAtual];
    fotoAmpliada.src = foto.src;
    fotoAmpliada.alt = foto.alt;
    legenda.textContent = `${foto.alt} (${fotoAtual + 1} de ${fotos.length})`;
}

fotos.forEach((foto, indice) => {
    foto.tabIndex = 0;
    foto.setAttribute('role', 'button');
    foto.setAttribute('aria-label', `Ampliar: ${foto.alt}`);

    const abrir = () => {
        mostrarFoto(indice);
        lightbox.showModal();
    };

    foto.addEventListener('click', abrir);
    foto.addEventListener('keydown', (evento) => {
        if (evento.key === 'Enter' || evento.key === ' ') {
            evento.preventDefault();
            abrir();
        }
    });
});

lightbox.querySelector('.lightbox-fechar').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.lightbox-anterior').addEventListener('click', () => mostrarFoto(fotoAtual - 1));
lightbox.querySelector('.lightbox-proxima').addEventListener('click', () => mostrarFoto(fotoAtual + 1));

lightbox.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') mostrarFoto(fotoAtual - 1);
    if (evento.key === 'ArrowRight') mostrarFoto(fotoAtual + 1);
});

// Fecha ao clicar fora da foto
lightbox.addEventListener('click', (evento) => {
    if (evento.target === lightbox) lightbox.close();
});

// ---------- Modelos do rodapé abrem o vídeo escolhido ----------
document.querySelectorAll('.footer [data-modelo]').forEach((link) => {
    link.addEventListener('click', (evento) => {
        const opcao = opcoesVideo[Number(link.dataset.modelo)];
        if (!opcao) return;
        evento.preventDefault();
        document.getElementById('Videos').scrollIntoView();
        opcao.click();
    });
});
