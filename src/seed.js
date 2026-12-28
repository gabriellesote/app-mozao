// src/seed.js
// conteúdo inicial do cantinho (dá pra editar tudo pelo app depois)

export const SEED_ACH = [
  { icon: 'game', title: 'Primeiro contato', date: '2024-06-15', approx: 'meados de 2024',
    desc: 'A primeira vez que jogamos juntos, Lockdown Protocol, por causa dos amigos em comum. Você ficava piscando pra mim no jogo e sempre foi super gentil comigo.' },
  { icon: 'movie', title: 'Primeiro flerte', date: '2025-11-01',
    desc: 'Assistindo filme com o Felps, você deu em cima de mim insinuando que seria muito bom me namorar. Fiquei tímida na hora.' },
  { icon: 'party', title: 'Cara a cara', date: '2026-11-08',
    desc: 'A primeira vez que a gente se viu, na festa do Jones. Conversamos pouco, mas eu já gostei de você.' },
  { icon: 'chat', title: 'Convite pra pré-estreia', date: '2026-11-09',
    desc: 'Depois da festa, quando cheguei em casa, a gente conversou até tarde e você me convidou pra ver Wicked na pré-estreia. E eu aceitei.' },
  { icon: 'heart', gold: true, title: 'Primeiro encontro', date: '2026-11-22',
    desc: 'Nosso primeiro encontro e a primeira vez que você disse que me amava. Fiquei em gag, achei que era brincadeira ou que você estava confuso. Hoje eu sei que era sincero. O melhor encontro da minha vida.' },
  { locked: true, title: 'Primeira viagem juntos', desc: 'Arrumar as malas e ir pra algum lugar só nós dois.' },
  { locked: true, title: 'Primeira conquista juntos', desc: 'A primeira coisa grande que a gente comprar juntos. Uma geladeira, um sofá, quem sabe.' },
  { locked: true, title: 'Morando juntos', desc: 'A primeira vez que a gente chamar o mesmo lugar de casa.' },
  { locked: true, gold: true, title: 'O pedido', desc: 'O dia em que você me pedir em noivado.' },
  { locked: true, title: 'Tudo pronto', desc: 'Terminar de planejar e arrumar cada detalhe do nosso casamento.' },
  { locked: true, gold: true, title: 'Felizes para sempre', desc: 'O dia do nosso casamento.' }
];

export const SEED_BUCKET = [
  'jogar um coop juntos', 'assistir um filme juntos', 'ver o pôr do sol juntos', 'cozinhar uma receita nova',
  'fazer um piquenique', 'ir num show juntos', 'maratonar uma série inteira', 'acampar uma noite'
];

export const SEED_EVENTS = [
  { date: '2026-11-08', t: 'cara a cara, na festa do Jones', gold: false, yearly: true },
  { date: '2026-11-09', t: 'convite pra pré-estreia de Wicked', gold: false, yearly: true },
  { date: '2026-11-22', t: 'primeiro encontro', gold: true, yearly: true }
];

export const VALE_IDEAS = [
  { title: 'vale massagem', desc: 'uma massagem de 20 minutinhos, na hora que você quiser' },
  { title: 'vale escolher o filme', desc: 'você escolhe e eu não reclamo' },
  { title: 'vale café da manhã na cama', desc: 'com tudo que você mais gosta' },
  { title: 'vale abraço demorado', desc: 'daqueles de dez minutos, sem pressa' },
  { title: 'vale ganhar uma discussão', desc: 'use com sabedoria' }
];

export const LETTER_IDEAS = [
  'abra quando estiver triste', 'abra quando sentir saudade', 'abra quando não conseguir dormir',
  'abra quando a gente brigar', 'abra no nosso primeiro mês', 'abra quando precisar de coragem'
];

// pergunta do dia: uma por data, a mesma pros dois
export const QUESTIONS = [
  'qual foi a primeira coisa que você reparou em mim?',
  'qual é a sua memória favorita da gente até agora?',
  'que música te faz lembrar de mim?',
  'se a gente pudesse viajar amanhã, pra onde você iria?',
  'qual comida você quer que a gente cozinhe juntos?',
  'o que eu faço que te deixa mais feliz?',
  'qual apelido meu você mais gosta?',
  'qual filme a gente precisa assistir juntos?',
  'o que você sonha que a gente faça daqui a um ano?',
  'qual foi o momento em que você percebeu que gostava de mim?',
  'qual jogo a gente devia jogar junto?',
  'que cheiro te lembra de mim?',
  'qual seria o nosso date perfeito?',
  'o que você mais admira em mim?',
  'qual mania minha você acha mais fofa?',
  'que lugar da sua cidade você quer me mostrar?',
  'qual foi a coisa mais engraçada que já aconteceu com a gente?',
  'como seria a nossa casa dos sonhos?',
  'o que você queria me dizer hoje e ainda não disse?',
  'qual é o seu jeito favorito de receber carinho?',
  'que presente simples te deixaria feliz?',
  'qual série a gente devia maratonar?',
  'o que te acalma quando você está ansioso?',
  'se a gente tivesse um bichinho, qual seria o nome?',
  'qual foi o melhor beijo até agora?',
  'que tradição você quer que a gente crie?',
  'qual é a sua lembrança de infância favorita?',
  'o que você quer aprender comigo?',
  'qual foi o dia em que você mais sentiu minha falta?',
  'o que faz você se sentir amado?',
  'qual seria a trilha sonora do nosso relacionamento?',
  'que viagem curta a gente podia fazer num fim de semana?',
  'qual é a coisa mais bonita que alguém já te disse?',
  'o que você gostaria que eu soubesse sobre você?',
  'qual sobremesa a gente devia dividir?',
  'como você imagina a gente velhinhos?',
  'qual é o seu medo bobo que ninguém sabe?',
  'o que você faria num dia inteiro só nosso?',
  'qual hobby a gente podia começar juntos?',
  'qual foi o melhor presente que você já ganhou?',
  'que cor você acha que combina comigo?',
  'qual é a sua estação do ano favorita e por quê?',
  'o que você agradece hoje?',
  'qual foi a última vez que você riu muito?',
  'que superpoder você queria ter?',
  'se a gente escrevesse um livro sobre nós, qual seria o título?',
  'qual é o melhor conselho que você já recebeu?',
  'o que você quer que a gente nunca deixe de fazer?',
  'qual lugar te faz sentir em casa?',
  'que frase minha você nunca esqueceu?',
  'como foi o seu dia, de verdade?',
  'o que te deixou orgulhoso esta semana?',
  'qual seria o nosso nome de dupla num jogo?',
  'que comida te lembra a sua família?',
  'o que você quer fazer no nosso próximo encontro?',
  'qual foi o dia mais feliz deste ano?',
  'o que você acha que a gente faz muito bem juntos?',
  'que surpresa você queria me fazer?',
  'qual é a sua forma favorita de passar um domingo?',
  'o que você diria pra mim de cinco anos atrás?'
];

export function questionFor(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const n = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return QUESTIONS[n % QUESTIONS.length];
}
