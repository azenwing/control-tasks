// Falas da Figa, a personagem do app. Jeito dela: "né?" no fim de quase tudo, diminutivo quando quer ser fofa
// e cobra favor igual agiota, mas com carinho (eufemismo).
// {nome} = nome da pessoa (ainda não existe no app; enquanto isso a frase usa a versão sem nome).
// {ano} = ano que está acabando.

export type NivelLinguagem = "fofo" | "apimentado";

export type Fala = { titulo: string; texto: string };

/** Lembretes dos 5 dias antes da virada do ano: atualizar o bingo e os eventos do ano. */
export const lembretesFimDeAno: Record<NivelLinguagem, Fala[]> = {
  // Nível usado hoje.
  fofo: [
    { titulo: "Psiu, é a Figa 🃏", texto: "Não vai se esquecer de atualizar os teus objetivos de {ano}, né?" },
    { titulo: "A Figa passou aqui 🌼", texto: "Só um minutinho pra dar aquela atualizadinha no bingo de {ano}, né? Depois que o ano vira, ele fecha." },
    { titulo: "Lembretinho da Figa", texto: "Faltam poucos diazinhos pra {ano} acabar. Bora marcar no bingo tudo o que você conquistou, né?" },
    { titulo: "Figa cobrando, com amor 💸", texto: "Lembra que você me prometeu atualizar o bingo? Eu anotei, viu? Os juros são só um carinho, né?" },
    { titulo: "Favorzinho pra Figa", texto: "Eu cuidei da tua agenda o ano todinho... agora é a tua vez de cuidar do bingo de {ano}, né?" },
    { titulo: "Figa de olho 👀", texto: "Teu bingo de {ano} tá esperando uma visitinha. Ano novo não espera ninguém, né?" },
    { titulo: "Último aviso fofinho", texto: "Hoje é o último dia de {ano}! Atualiza o bingo e os eventos agorinha, senão ele fecha pra sempre, né?" },
    { titulo: "A Figa não esquece 📒", texto: "Dívida de bingo a gente paga antes da virada, né? É rapidinho, prometo." },
    { titulo: "Cafezinho com a Figa ☕", texto: "Senta aqui, pega um cafezinho e dá aquela revisada nas metinhas de {ano}, né?" },
    { titulo: "Figa avisando", texto: "Teus eventos de {ano} merecem um fechamento bonitinho. Passa lá no bingo, né?" },
  ],
  // Reservado para quando o nível de linguagem puder ser escolhido (depois da junção dos apps). Ainda não é usado.
  apimentado: [
    { titulo: "Figa sem paciência 🃏", texto: "Você acha que tá chovendo p*c4 pro meu c* estar no varal? Atualiza o teu bingo, {nome}!" },
    { titulo: "A Figa tá de olho", texto: "Ô {nome}, o ano tá acabando e o teu bingo tá mais parado que a p*rr4 de um poste, né?" },
    { titulo: "Figa agiota 💸", texto: "Tô cobrando, {nome}: bingo atualizado até a virada, senão a Figa vai aí puxar teu pé, né? Juros em fofura, c4r4lh0." },
    { titulo: "Recado da Figa", texto: "Eu não trabalhei o ano inteiro de graça, né? Atualiza essa m3rd4 de bingo, {nome}!" },
    { titulo: "Figa no limite", texto: "{nome}, se o bingo de {ano} fechar vazio eu juro que viro fumaça, p0rr4. Vai lá, né?" },
  ],
};

/** Escolhe a fala do dia (muda a cada dia) e troca {ano} e {nome}. */
export function falaDoDia(lista: Fala[], indice: number, vars: { ano: number; nome?: string }): Fala {
  const f = lista[((indice % lista.length) + lista.length) % lista.length];
  const nome = vars.nome?.trim();
  const troca = (t: string) =>
    (nome ? t.split("{nome}").join(nome) : t.split(", {nome}").join("").split("{nome}, ").join("").split("{nome}").join("você"))
      .split("{ano}")
      .join(String(vars.ano));
  return { titulo: troca(f.titulo), texto: troca(f.texto) };
}
