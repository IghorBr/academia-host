export type PalavraAcademia = {
  palavra: string;
  significado: string;
};

export type Jogador = {
  id: string;
  nome: string;
};

export type Resposta = {
  jogadorId: string;
  texto: string;
  id: string;
  votos: number;
};

import Socket from "react-native-tcp-socket/lib/types/Socket";
import words from "./words.json";

export class Academia {
  private palavras: PalavraAcademia[] = words;
  private jogadores: Jogador[];
  private respostas: Resposta[];
  private palavraDaRodada?: PalavraAcademia;
  private mediadorId?: string;
  private rodada: number;

  constructor(jogadores: Jogador[]) {
    this.jogadores = jogadores;
    this.respostas = [];
    this.rodada = 0;
  }

  adicionarJogador(jogador: Jogador) {
    this.jogadores.push(jogador);
  }

  removerJogador(jogadorId: string) {
    this.jogadores = this.jogadores.filter((j) => j.id !== jogadorId);
  }

  listarJogadores(): Jogador[] {
    return this.jogadores;
  }

  sortearPalavra(): PalavraAcademia {
    const idx = Math.floor(Math.random() * this.palavras.length);
    this.palavraDaRodada = this.palavras[idx];
    return this.palavraDaRodada;
  }

  obterPalavraDaRodada(): PalavraAcademia | undefined {
    return this.palavraDaRodada;
  }

  definirMediador(jogadorId: string) {
    this.mediadorId = jogadorId;
  }

  obterMediador(): string | undefined {
    return this.mediadorId;
  }

  iniciarNovaRodada() {
    this.rodada += 1;
    this.respostas = [];
    this.sortearPalavra();
  }

  registrarResposta(jogadorId: string, texto: string) {
    if (!this.palavraDaRodada) throw new Error("Nenhuma palavra sorteada");
    const resposta: Resposta = {
      jogadorId,
      texto,
      id: this.gerarId(),
      votos: 0,
    };
    this.respostas.push(resposta);
  }

  listarRespostasAnonimizadas(): {
    id: string;
    texto: string;
    votos: number;
  }[] {
    return this.respostas.map((r) => ({
      id: r.id,
      texto: r.texto,
      votos: r.votos,
    }));
  }

  votar(respostaId: string) {
    const resposta = this.respostas.find((r) => r.id === respostaId);
    if (!resposta) throw new Error("Resposta não encontrada");
    resposta.votos += 1;
  }

  obterResultado(): Resposta[] {
    return this.respostas.sort((a, b) => b.votos - a.votos);
  }

  obterRodadaAtual(): number {
    return this.rodada;
  }

  private gerarId(): string {
    return Math.random().toString(36).substring(2, 9);
  }
}
