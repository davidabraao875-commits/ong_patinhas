
const botaoTopo = document.querySelector('#btn-topo');
const linksMenu = document.querySelectorAll('.menu a');

window.addEventListener('scroll', function () {

  if (window.scrollY > 400) {
    botaoTopo.classList.add('visivel');
  } else {
    botaoTopo.classList.remove('visivel');
  }

  const posicao = window.scrollY + 120; 

  linksMenu.forEach(function (link) {
    const secao = document.querySelector(link.getAttribute('href'));
    if (!secao) return;

    const inicio = secao.offsetTop;
    const fim = inicio + secao.offsetHeight;

    if (posicao >= inicio && posicao < fim) {
      link.classList.add('ativo');
    } else {
      link.classList.remove('ativo');
    }
  });
});

botaoTopo.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const botoesFiltro = document.querySelectorAll('.btn-filtro');
const cartoesAnimais = document.querySelectorAll('.animal');
const textoContagem = document.querySelector('#contagem-animais');

botoesFiltro.forEach(function (botao) {
  botao.addEventListener('click', function () {
    const filtro = botao.dataset.filtro; 

    // Troca o botão destacado
    botoesFiltro.forEach(function (b) {
      b.classList.remove('ativo');
    });
    botao.classList.add('ativo');

    
    let quantidade = 0;
    cartoesAnimais.forEach(function (cartao) {
      if (filtro === 'todos' || cartao.dataset.tipo === filtro) {
        cartao.classList.remove('oculto');
        quantidade++;
      } else {
        cartao.classList.add('oculto');
      }
    });


    textoContagem.textContent = 'Mostrando ' + quantidade + (quantidade === 1 ? ' animal' : ' animais');
  });
});

const CUSTO_RACAO_DIA = 6;     
const CUSTO_VACINA = 45;       
const CUSTO_CASTRACAO = 180;  

const formDoacao = document.querySelector('#form-doacao');
const campoValor = document.querySelector('#valor-doacao');
const infoCotacao = document.querySelector('#cotacao-info');
const resultadoDoacao = document.querySelector('#resultado-doacao');

let cotacoes = null; 


function formatar(valor, idioma, moeda) {
  return valor.toLocaleString(idioma, { style: 'currency', currency: moeda });
}


async function buscarCotacoes() {
  infoCotacao.textContent = 'Buscando cotação atualizada...';

  try {
    const resposta = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL');

    if (!resposta.ok) {
      throw new Error('Erro na API: ' + resposta.status);
    }

    const dados = await resposta.json();

   
    cotacoes = {
      dolar: parseFloat(dados.USDBRL.bid),
      euro: parseFloat(dados.EURBRL.bid)
    };


    const partes = dados.USDBRL.create_date.split(' ');
    const data = partes[0].split('-').reverse().join('/');
    const hora = partes[1].slice(0, 5);

    infoCotacao.textContent =
      '1 USD = ' + formatar(cotacoes.dolar, 'pt-BR', 'BRL') +
      ' | 1 EUR = ' + formatar(cotacoes.euro, 'pt-BR', 'BRL') +
      ' (atualizado em ' + data + ' às ' + hora + ')';
  } catch (erro) {
    console.error(erro);
    cotacoes = null;
    infoCotacao.textContent = 'Não foi possível carregar a cotação agora.';
  }
}

function plural(quantidade, singular, pluralTexto) {
  return quantidade === 1 ? singular : pluralTexto;
}

