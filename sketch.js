// --- VARIÁVEIS GLOBAIS DO SISTEMA ---
let particulas = [];
let p5MascoteCoquito;

// Variáveis do Jogo de Encontrar o Coco
let listaCocosTela = [];
let quantidadeCocosFalsos = 12; 
let cocoCertoObj = null;
let visualizacaoAtiva = 'inicial'; // 'inicial', 'sombria', 'pacman', 'gameover'

// Variáveis do Pac-Man do Coquito
let pacFaseAtual = 1;
let pacMetaFase = 5;
let pacCoquitoPos;
let pacCoquitoVel = 6; // AUMENTADO: Velocidade base inicial subiu de 3 para 6
let pacCocosFugitivos = [];
let pacCocosComidos = 0;
let pacCocosNecessarios = 7; 
let pacMensagemFase = "";
let pacTimerMensagem = 0;

// Variáveis de Tempo por Fase
let pacTempoRestante = 0; 
let pacFramesContador = 0;

// --- VARIÁVEIS PARA OS ALIMENTOS ESPECIAIS ---
let pacItensEspeciais = [];
let pacEfeitoVelocidadeTimer = 0;  // Frames restantes de super velocidade
let pacEfeitoCongelarTimer = 0;    // Frames restantes de congelamento (tempo/fugitivos)
let pacEfeitoPresaTimer = 0;       // Frames restantes onde os fugitivos perseguem o Coquito
let pacEfeitoLentidaoTimer = 0;    // Frames restantes de lentidão
let pacEfeitoImobilizadoTimer = 0; // Frames restantes sem conseguir se mover

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');
    p5MascoteCoquito = new p5(sketchMascote);
    inicializarPosicoesCocos();
}

function draw() {
    clear(); 
    
    if (visualizacaoAtiva === 'inicial') {
        // Desenha os cocos escondidos apenas nos cantos/laterais
        for (let c of listaCocosTela) {
            desenharMiniCocoInterativo(c.x, c.y, c.isCerto);
        }
        
        // Partículas de clique da tela principal
        for (let i = particulas.length - 1; i >= 0; i--) {
            particulas[i].update();
            particulas[i].display();
            if (particulas[i].isDead()) {
                particulas.splice(i, 1);
            }
        }
    } 
    else if (visualizacaoAtiva === 'pacman') {
        executarLogicaPacman();
    }
    else if (visualizacaoAtiva === 'gameover') {
        desenharTelaGameOverSombria();
    }
}

function windowResized() { resizeCanvas(windowWidth, windowHeight); }

function mousePressed() {
    if (visualizacaoAtiva === 'inicial' && mouseY < windowHeight) {
        // Lógica de clique nos cocos da tela inicial
        for (let c of listaCocosTela) {
            let d = dist(mouseX, mouseY, c.x, c.y);
            if (d < 18) { 
                if (c.isCerto) {
                    abrirPaginaSombriaCoquito();
                } else {
                    for (let i = 0; i < 3; i++) {
                        particulas.push(new SparkleParticula(mouseX, mouseY));
                    }
                }
                return;
            }
        }
        
        // Solta estrelas normais ao clicar no cenário
        for (let i = 0; i < 6; i++) {
            particulas.push(new SparkleParticula(mouseX, mouseY));
        }
    }
}

// --- FUNÇÃO AUXILIAR PARA CONTROLAR OS TRÊS ÍCONES ---
function alternarVisibilidadeIcones(esconder) {
    const icones = document.querySelectorAll('.float-btn');
    icones.forEach(elemento => {
        if (elemento) {
            if (esconder) {
                elemento.classList.add('hidden');
            } else {
                elemento.classList.remove('hidden');
            }
        }
    });
}

// --- GERENCIADOR DE POSIÇÃO DOS COCOS NOS CANTOS ---
function inicializarPosicoesCocos() {
    listaCocosTela = [];
    
    function gerarCoordenadaCanto() {
        let naEsquerda = random() < 0.5;
        let rx;
        if (naEsquerda) {
            rx = random(40, 160); 
        } else {
            rx = random(windowWidth - 160, windowWidth - 40); 
        }
        let ry = random(100, windowHeight - 100);
        return { x: rx, y: ry };
    }

    let posCerta = gerarCoordenadaCanto();
    cocoCertoObj = { x: posCerta.x, y: posCerta.y, isCerto: true };
    listaCocosTela.push(cocoCertoObj);
    
    for (let i = 0; i < quantidadeCocosFalsos; i++) {
        let posFalsa = gerarCoordenadaCanto();
        listaCocosTela.push({
            x: posFalsa.x,
            y: posFalsa.y,
            isCerto: false
        });
    }
}

function desenharMiniCocoInterativo(cx, cy, ehCerto) {
    push();
    translate(cx, cy);
    noStroke();
    fill(101, 67, 33);
    ellipse(0, 0, 24, 26);
    fill(248, 249, 250);
    ellipse(0, -2, 18, 18);
    fill(44, 62, 80);
    ellipse(-3, -2, 3, 3);
    ellipse(3, -2, 3, 3);
    pop();
}

// --- PARTÍCULAS ORIGINAIS ---
class SparkleParticula {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.vx = random(-2.5, 2.5); this.vy = random(-4.5, -1);
        this.alpha = 255;
        this.emoji = random(['✨', '⭐', '🌟']);
        this.size = random(20, 32);
    }
    update() { this.x += this.vx; this.y += this.vy; this.alpha -= 5; }
    display() {
        push(); textSize(this.size);
        if(this.alpha > 0) text(this.emoji, this.x, this.y);
        pop();
    }
    isDead() { return this.alpha <= 0; }
}

