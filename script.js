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