formDoacao.addEventListener('submit', async function (evento) {
  evento.preventDefault(); 

  const valor = parseFloat(campoValor.value);

  if (isNaN(valor) || valor <= 0) {
    resultadoDoacao.innerHTML = '<p class="erro-calc">Digite um valor maior que zero.</p>';
    return;
  }

  if (cotacoes === null) {
    await buscarCotacoes();
  }


  const diasRacao = Math.floor(valor / CUSTO_RACAO_DIA);
  const vacinas = Math.floor(valor / CUSTO_VACINA);
  const castracoes = Math.floor(valor / CUSTO_CASTRACAO);


  let html = '<h4>Com ' + formatar(valor, 'pt-BR', 'BRL') + ' você ajuda assim:</h4>';

  html += '<ul class="impacto-lista">';
  if (diasRacao > 0) {
    html += '<li><strong>' + diasRacao + '</strong> ' + plural(diasRacao, 'dia', 'dias') + ' de ração para 1 animal</li>';
  }
  if (vacinas > 0) {
    html += '<li><strong>' + vacinas + '</strong> ' + plural(vacinas, 'vacina aplicada', 'vacinas aplicadas') + '</li>';
  }
  if (castracoes > 0) {
    html += '<li><strong>' + castracoes + '</strong> ' + plural(castracoes, 'castração realizada', 'castrações realizadas') + '</li>';
  }
  if (diasRacao === 0) {
    html += '<li>Toda ajuda conta! A partir de ' + formatar(CUSTO_RACAO_DIA, 'pt-BR', 'BRL') + ' garantimos um dia de ração.</li>';
  }
  html += '</ul>';

  if (cotacoes !== null) {
    html += '<p class="conversao">Em moeda internacional, isso seria cerca de ' +
            '<strong>' + formatar(valor / cotacoes.dolar, 'en-US', 'USD') + '</strong> ou ' +
            '<strong>' + formatar(valor / cotacoes.euro, 'de-DE', 'EUR') + '</strong>.</p>';
  } else {
    html += '<p class="conversao">A conversão para dólar e euro está indisponível no momento.</p>';
  }

  html += '<p class="nota-pequena">Valores de exemplo, para fins acadêmicos.</p>';

  resultadoDoacao.innerHTML = html;
});

document.querySelectorAll('.btn-atalho').forEach(function (botao) {
  botao.addEventListener('click', function () {
    campoValor.value = botao.dataset.valor;
    formDoacao.requestSubmit(); 
  });
});


buscarCotacoes();



const formVoluntario = document.querySelector('#form-voluntario');
const mensagemVoluntario = document.querySelector('#msg-voluntario');
const campoCep = document.querySelector('#vol-cep');
const statusCep = document.querySelector('#status-cep');

function validarNome(valor) {
  const palavras = valor.trim().split(' ').filter(function (p) { return p !== ''; });
  if (palavras.length < 2) return 'Digite nome e sobrenome.';
  return '';
}

function validarEmail(valor) {
  const padrao = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!padrao.test(valor)) return 'Digite um e-mail válido. Ex: nome@email.com';
  return '';
}