// --- INTERFACE E CONTEÚDO ---
function abrirPaginaSombriaCoquito() {
    visualizacaoAtiva = 'sombria';
    pacCocosFugitivos = []; 
    fecharTodasAbas();
    
    let htmlSombrio = `
        <div class="sombrio-container" style="background: #111; color: #e74c3c; padding: 25px; border-radius: 8px; border: 2px solid #ff3333; font-family: monospace;">
            <h2 style="color: #ff3333; text-shadow: 0 0 8px #ff0000; text-align: center;">🩸 A VERDADEIRA ORIGEM DE EL COQUITO🩸</h2>
            <p style="color: #ccc; font-size: 1.1em; line-height: 1.6;">Diferente do mascote amigável que responde perguntas turísticas, os relatos sussurrados nas madrugadas rurais de Palmeira revelam uma entidade ancestral do Capão do Manhoso. Dizem que Coquito não nasceu de um coqueiro comum, mas brotou alimentado pelas lágrimas das almas perdidas nas matas divisórias.</p>
            
            <h3 style="color: #ff5555; margin-top: 20px;">📜 Lendas Macabras Registradas:</h3>
            <ul style="color: #bbb; line-height: 1.5; padding-left: 20px;">
                <li><strong>O Coletor de Polpa:</strong> Durante as névoas densas no Recanto dos Papagaios, viajantes relatam ver uma silhueta esférica quicando sem ruído. Ele caça pequenos cocos silvestres e frutas de forma obsessiva, drenando-os completamente.</li>
                <li><strong>A Maldição da Flor de Sangue:</strong> A simpática flor em sua cabeça, segundo anciãos de Vieiras, muda para uma coloração negra como carvão quando Coquito entra em seu frenesi de perseguição insaciável.</li>
            </ul>
            
            <div style="text-align: center; margin-top: 30px; background: #222; padding: 15px; border: 1px dashed #ff3333;">
                <h3 style="color: #fff; margin-bottom: 10px;">🎮 DESAFIO DA NOITE: PAC-MAN DO COQUITO ASSASSINO</h3>
                <p style="color: #aaa; margin-bottom: 15px;">Assuma o controle da entidade. Persiga e devore os cocos fugitivos desesperados. Alcance a meta de todas as 5 fases antes que o tempo expire para sobrenviver.</p>
                <button onclick="iniciarJogoPacman()" style="background: #ff3333; color: #fff; border: none; padding: 10px 20px; font-weight: bold; cursor: pointer; border-radius: 4px; box-shadow: 0 0 10px #ff3333;">INICIAR PERSEGUIÇÃO</button>
            </div>
            
            <div style="margin-top: 25px; text-align: center;">
                <button onclick="voltarInicioMudarPosicao()" style="background: #444; color: #fff; border: none; padding: 8px 16px; cursor: pointer; border-radius: 4px;">Voltar ao Início (Mudar Posição do Coco)</button>
            </div>
        </div>
    `;
    
    document.getElementById('interna-titulo').innerText = 'Arquivo Oculto';
    document.getElementById('interna-conteudo').innerHTML = htmlSombrio;
    document.getElementById('pagina-interna').classList.remove('hidden');
    window.scrollTo(0, 0); 
}

function voltarInicioMudarPosicao() {
    visualizacaoAtiva = 'inicial';
    pacCocosFugitivos = [];
    alternarVisibilidadeIcones(false); 
    inicializarPosicoesCocos(); 
    voltarParaInicio();
}

// ---  JOGO PAC-MAN SOMBRIO ---
function iniciarJogoPacman() {
    document.getElementById('pagina-interna').classList.add('hidden');
    visualizacaoAtiva = 'pacman';
    alternarVisibilidadeIcones(true); 
    pacFaseAtual = 1;
    pacCocosComidos = 0;
    pacCocosNecessarios = 7;
    pacCoquitoPos = createVector(width / 2, height / 2);
    
    // Reset dos Timers de Efeitos
    pacEfeitoVelocidadeTimer = 0;
    pacEfeitoCongelarTimer = 0;
    pacEfeitoPresaTimer = 0;
    pacEfeitoLentidaoTimer = 0;
    pacEfeitoImobilizadoTimer = 0;

    configurarTempoFase();
    gerarCocosFugitivos(8);
    gerarNovosItensEspeciais();
    exibirMensagemFase("FASE 1 - A CAÇADA COMEÇOU");
}

function configurarTempoFase() {
    pacTempoRestante = 28 - (pacFaseAtual * 3); 
    pacFramesContador = 0;
}

function gerarCocosFugitivos(qtd) {
    pacCocosFugitivos = [];
    for (let i = 0; i < qtd; i++) {
        pacCocosFugitivos.push({
            pos: createVector(random(50, width - 50), random(50, height - 50)),
            vel: createVector(random(-2, 2), random(-2, 2)),
            tamanho: random(12, 16),
            desespero: random(0.02, 0.08)
        });
    }
}

