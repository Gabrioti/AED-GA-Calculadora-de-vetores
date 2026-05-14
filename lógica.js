// ==========================================
// 1. FUNÇÕES MATEMÁTICAS (Sua Lógica Original, intacta)
// ==========================================

function somarVetores(vetorA, vetorB) {
    if (vetorA.length !== vetorB.length) throw new Error("Os vetores devem ter o mesmo tamanho.");
    const resultado = [];
    for (let i = 0; i < vetorA.length; i++) resultado.push(vetorA[i] + vetorB[i]);
    return resultado;
}

function multiplicarEscalar(vetorA, escalar) {
    const resultado = [];
    for (let i = 0; i < vetorA.length; i++) resultado.push(vetorA[i] * escalar);
    return resultado;
}

function produtoEscalar(vetorA, vetorB) {
    let resultado = 0;
    for (let i = 0; i < vetorA.length; i++) resultado += vetorA[i] * vetorB[i];
    return resultado;
}

function produtoVetorial(vetorA, vetorB) {
    return [
        vetorA[1] * vetorB[2] - vetorA[2] * vetorB[1],
        vetorA[2] * vetorB[0] - vetorA[0] * vetorB[2],
        vetorA[0] * vetorB[1] - vetorA[1] * vetorB[0]
    ];
}

function produtoMisto(vetorA, vetorB, vetorC) {
    const pVetorial = produtoVetorial(vetorA, vetorB);
    return produtoEscalar(pVetorial, vetorC);
}


// ==========================================
// 2. INTERAÇÃO COM A INTERFACE E GRÁFICO (DOM + Plotly)
// ==========================================

// Captura os elementos principais da tela
const selectOperacao = document.getElementById('operacao');
const blocoVetorB = document.getElementById('blocoVetorB');
const blocoVetorC = document.getElementById('blocoVetorC');
const blocoEscalar = document.getElementById('blocoEscalar');
const btnCalcular = document.getElementById('btnCalcular');
const textoResultado = document.getElementById('resultado');
const containerGrafico = document.getElementById('grafico');

// Função para mostrar ou esconder blocos dependendo do menu
selectOperacao.addEventListener('change', function() {
    const operacao = selectOperacao.value;
    
    // Esconde tudo que é opcional primeiro
    blocoVetorB.style.display = 'none';
    blocoVetorC.style.display = 'none';
    blocoEscalar.style.display = 'none';

    // Mostra apenas o que a operação precisa
    if (operacao === 'multiplicarEscalar') {
        blocoEscalar.style.display = 'block';
    } else if (operacao === 'produtoMisto') {
        blocoVetorB.style.display = 'block';
        blocoVetorC.style.display = 'block';
    } else {
        // Para Adição, Produto Escalar e Vetorial
        blocoVetorB.style.display = 'block';
    }
});

// Função auxiliar para pegar os valores de um vetor digitado na tela
function lerVetor(nome) {
    const x = parseFloat(document.getElementById(`Vetor${nome}_x`).value) || 0;
    const y = parseFloat(document.getElementById(`Vetor${nome}_y`).value) || 0;
    const z = parseFloat(document.getElementById(`Vetor${nome}_z`).value) || 0;
    return [x, y, z];
}

// === NOVO ===
// Função para desenhar o gráfico cartesiano 3D com os vetores
function atualizarVisualizacao(traces = []) {
    // Configurações do layout do gráfico
    const layout = {
        title: {
            text: 'Visualização Gráfica 3D',
            font: { size: 20 }
        },
        scene: {
            // Adicionamos o "range: [-10, 10]" para travar a escala inicial
            xaxis: { title: 'Eixo X', range: [-10, 10], nticks: 5, color: "#2c3e50" },
            yaxis: { title: 'Eixo Y', range: [-10, 10], nticks: 5, color: "#2c3e50" },
            zaxis: { title: 'Eixo Z', range: [-10, 10], nticks: 5, color: "#2c3e50" },
            aspectmode: 'cube' // Mantém o formato de cubo perfeito
        },
        margin: { l: 0, r: 0, b: 0, t: 30 }
    };

    // Cria o gráfico no container HTML
    Plotly.newPlot(containerGrafico, traces, layout);
}

// === NOVO ===
// Função auxiliar para criar a "trace" (dados de uma linha/vetor) do Plotly
function criarTraceVetor(x2, y2, z2, nome, cor, x1 = 0, y1 = 0, z1 = 0) {
    return {
        type: 'scatter3d',
        mode: 'lines+markers',
        // Define o início e fim da linha
        x: [x1, x2],
        y: [y1, y2],
        z: [z1, z2],
        name: nome,
        line: { color: cor, width: 6 },
        marker: { size: 5, color: cor },
        hoverinfo: 'name+x+y+z'
    };
}