function validarSenha(valor) {
  if (valor.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (!/[0-9]/.test(valor)) return 'Inclua pelo menos um número.';
  return '';
}

function validarCep(valor) {
  if (valor.replace(/\D/g, '').length !== 8) return 'O CEP tem 8 números.';
  return '';
}

function validarUf(valor) {
  if (!/^[A-Za-z]{2}$/.test(valor.trim())) return 'Use a sigla com 2 letras. Ex: PB';
  return '';
}

function validarObrigatorio(valor) {
  if (valor.trim() === '') return 'Campo obrigatório.';
  return '';
}


const validadores = {
  'vol-nome': validarNome,
  'vol-email': validarEmail,
  'vol-senha': validarSenha,
  'vol-cep': validarCep,
  'vol-rua': validarObrigatorio,
  'vol-numero': validarObrigatorio,
  'vol-bairro': validarObrigatorio,
  'vol-cidade': validarObrigatorio,
  'vol-uf': validarUf,
  'vol-interesse': validarObrigatorio
};

function validarCampo(campo) {
  const mensagem = validadores[campo.id](campo.value);
  const textoErro = document.querySelector('#erro-' + campo.id);

  textoErro.textContent = mensagem;

  if (mensagem === '') {
    campo.classList.remove('invalido');
    campo.classList.add('valido');
    return true;
  }

  campo.classList.remove('valido');
  campo.classList.add('invalido');
  return false;
}

Object.keys(validadores).forEach(function (id) {
  const campo = document.getElementById(id);
  campo.addEventListener('input', function () {
    validarCampo(campo);
  });
});

async function buscarCep(cep) {
  statusCep.textContent = 'Buscando endereço...';

  try {
    const resposta = await fetch('https://viacep.com.br/ws/' + cep + '/json/');
    const dados = await resposta.json();

    if (dados.erro) {
      statusCep.textContent = 'CEP não encontrado. Preencha o endereço manualmente.';
      return;
    }

    document.querySelector('#vol-rua').value = dados.logradouro;
    document.querySelector('#vol-bairro').value = dados.bairro;
    document.querySelector('#vol-cidade').value = dados.localidade;
    document.querySelector('#vol-uf').value = dados.uf;

    ['vol-rua', 'vol-bairro', 'vol-cidade', 'vol-uf'].forEach(function (id) {
      validarCampo(document.getElementById(id));
    });

    statusCep.textContent = 'Endereço encontrado! Agora é só digitar o número.';
    document.querySelector('#vol-numero').focus();
  } catch (erro) {
    console.error(erro);
    statusCep.textContent = 'Não foi possível buscar o CEP. Preencha manualmente.';
  }
}

campoCep.addEventListener('input', function () {
  const numeros = campoCep.value.replace(/\D/g, '').slice(0, 8);

  if (numeros.length > 5) {
    campoCep.value = numeros.slice(0, 5) + '-' + numeros.slice(5);
  } else {
    campoCep.value = numeros;
  }

  if (numeros.length === 8) {
    buscarCep(numeros);
  } else {
    statusCep.textContent = '';
  }
});


formVoluntario.addEventListener('submit', function (evento) {
  evento.preventDefault();


  let tudoCerto = true;
  let primeiroInvalido = null;

  Object.keys(validadores).forEach(function (id) {
    const campo = document.getElementById(id);
    if (!validarCampo(campo)) {
      tudoCerto = false;
      if (primeiroInvalido === null) primeiroInvalido = campo;
    }
  });

  if (!tudoCerto) {
    mensagemVoluntario.className = 'msg-form msg-erro';
    mensagemVoluntario.textContent = 'Corrija os campos destacados em vermelho.';
    primeiroInvalido.focus();
    return;
  }

  const primeiroNome = document.querySelector('#vol-nome').value.trim().split(' ')[0];

  mensagemVoluntario.className = 'msg-form msg-sucesso';
  mensagemVoluntario.textContent = 'Obrigado, ' + primeiroNome + '! Seu cadastro foi recebido. (Simulação acadêmica: nenhum dado é enviado.)';

  formVoluntario.reset();
  statusCep.textContent = '';

  Object.keys(validadores).forEach(function (id) {
    document.getElementById(id).classList.remove('valido', 'invalido');
  });
});

const localOng = { lat: -7.1195, lng: -34.8450 }; 

const areasAtuacao = [
  {
    nome: 'Resgates',
    descricao: 'Região onde nossa equipe faz resgates de animais.',
    lat: -7.1195, lng: -34.8450, raio: 1500, cor: '#c8443a'
  },
  {
    nome: 'Mutirões de castração',
    descricao: 'Bairros que recebem os mutirões de castração gratuita.',
    lat: -7.1350, lng: -34.8600, raio: 1600, cor: '#f4b942'
  },
  {
    nome: 'Feiras de adoção',
    descricao: 'Região das feiras de adoção na praça.',
    lat: -7.1050, lng: -34.8300, raio: 1200, cor: '#1e4d40'
  }
];

const divMapa = document.querySelector('#mapa');
const controlesMapa = document.querySelector('#controles-mapa');

if (typeof L === 'undefined') {
  divMapa.textContent = 'Não foi possível carregar o mapa. Verifique sua conexão com a internet.';
} else {
  const mapa = L.map('mapa').setView([localOng.lat, localOng.lng], 13);

  
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(mapa);

 
  L.marker([localOng.lat, localOng.lng])
    .addTo(mapa)
    .bindPopup('<strong>Patinhas em Casa</strong><br>Rua das Acácias, 123, Centro');

  const circulos = [];

  
  areasAtuacao.forEach(function (area) {
    const circulo = L.circle([area.lat, area.lng], {
      radius: area.raio,
      color: area.cor,
      fillColor: area.cor,
      fillOpacity: 0.25
    }).bindPopup('<strong>' + area.nome + '</strong><br>' + area.descricao);

    circulo.addTo(mapa);
    circulos.push(circulo);


    const rotulo = document.createElement('label');
    rotulo.className = 'controle-area';
    rotulo.innerHTML = '<input type="checkbox" checked> <span class="cor-area" style="background:' + area.cor + '"></span> ' + area.nome;

    rotulo.querySelector('input').addEventListener('change', function (evento) {
      if (evento.target.checked) {
        circulo.addTo(mapa);
      } else {
        mapa.removeLayer(circulo);
      }
    });

    controlesMapa.appendChild(rotulo);
  });

  mapa.fitBounds(L.featureGroup(circulos).getBounds().pad(0.15));
}