function gerarNovosItensEspeciais() {
    pacItensEspeciais = [];
    
    // 1. Coconut (Épico)
    if (random() < 0.005) { 
        pacItensEspeciais.push({ tipo: 'coconut', nome: 'Coconut Dourado', pos: createVector(random(100, width-100), random(100, height-100)), ruim: false });
    }
    // 2. Energético de coconut (Normal)
    if (random() < 0.5) {
        pacItensEspeciais.push({ tipo: 'energetico', nome: 'Energético Coconut', pos: createVector(random(100, width-100), random(100, height-100)), ruim: false });
    }
    // 3. Picolé de coconut (Lendário)
    if (random() < 0.2) {
        pacItensEspeciais.push({ tipo: 'picole_bom', nome: 'Picolé de Coconut', pos: createVector(random(100, width-100), random(100, height-100)), ruim: false });
    }
    // 4. Torta de coconut (Normal)
    if (random() < 0.5) {
        pacItensEspeciais.push({ tipo: 'torta', nome: 'Torta de Coconut', pos: createVector(random(100, width-100), random(100, height-100)), ruim: false });
    }
    
    // --- ITENS RUINS ---
    // 5. Flor do Coquito (Épico)
    if (random() < 0.1) {
        pacItensEspeciais.push({ tipo: 'flor_ruim', nome: 'Flor do Coquito', pos: createVector(random(100, width-100), random(100, height-100)), ruim: true });
    }
    // 6. Maçã (Normal)
    if (random() < 0.6) {
        pacItensEspeciais.push({ tipo: 'maca', nome: 'Maçã Enganadora', pos: createVector(random(100, width-100), random(100, height-100)), ruim: true });
    }
    // 7. Picolé de Butiá (Meio Raro)
    if (random() < 0.35) {
        pacItensEspeciais.push({ tipo: 'butia', nome: 'Picolé de Butiá', pos: createVector(random(100, width-100), random(100, height-100)), ruim: true });
    }
    // 8. Morango (Apenas fases 2, 3, 4 e 5)
    if (pacFaseAtual >= 2 && random() < 0.5) {
        pacItensEspeciais.push({ tipo: 'morango', nome: 'Morango Regressivo', pos: createVector(random(100, width-100), random(100, height-100)), ruim: true });
    }
    // 9. Pizza (Normal)
    if (random() < 0.5) {
        pacItensEspeciais.push({ tipo: 'pizza', nome: 'Pizza de Lentidão', pos: createVector(random(100, width-100), random(100, height-100)), ruim: true });
    }
}

function exibirMensagemFase(txt) {
    pacMensagemFase = txt;
    pacTimerMensagem = 120; 
}

