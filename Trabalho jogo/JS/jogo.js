// 1. Pega o canvas do HTML
const canvas = document.getElementById('canvas');
// 2. Cria o pincel (contexto 2D)
const ctx = canvas.getContext('2d');

const TAMANHO_CELULA = 20;// TAMANHO DO QUADRADO
const COLUNAS = canvas.width / TAMANHO_CELULA; // QUANTOS QUADRADOS
const LINHAS = canvas.height / TAMANHO_CELULA;

//VARIÁVEIS
let cobra, direcao, proximaDirecao, maca, pontos, intervalo, rodando;

function iniciarJogo() {
  cobra = [
    { x: 5, y: 10 },//CABEÇA
    { x: 4, y: 10 },//CORPO
    { x: 3, y: 10 } // CAUDA
  ];

  // 2. Configura a física e estado do jogo
  direcao = { x: 1, y: 0 };
  proximaDirecao = { x: 1, y: 0 };
  pontos = 0;
  rodando = true;

  // 3. Reseta os elementos visuais do HTML
  document.getElementById('pontuacao').textContent = 0;
  document.getElementById('tela-gameover').style.display = 'none';

  gerarMaca();

  clearInterval(intervalo);
  intervalo = setInterval(loop, 150);
}

function gerarMaca() {
      // Começa dizendo que a posição da maçã NÃO é válida ainda
  let posicaoValida = false;
    // O "!" inverte o valor. Enquanto "posicaoValida" for FALSE, o "while" continua repetindo
  while (!posicaoValida) {

        // Sorteia uma coordenada X e Y aleatória dentro dos limites da tela
    maca = {
      x: Math.floor(Math.random() * COLUNAS),
      y: Math.floor(Math.random() * LINHAS)
      // O "===" (três iguais) serve para COMPARAR de forma idêntica (valor e tipo).
    // O ".some" varre a cobra testando se a posição da maçã é igual à posição de algum bloco do corpo.
    // O "!" no início inverte o resultado: se NÃO bater em ninguém, a posição se torna VÁLIDA (true) e o loop fecha.
 };
    posicaoValida = !cobra.some(s => s.x === maca.x && s.y === maca.y);
  }
}

function loop() {
  mover();
  if (!rodando) return;
  desenhar();
}

function mover() {
  direcao = proximaDirecao;

  const cabeca = {
    x: cobra[0].x + direcao.x,
    y: cobra[0].y + direcao.y
  };

  if (cabeca.x < 0 || cabeca.x >= COLUNAS || cabeca.y < 0 || cabeca.y >= LINHAS) {
    gameOver();
    return;
  }

  if (cobra.some(s => s.x === cabeca.x && s.y === cabeca.y)) {
    gameOver();
    return;
  }

  cobra.unshift(cabeca);// ADICIONA NOVA CABEÇA NA FRENTE

  if (cabeca.x === maca.x && cabeca.y === maca.y) {
    pontos += 5;
    document.getElementById('pontuacao').textContent = pontos;
    gerarMaca();
  } else {
    cobra.pop(); // REMOVE O RABO
  }
}

function desenhar() {
      // Limpa todo o Canvas apagando o desenho do frame anterior. 
  ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- DESENHO DA GRADE DE FUNDO ---
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 0.5;
    // O "for" cria um loop. Este primeiro passa de coluna em coluna (da esquerda para a direita)
  for (let c = 0; c < COLUNAS; c++) {
    for (let l = 0; l < LINHAS; l++) {
      ctx.strokeRect(c * TAMANHO_CELULA, l * TAMANHO_CELULA, TAMANHO_CELULA, TAMANHO_CELULA);
    }
  }
// --- DESENHO DA MAÇÃ ---
  ctx.fillStyle = '#e53935';
  ctx.fillRect(maca.x * TAMANHO_CELULA + 1, maca.y * TAMANHO_CELULA + 1, TAMANHO_CELULA - 2, TAMANHO_CELULA - 2);

   // --- DESENHO DA COBRA ---
  cobra.forEach((segmento, index) => {
    ctx.fillStyle = index === 0 ? '#81c784' : '#4caf50';
    ctx.fillRect(segmento.x * TAMANHO_CELULA + 1, segmento.y * TAMANHO_CELULA + 1, TAMANHO_CELULA - 2, TAMANHO_CELULA - 2);
  });
}

function gameOver() {
      // Define a variável "rodando" como FALSE para o jogo saber que parou
  rodando = false;
    // Interrompe o cronômetro do jogo (para a cobra parar de andar na tela)

  clearInterval(intervalo);

  const melhor = localStorage.getItem('snakeBest') || 0;
    // O ">" compara se a pontuação atual do jogador é MAIOR que a melhor pontuação já registrada
  if (pontos > melhor) {

     // O "localStorage.setItem" grava permanentemente o novo recorde no navegador,
    // garantindo que o recorde continue lá mesmo se a página for fechada ou atualizada.
    localStorage.setItem('snakeBest', pontos);
  }
  // O "=" envia a pontuação atual do jogador para o texto do HTML correspondente à pontuação final

  document.getElementById('pontuacao-final').textContent = pontos;
    // Altera o estilo do elemento HTML para 'block' (bloco), fazendo a tela de Game Over reaparecer
  document.getElementById('tela-gameover').style.display = 'block';
}

function reiniciarJogo() {
  iniciarJogo();
}

document.addEventListener('keydown', function(e) {
      // O "switch" analisa o valor de "e.key" (o nome da tecla) e escolhe o caminho certo baseado nos "cases".
  switch (e.key) {
        // CASO a tecla apertada seja a Seta para Cima ('ArrowUp'):
    case 'ArrowUp': // CONTROLE DE DIREÇÃO

          // Isso impede que a cobra morda o próprio pescoço ao tentar voltar diretamente para trás.
      if (direcao.y !== 1) proximaDirecao = { x: 0, y: -1 };
      break;

          // CASO a tecla apertada seja a Seta para Baixo ('ArrowDown'):
    case 'ArrowDown':
      if (direcao.y !== -1) proximaDirecao = { x: 0, y: 1 };
      break;
    case 'ArrowLeft':
            // CASO a tecla apertada seja a Seta para a Esquerda ('ArrowLeft'):

      if (direcao.x !== 1) proximaDirecao = { x: -1, y: 0 };
      break;
    case 'ArrowRight':
            // CASO a tecla apertada seja a Seta para a Direita ('ArrowRight'):
      if (direcao.x !== -1) proximaDirecao = { x: 1, y: 0 };
      break;
  }
});

iniciarJogo();