// Função para desenhar o paralelepípedo do Produto Misto
function criarTraceParalelepipedo(vA, vB, vC) {
    // Calculando os vértices restantes através da soma de vetores
    const vAB = somarVetores(vA, vB);
    const vAC = somarVetores(vA, vC);
    const vBC = somarVetores(vB, vC);
    const vABC = somarVetores(vAB, vC); // Soma de A + B + C

    // Definindo as linhas. Usamos null para "quebrar" a linha e não cruzar a figura.
    const x = [
        // Base e contorno
        vA[0], vAB[0], vB[0], null,
        // Teto e contorno
        vC[0], vAC[0], vABC[0], vBC[0], vC[0], null,
        // Pilares verticais (ligando a base ao teto)
        vA[0], vAC[0], null,
        vB[0], vBC[0], null,
        vAB[0], vABC[0]
    ];
    
    const y = [
        vA[1], vAB[1], vB[1], null,
        vC[1], vAC[1], vABC[1], vBC[1], vC[1], null,
        vA[1], vAC[1], null,
        vB[1], vBC[1], null,
        vAB[1], vABC[1]
    ];
    
    const z = [
        vA[2], vAB[2], vB[2], null,
        vC[2], vAC[2], vABC[2], vBC[2], vC[2], null,
        vA[2], vAC[2], null,
        vB[2], vBC[2], null,
        vAB[2], vABC[2]
    ];

    return {
        type: 'scatter3d',
        mode: 'lines',
        x: x,
        y: y,
        z: z,
        name: 'Paralelepípedo',
        // Linha tracejada e mais fina para não ofuscar os vetores principais
        line: { color: '#95a5a6', width: 3, dash: 'dash' },
        hoverinfo: 'none'
    };
}


// Quando o botão calcular for clicado
btnCalcular.addEventListener('click', function() {
    // Reseta a cor do resultado (pode estar vermelha de um erro anterior)
    textoResultado.style.color = "#16a085";

    try {
        const operacao = selectOperacao.value;
        const vA = lerVetor('A');
        const vB = lerVetor('B');
        const vC = lerVetor('C');
        const escalar = parseFloat(document.getElementById('valor_escalar').value) || 0;

        let resultadoCalculo;
        let vR = []; // Vetor Resultante (para o gráfico)
        
        // Dados para o gráfico (uma lista de vetores a desenhar)
        const tracesParaPlotar = [];

        // Adiciona sempre o Vetor A (em azul) e os eixos
        tracesParaPlotar.push(criarTraceVetor(vA[0], vA[1], vA[2], 'Vetor A', '#3498db'));

        // Direciona para a função correta
        if (operacao === 'somarVetores') {
            vR = somarVetores(vA, vB);
            resultadoCalculo = `Vetor Resultante: [${vR.join(', ')}]`;
            
            // Gráfico específico: A + B = R
            tracesParaPlotar.push(criarTraceVetor(vB[0], vB[1], vB[2], 'Vetor B', '#e67e22'));
            tracesParaPlotar.push(criarTraceVetor(vR[0], vR[1], vR[2], 'A + B (R)', '#16a085'));
            // Adiciona a linha fantasma (regra do paralelogramo) em cinza, do fim de A ao fim de R
            tracesParaPlotar.push({
                type: 'scatter3d', mode: 'lines',
                x: [vA[0], vR[0]], y: [vA[1], vR[1]], z: [vA[2], vR[2]],
                name: 'Projeção (B)',
                line: { color: '#ccc', width: 3, dash: 'dash' }
            });
        } 
        else if (operacao === 'multiplicarEscalar') {
            vR = multiplicarEscalar(vA, escalar);
            resultadoCalculo = `Vetor Resultante: [${vR.join(', ')}]`;

            // Gráfico específico: A * s = R
            tracesParaPlotar.push(criarTraceVetor(vR[0], vR[1], vR[2], `A * ${escalar} (R)`, '#16a085'));
        } 
        else if (operacao === 'produtoEscalar') {
            resultadoCalculo = `Valor Numérico: ${produtoEscalar(vA, vB)}`;

            // Gráfico específico: Só mostra A e B, pois o resultado é um número
            tracesParaPlotar.push(criarTraceVetor(vB[0], vB[1], vB[2], 'Vetor B', '#e67e22'));
        } 
        else if (operacao === 'produtoVetorial') {
            vR = produtoVetorial(vA, vB);
            resultadoCalculo = `Vetor Resultante: [${vR.join(', ')}]`;

            // Gráfico específico: AxB = R (ortogonal a ambos)
            tracesParaPlotar.push(criarTraceVetor(vB[0], vB[1], vB[2], 'Vetor B', '#e67e22'));
            tracesParaPlotar.push(criarTraceVetor(vR[0], vR[1], vR[2], 'A x B (R)', '#16a085'));
        } 
        else if (operacao === 'produtoMisto') {
            // Volume / Número
            resultadoCalculo = `Volume / Valor Numérico: ${produtoMisto(vA, vB, vC)}`;

            // Gráfico: Mostra os 3 vetores principais
            tracesParaPlotar.push(criarTraceVetor(vB[0], vB[1], vB[2], 'Vetor B', '#e67e22'));
            tracesParaPlotar.push(criarTraceVetor(vC[0], vC[1], vC[2], 'Vetor C', '#9b59b6'));
            
            // Adiciona a "gaiola" do paralelepípedo gerada pela nova função
            tracesParaPlotar.push(criarTraceParalelepipedo(vA, vB, vC));
        }

        // Mostra o resultado numérico na tela
        textoResultado.innerText = resultadoCalculo;

        // === CHAMA A ATUALIZAÇÃO GRÁFICA ===
        atualizarVisualizacao(tracesParaPlotar);

    } catch (erro) {
        // Se alguma das travas de segurança falhar, mostra o erro
        textoResultado.innerText = "Erro: " + erro.message;
        textoResultado.style.color = "red";
    }
});

// === CHAMA O GRÁFICO INICIAL AO CARREGAR A PÁGINA ===
// Desenha o gráfico padrão (com os valores pré-definidos no HTML) logo que a página abre.
btnCalcular.click();