function executarLogicaPacman() {
    background(15, 10, 10); 
    
    if (pacEfeitoVelocidadeTimer > 0) pacEfeitoVelocidadeTimer--;
    if (pacEfeitoCongelarTimer > 0) pacEfeitoCongelarTimer--;
    if (pacEfeitoPresaTimer > 0) pacEfeitoPresaTimer--;
    if (pacEfeitoLentidaoTimer > 0) pacEfeitoLentidaoTimer--;
    if (pacEfeitoImobilizadoTimer > 0) pacEfeitoImobilizadoTimer--;

    pacFramesContador++;
    if (pacFramesContador >= 60) {
        if (pacTempoRestante > 0 && pacEfeitoCongelarTimer <= 0) {
            pacTempoRestante--;
        }
        pacFramesContador = 0;
    }

    if (pacTempoRestante <= 0) {
        visualizacaoAtiva = 'gameover';
        return;
    }
    
    noFill();
    stroke(150, 0, 0, 100);
    strokeWeight(4);
    rect(10, 10, width - 20, height - 20);
    
    noStroke();
    fill(200, 50, 50);
    textSize(20);
    textFont('monospace');
    text(`FASE: ${pacFaseAtual} / ${pacMetaFase}`, 30, 40);
    text(`COCOS DEVORADOS: ${pacCocosComidos} / ${pacCocosNecessarios}`, 30, 65);
    
    if (pacTempoRestante <= 5 && second() % 2 === 0) {
        fill(255, 0, 0);
    } else {
        fill(255, 200, 0);
    }
    textSize(22);
    text(`⏱️ TEMPO RESTANTE: ${pacTempoRestante}s`, 30, 95);
    
    textSize(14);
    fill(0, 255, 0);
    if (pacEfeitoVelocidadeTimer > 0) text(`⚡ SUPER VELOCIDADE: ${ceil(pacEfeitoVelocidadeTimer/60)}s`, 30, 125);
    if (pacEfeitoCongelarTimer > 0) text(`❄️ TEMPO CONGELADO: ${ceil(pacEfeitoCongelarTimer/60)}s`, 30, 145);
    fill(255, 0, 0);
    if (pacEfeitoPresaTimer > 0) text(`🚨 COCOS REVOLTADOS CAÇANDO: ${ceil(pacEfeitoPresaTimer/60)}s`, 30, 165);
    if (pacEfeitoLentidaoTimer > 0) text(`🐢 LENTIDÃO EXTREMA: ${ceil(pacEfeitoLentidaoTimer/60)}s`, 30, 185);
    if (pacEfeitoImobilizadoTimer > 0) text(`🥶 COQUITO PARALISADO: ${ceil(pacEfeitoImobilizadoTimer/60)}s`, 30, 205);

    let velCalculada = pacCoquitoVel + (pacFaseAtual * 0.8);
    if (pacEfeitoVelocidadeTimer > 0) velCalculada += 4; 
    if (pacEfeitoLentidaoTimer > 0) velCalculada *= 0.4;  
    if (pacEfeitoImobilizadoTimer > 0) velCalculada = 0;  

    let alvoDir = createVector(mouseX, mouseY);
    let dir = p5.Vector.sub(alvoDir, pacCoquitoPos);
    if (dir.mag() > 5 && velCalculada > 0) {
        dir.setMag(velCalculada); 
        pacCoquitoPos.add(dir);
    }
    
    pacCoquitoPos.x = constrain(pacCoquitoPos.x, 25, width - 25);
    pacCoquitoPos.y = constrain(pacCoquitoPos.y, 25, height - 25);
    
    // --- DESENHAR ITENS ESPECIAIS NA TELA ---
    for (let it of pacItensEspeciais) {
        push();
        translate(it.pos.x, it.pos.y);
        if (it.ruim) {
            push();
            translate(0, -14); 
            fill(255, 105, 180); 
            noStroke();
            triangle(0, 0, -8, -5, -6, 4); // Asa esquerda
            triangle(0, 0, 8, -5, 6, 4);   // Asa direita
            fill(255, 182, 193);
            ellipse(0, 0, 4, 4);           // Nó do laço
            pop();
        }

        if (it.tipo === 'coconut') {
            fill(218, 165, 32); ellipse(0, 0, 24, 24);
            fill(255, 223, 0); ellipse(0, -2, 16, 16);
        } else if (it.tipo === 'energetico') {
            fill(0, 150, 255); rect(-8, -12, 16, 24, 4);
            fill(255, 255, 0); triangle(-3, 2, 4, -4, -1, -2); triangle(3, -2, -4, 4, 1, 2);
        } else if (it.tipo === 'picole_bom') {
            fill(0, 220, 255); rect(-8, -14, 16, 22, 5);
            fill(222); rect(-2, 8, 4, 8);
        } else if (it.tipo === 'torta') {
            fill(244, 164, 96); triangle(-12, 10, 12, 10, 0, -12);
            fill(255, 240, 245); ellipse(0, 2, 12, 6);
        } else if (it.tipo === 'flor_ruim') {
            fill(255, 182, 193);
            for(let a=0; a<TWO_PI; a+=PI/3) {
                ellipse(cos(a)*10, sin(a)*10, 8, 8);
            }
            fill(255, 255, 0); ellipse(0, 0, 8, 8);
        } else if (it.tipo === 'maca') {
            fill(220, 20, 60); ellipse(0, 0, 22, 22);
            fill(34, 139, 34); rect(-1, -13, 2, 4);
        } else if (it.tipo === 'butia') {
            fill(255, 215, 0); rect(-8, -14, 16, 22, 3);
            fill(200, 150, 10); rect(-2, 8, 4, 7);
        } else if (it.tipo === 'morango') {
            fill(255, 0, 50); triangle(-10, -5, 10, -5, 0, 14);
            fill(50, 205, 50); ellipse(0, -6, 12, 4);
        } else if (it.tipo === 'pizza') {
            fill(255, 215, 0); triangle(-12, -10, 12, -10, 0, 14);
            fill(200, 0, 0); ellipse(-3, -3, 4, 4); ellipse(2, 2, 3, 3);
        }
        pop();
    }

    // --- LOGICA DE COLISÃO COM OS ITENS ESPECIAIS ---
    for (let i = pacItensEspeciais.length - 1; i >= 0; i--) {
        let it = pacItensEspeciais[i];
        let dItem = dist(pacCoquitoPos.x, pacCoquitoPos.y, it.pos.x, it.pos.y);
        
        if (dItem < 26) {
            let tipoColetado = it.tipo;
            pacItensEspeciais.splice(i, 1); 
            
            if (tipoColetado === 'coconut') {
                if (pacFaseAtual < pacMetaFase) {
                    pacFaseAtual++;
                    pacCocosComidos = 0;
                    configurarTempoFase();
                    gerarCocosFugitivos(8 + pacFaseAtual);
                    exibirMensagemFase(`ÉPICO! AVANÇOU PARA A FASE ${pacFaseAtual}`);
                }
            } 
            else if (tipoColetado === 'energetico') {
                pacEfeitoVelocidadeTimer = 300; 
                exibirMensagemFase("VELOCIDADE COCONUT COLETADA!");
            } 
            else if (tipoColetado === 'picole_bom') {
                pacEfeitoCongelarTimer = 300; 
                exibirMensagemFase("TEMPO E FUGITIVOS CONGELADOS!");
            } 
            else if (tipoColetado === 'torta') {
                pacCocosComidos += 5;
                pacEfeitoVelocidadeTimer = 300;
                exibirMensagemFase("+5 COCOS & SUPER VELOCIDADE!");
            } 
            else if (tipoColetado === 'flor_ruim') {
                visualizacaoAtiva = 'inicial';
                pacCocosFugitivos = [];
                alternarVisibilidadeIcones(false); 
                inicializarPosicoesCocos();
                alert("A Flor do Coquito te traiu! Você perdeu e voltou ao início.");
                voltarParaInicio();
                return;
            } 
            else if (tipoColetado === 'maca') {
                pacEfeitoPresaTimer = 300; 
                exibirMensagemFase("CUIDADO! OS COQUITOS SE REVOLTARAM!");
            } 
            else if (tipoColetado === 'butia') {
                pacEfeitoImobilizadoTimer = 300; 
                exibirMensagemFase("Picolé de Butiá te congelou!");
            } 
            else if (tipoColetado === 'morango') {
                if (pacFaseAtual > 1) {
                    pacFaseAtual--;
                    pacCocosComidos = 0;
                    configurarTempoFase();
                    gerarCocosFugitivos(8 + pacFaseAtual);
                    exibirMensagemFase(`MALEFÍCIO! Regrediu para a Fase ${pacFaseAtual}`);
                }
            } 
            else if (tipoColetado === 'pizza') {
                pacEfeitoLentidaoTimer = 300;
                pacCocosComidos = 0; 
                exibirMensagemFase("Lentidão Extrema e Perda de Polpa!");
            }
        }
    }
    
    push();
    translate(pacCoquitoPos.x, pacCoquitoPos.y);
    noStroke();
    fill(80, 50, 25); 
    ellipse(0, 0, 36, 38);
    fill(240);
    ellipse(0, -2, 28, 28);
    
    if (pacEfeitoPresaTimer > 0 || pacEfeitoLentidaoTimer > 0) {
        fill(150, 0, 150); 
    } else {
        fill(200, 0, 0); 
    }
    ellipse(-5, -2, 5, 5);
    ellipse(5, -2, 5, 5);
    fill(20);
    arc(0, 5, 12, 10, 0, PI);
    pop();
    
    // --- MOVIMENTAÇÃO DOS COCOS FUGITIVOS ---
    for (let i = pacCocosFugitivos.length - 1; i >= 0; i--) {
        let f = pacCocosFugitivos[i];
        
        if (pacEfeitoCongelarTimer <= 0) { 
            let desvio = p5.Vector.sub(f.pos, pacCoquitoPos);
            
            if (pacEfeitoPresaTimer > 0) {
                if (desvio.mag() > 5) {
                    desvio.setMag(-(4 + pacFaseAtual)); 
                    f.vel = p5.Vector.lerp(f.vel, desvio, 0.1);
                }
            } else {
                if (desvio.mag() < 180) {
                    desvio.setMag(3 + pacFaseAtual); 
                    f.vel = p5.Vector.lerp(f.vel, desvio, f.desespero);
                }
            }
            
            f.pos.add(f.vel);
        }
        
        if (f.pos.x < 20 || f.pos.x > width - 20) f.vel.x *= -1;
        if (f.pos.y < 20 || f.pos.y > height - 20) f.vel.y *= -1;
        f.pos.x = constrain(f.pos.x, 20, width - 20);
        f.pos.y = constrain(f.pos.y, 20, height - 20);
        
        push();
        translate(f.pos.x, f.pos.y);
        noStroke();
        fill(120, 90, 60);
        ellipse(0, 0, f.tamanho, f.tamanho + 2);
        fill(250);
        ellipse(0, -1, f.tamanho * 0.75, f.tamanho * 0.75);
        
        if (pacEfeitoPresaTimer > 0) fill(255, 0, 0); 
        else fill(0);
        ellipse(-2, -1, 1.5, 1.5);
        ellipse(2, -1, 1.5, 1.5);
        pop();
        
        let distComer = dist(pacCoquitoPos.x, pacCoquitoPos.y, f.pos.x, f.pos.y);
        if (distComer < 22) {
            if (pacEfeitoPresaTimer > 0) {
                visualizacaoAtiva = 'gameover';
                return;
            } else {
                pacCocosFugitivos.splice(i, 1);
                pacCocosComidos++;
                gerarCocosFugitivosReposicao(1);
            }
        }
    }
    
    if (pacCocosComidos >= pacCocosNecessarios) {
        if (pacFaseAtual < pacMetaFase) {
            pacFaseAtual++;
            pacCocosComidos = 0;
            pacCocosNecessarios += 3; 
            configurarTempoFase(); 
            gerarCocosFugitivos(8 + pacFaseAtual);
            gerarNovosItensEspeciais(); 
            exibirMensagemFase(`AVANÇOU PARA A FASE ${pacFaseAtual}`);
        } else {
            visualizacaoAtiva = 'inicial';
            pacCocosFugitivos = [];
            alternarVisibilidadeIcones(false); 
            inicializarPosicoesCocos();
            alert("Você saciou a fome de Coquito por agora... Ele recuou para as sombras.");
            voltarParaInicio();
        }
    }
    
    if (pacTimerMensagem > 0) {
        push();
        textAlign(CENTER, CENTER);
        textSize(26);
        fill(255, 200, 0);
        stroke(0);
        strokeWeight(3);
        text(pacMensagemFase, width / 2, height / 2 - 50);
        pop();
        pacTimerMensagem--;
    }
    
    push();
    fill(50);
    rect(width - 150, 25, 120, 35, 5);
    fill(255);
    textSize(13);
    textAlign(CENTER, CENTER);
    text("Render-se", width - 90, 42);
    pop();
    
    if (mouseIsPressed && mouseX > width - 150 && mouseX < width - 30 && mouseY > 25 && mouseY < 60) {
        visualizacaoAtiva = 'gameover';
    }
}

function gerarCocosFugitivosReposicao(qtd) {
    for (let i = 0; i < qtd; i++) {
        pacCocosFugitivos.push({
            pos: createVector(random(50, width - 50), random(50, height - 50)),
            vel: createVector(random(-2 - pacFaseAtual, 2 + pacFaseAtual), random(-2 - pacFaseAtual, 2 + pacFaseAtual)),
            tamanho: random(12, 16),
            desespero: random(0.05, 0.1)
        });
    }
}

// --- TELA DE DERROTA ---
function desenharTelaGameOverSombria() {
    background(5, 5, 5); 
    let cx = width / 2;
    let cy = height / 2 - 40;
    
    for (let r = 200; r > 0; r -= 20) {
        fill(40, 0, 0, 15);
        noStroke();
        ellipse(cx, cy, r, r);
    }
    
    push();
    translate(cx, cy);
    
    fill(45, 30, 20); 
    ellipse(0, 0, 100, 105);
    fill(35, 35, 35); 
    ellipse(0, -6, 78, 78);
    
    fill(0); 
    ellipse(-18, -10, 20, 20);
    ellipse(18, -10, 20, 20);
    
    fill(180, 10, 10);
    rect(-21, 0, 5, 28, 2);
    rect(15, 0, 5, 28, 2);
    ellipse(-18, 27, 6, 6);
    ellipse(18, 27, 6, 6);
    
    noFill();
    stroke(0);
    strokeWeight(3);
    arc(0, 22, 16, 12, PI, 0);
    
    push();
    let fx = -28; let fy = -38;
    fill(15, 15, 15); 
    ellipse(fx - 5, fy, 12, 12); ellipse(fx + 5, fy, 12, 12);
    ellipse(fx, fy - 5, 12, 12); ellipse(fx, fy + 5, 12, 12);
    fill(70, 0, 0); 
    ellipse(fx, fy, 8, 8);
    pop();
    
    let itemX = 32;
    let itemY = 32;
    fill(75, 50, 30);
    arc(itemX, itemY, 32, 32, 0, PI + QUARTER_PI, CHORD);
    stroke(20);
    strokeWeight(2);
    line(itemX - 8, itemY, itemX + 8, itemY + 6);
    
    noStroke();
    fill(225, 240, 245, 200); 
    ellipse(itemX - 4, itemY + 12, 6, 10);
    fill(135, 200, 230, 150); 
    ellipse(itemX + 2, itemY + 16, 4, 8);
    pop();
    
    textAlign(CENTER, CENTER);
    fill(180, 0, 0);
    textSize(28);
    text("META DAS 5 FASES NÃO ALCANÇADA", width / 2, height / 2 + 120);
    fill(120);
    textSize(15);
    text("O tempo acabou. Coquito consumiu os fugitivos... e sua chance.", width / 2, height / 2 + 150);
    
    let btnX = width / 2 - 110;
    let btnY = height / 2 + 190;
    let btnW = 220;
    let btnH = 40;
    
    fill(30, 30, 30);
    stroke(150, 0, 0);
    strokeWeight(1.5);
    rect(btnX, btnY, btnW, btnH, 6);
    
    noStroke();
    fill(230, 230, 230);
    textSize(14);
    text("Voltar para o Início", width / 2, btnY + 20);
    
    if (mouseIsPressed && mouseX > btnX && mouseX < btnX + btnW && mouseY > btnY && mouseY < btnY + btnH) {
        visualizacaoAtiva = 'inicial';
        pacCocosFugitivos = [];
        alternarVisibilidadeIcones(false); 
        inicializarPosicoesCocos(); 
        voltarParaInicio();
    }
}

// --- DESENHO GRÁFICO E ANIMAÇÃO DO COQUITO ORIGINAL KAWAII ---
const sketchMascote = (p) => {
    p.setup = () => { 
        let canvasMascote = p.createCanvas(70, 70); 
        canvasMascote.parent('avatar-coquito-p5'); 
    };

    p.draw = () => {
        p.clear(); 
        p.push();
        
        let oscilacao = p.sin(p.frameCount * 0.05) * 1.5;
        p.translate(35, 38 + oscilacao); 
        p.noStroke();
        
        p.fill(139, 69, 19); 
        p.rect(-5, 0, 10, 22, 2); 
        
        p.fill(101, 67, 33); 
        p.ellipse(0, 0, 42, 44); 
        
        p.fill(248, 249, 250); 
        p.ellipse(0, -4, 32, 32); 

        p.push();
        let florX = -11; let florY = -15; let tamPetala = 5;
        p.fill(255, 75, 75);
        p.ellipse(florX - 2, florY, tamPetala, tamPetala);
        p.ellipse(florX + 2, florY, tamPetala, tamPetala);
        p.ellipse(florX, florY - 2, tamPetala, tamPetala);
        p.ellipse(florX, florY + 2, tamPetala, tamPetala);
        p.fill(255, 215, 0); p.ellipse(florX, florY, 3, 3);
        p.pop();
        
        let olhoEsqX = -6; let olhoDirX = 6; let olhoY = -4;
        let tamGlobo = 8; let tamPupila = 5.5;
        let limiteMovimento = (tamGlobo / 2) - (tamPupila / 2);
        
        let vEsquerdo = p.createVector(p.mouseX - (35 + olhoEsqX), p.mouseY - (38 + oscilacao + olhoY));
        vEsquerdo.limit(limiteMovimento);
        let vDireito = p.createVector(p.mouseX - (35 + olhoDirX), p.mouseY - (38 + oscilacao + olhoY));
        vDireito.limit(limiteMovimento);
        
        p.fill(255);
        p.ellipse(olhoEsqX, olhoY, tamGlobo, tamGlobo);
        p.ellipse(olhoDirX, olhoY, tamGlobo, tamGlobo);
        
        p.fill(44, 62, 80);
        let posEsqX = olhoEsqX + vEsquerdo.x; let posEsqY = olhoY + vEsquerdo.y;
        let posDirX = olhoDirX + vDireito.x; let posDirY = olhoY + vDireito.y;
        p.ellipse(posEsqX, posEsqY, tamPupila, tamPupila);
        p.ellipse(posDirX, posDirY, tamPupila, tamPupila);
        
        p.fill(255);
        p.ellipse(posEsqX - 1, posEsqY - 1, 2, 2); p.ellipse(posDirX - 1, posDirY - 1, 2, 2);
        p.ellipse(posEsqX + 1, posEsqY + 1, 0.8, 0.8); p.ellipse(posDirX + 1, posDirY + 1, 0.8, 0.8);
        
        p.noFill(); p.stroke(44, 62, 80); p.strokeWeight(2); p.arc(0, 4, 8, 5, 0, p.PI);
        
        p.push();
        let cocoX = 13; let cocoY = 10; let tamCocoM = 14;
        p.stroke(255, 50, 50); p.strokeWeight(1.8); p.line(cocoX, cocoY - 2, 2, 5); 
        p.noStroke(); p.fill(120, 80, 45); p.ellipse(cocoX, cocoY, tamCocoM, tamCocoM);
        p.fill(245, 238, 220); p.ellipse(cocoX, cocoY - (tamCocoM * 0.3), tamCocoM * 0.6, tamCocoM * 0.25);
        p.pop();
        
        p.pop();
    };
};

// --- CONTROLES DE INTERFACE ---
function toggleMenu() { document.getElementById('dropdown-menu').classList.toggle('hidden'); }
function toggleGuiaCoquito() { document.getElementById('lista-guia-coquito').classList.toggle('hidden'); }
function sugerirPergunta(texto) { document.getElementById('input-chat').value = texto; enviarMensagem(); }
function mostrarGuiaTempo(ano, texto) {
    const guia = document.getElementById('guia-tempo');
    document.getElementById('guia-ano-titulo').innerText = `Características de ${ano}`;
    document.getElementById('guia-ano-texto').innerText = texto;
    guia.classList.remove('hidden');
}
function fecharGuiaTempo() { document.getElementById('guia-tempo').classList.add('hidden'); }

function alternarTamanhoFonte() {
    const body = document.body;
    const btn = document.getElementById('btn-fonte');
    if (body.classList.contains('fonte-normal')) {
        body.classList.replace('fonte-normal', 'fonte-grande');
        btn.innerText = "🔍 Reduzir Fonte";
    } else {
        body.classList.replace('fonte-grande', 'fonte-normal');
        btn.innerText = "🔍 Aumentar Fonte";
    }
}

function mudarModo(modo) {
    const body = document.body;
    const estClaro = document.getElementById('estrela-claro');
    const estEscuro = document.getElementById('estrela-escuro');
    if (modo === 'claro') {
        body.classList.remove('escuro-mode');
        estClaro.classList.add('ativa'); estEscuro.classList.remove('ativa');
    } else {
        body.classList.add('escuro-mode');
        estEscuro.classList.add('ativa'); estClaro.classList.remove('ativa');
    }
}

function abrirPaginaInterna(titulo, conteudo) {
    fecharTodasAbas();
    document.getElementById('interna-titulo').innerText = titulo;
    document.getElementById('interna-conteudo').innerHTML = conteudo;
    document.getElementById('pagina-interna').classList.remove('hidden');
    window.scrollTo(0, 0); 
}
function abrirPaginaProjetos() { fecharTodasAbas(); document.getElementById('pagina-projetos').classList.remove('hidden'); }
function fecharTodasAbas() {
    document.getElementById('pagina-inicial').classList.add('hidden');
    document.getElementById('pagina-interna').classList.add('hidden');
    document.getElementById('pagina-projetos').classList.add('hidden');
}
function voltarParaInicio() {
    document.getElementById('pagina-interna').classList.add('hidden');
    document.getElementById('pagina-projetos').classList.add('hidden');
    document.getElementById('pagina-inicial').classList.remove('hidden');
}

// --- HISTÓRIAS LOCAIS ---
function abrirIgrejaMatriz() { abrirPaginaInterna('Igreja Matriz', "<p>Construída por iniciativa colonial e pintada internamente por artists renomados.</p>"); }
function abrirOrigemNome() { abrirPaginaInterna('Origem do Nome Palmeira', "Pouso primitivo marcado por densos capões de palmeiras nativas."); }
function abrirRecantoPapagaios() { abrirPaginaInterna('Ponte de Dom Pedro II', "Ponte de arcos de pedra planejada e autorizada no período monárquico."); }
function abrirO_GaloDeOuro() { abrirPaginaInterna('O Galo de Ouro 🐓', "Lenda rural sobre uma aparição áurea nas proximidades de Campestre de Vieiras."); }
function abrirCapaoDoManhoso() { abrirPaginaInterna('Capão do Manhoso 👻', "Tradição oral sobre assombrações e mistérios locais."); }
function abrirMulaSemCabeca() { abrirPaginaInterna('A Mula sem Cabeça ✝️', "Contos folclóricos transmitidos por gerações regionais."); }
function abrirCorpoSeco() { abrirPaginaInterna('O Corpo Seco 🪵', "Mitos sobre almas presas à terra em áreas florestais."); }
function abrirManoelDemetrio() { abrirPaginaInterna('Manoel Demétrio 🎖️', "Combatente de destaque histórico natural do município."); }
function abrirSanatorioNatural() { abrirPaginaInterna('Sanatório Natural 🏥', "Antiga fama terapêutica devido ao clima favorável da região."); }
function abrirDoisDistritos() { abrirPaginaInterna('Dois Distritos 🗺️', "Divisão administrativa contendo Papagaios Novos e Sede."); }

// --- FUNÇÃO DO CHAT COM TODAS AS 30 RESPOSTAS ---
function enviarMensagem() {
    const input = document.getElementById('input-chat');
    const historico = document.getElementById('historico-chat');
    const pergunta = input.value.trim();
    if (pergunta === "") return;
    
    historico.innerHTML += `<div class="msg-usuario"><strong>Você:</strong> ${pergunta}</div>`;
    let p = pergunta.toLowerCase();
    let resposta = "Coquito ainda está processando esse arquivo... Tente perguntar sobre um dos nossos temas locais!";

    if (p.includes('bafo')) resposta = "O Pão no Bafo é um prato de culinária típica alemã introduzido em 1878.";
    else if (p.includes('papagaios')) resposta = "O Recanto dos Papagaios é uma unidade de conservação ambiental e histórica, famosa pela ponte de pedra.";
    else if (p.includes('cecília') || p.includes('cecilia')) resposta = "A Colônia Cecília foi uma experiência comunitária libertária anarquista criada em 1890.";
    else if (p.includes('lobisomem') || p.includes('rocio')) resposta = "Dizem que nas noites de lua cheia no Rocio, as sombras ganham forma de lobo sob o luar.";
    else if (p.includes('volga')) resposta = "Os Alemães do Volga trouxeram tradições agrícolas e técnicas de plantio essenciais para nossa região.";
    else if (p.includes('lagoa')) resposta = "A lenda da Lagoa sem Fundo fala de águas profundas que nunca foram totalmente mapeadas.";
    else if (p.includes('origem')) resposta = "Palmeira recebeu esse nome devido aos densos capões de palmeiras nativas da região.";
    else if (p.includes('túneis') || p.includes('tunéis')) resposta = "Dizem que antigos túneis ligam o centro histórico, usados no passado para proteção ou transporte.";
    else if (p.includes('vieiras')) resposta = "As Capelinhas de Vieiras são ícones da fé popular e da arquitetura religiosa rural.";
    else if (p.includes('museu')) resposta = "O Museu Histórico preserva o acervo documental e objetos do nosso passado colonial.";
    else if (p.includes('igreja')) resposta = "A Igreja Matriz é o marco arquitetônico do centro, com pinturas artísticas riquíssimas.";
    else if (p.includes('casarões')) resposta = "Os casarões imperiais preservam a estética do Brasil monárquico no centro da cidade.";
    else if (p.includes('tropeirismo')) resposta = "O tropeirismo foi a base do desenvolvimento econômico e cultural, ligando rotas comerciais.";
    else if (p.includes('witmarsum')) resposta = "A Colônia Witmarsum é um legado menonita, famosa pela culinária e produção leiteira.";
    else if (p.includes('tibúrcio') || p.includes('tiburcio')) resposta = "O Cel. Tibúrcio Cavalcanti teve papel fundamental na política e desenvolvimento local no século XIX.";
    else if (p.includes('festas')) resposta = "As festas religiosas são a alma da nossa comunidade, mantendo vivas as tradições dos antepassados.";
    else if (p.includes('italiana') || p.includes('it')) resposta = "Os imigrantes italianos trouxeram o cultivo da uva, do vinho e a alegria das cantinas.";
    else if (p.includes('pluralidade') || p.includes('étnica')) resposta = "Nossa identidade é um mosaico de europeus, indígenas e africanos que formam quem somos hoje.";
    else if (p.includes('telégrafo')) resposta = "O telégrafo encurtou as distâncias e modernizou a comunicação antes do telefone.";
    else if (p.includes('agrícolas')) resposta = "A transição para máquinas agrícolas revolucionou a produtividade do campo em Palmeira.";
    else if (p.includes('rádio')) resposta = "O rádio foi a voz da informação, trazendo notícias e música para dentro de cada lar.";
    else if (p.includes('televisão')) resposta = "A televisão mudou como vemos o mundo, trazendo as imagens coloridas para nossa sala.";
    else if (p.includes('cooperativas') || p.includes('indústria')) resposta = "As cooperativas e a indústria impulsionaram a economia para além dos limites rurais.";
    else if (p.includes('computadores')) resposta = "A era dos computadores abriu portas para o conhecimento globalizado e o processamento de dados.";
    else if (p.includes('internet') || p.includes('celular')) resposta = "A internet e o celular nos conectaram em tempo real, mudando hábitos e rotinas.";
    else if (p.includes('banda larga')) resposta = "A banda larga escolar foi o passo decisivo para democratizar o acesso digital nas escolas.";
    else if (p.includes('4g')) resposta = "O 4G trouxe a velocidade necessária para o trabalho e lazer no bolso de cada cidadão.";
    else if (p.includes('inteligentes')) resposta = "O conceito de Cidades Inteligentes busca usar a tecnologia para melhorar a vida urbana.";
    else if (p.includes('artesanato')) resposta = "O artesanato local é a expressão manual das nossas tradições e matéria-prima.";
    else if (p.includes('rios') || p.includes('hidrografia')) resposta = "Nossa hidrografia, com seus rios e nascentes, foi o coração do povoamento inicial.";
    
    setTimeout(() => {
        historico.innerHTML += `<div class="msg-coquito" style='color: #27AE60; margin-top: 6px;'><strong>Coquito 🥥:</strong> ${resposta}</div>`;
        historico.scrollTop = historico.scrollHeight;
    }, 400);
    input.value = "";
}