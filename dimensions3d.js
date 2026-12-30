/**
 * MOD 202 — Dimensões dos Bispos, dentro do mundo 3D (regras puras; testes em dimensions3d.test.mjs).
 * Cada Bispo tem um portal no mundo e uma dimensão própria, abaixo dele. A luta usa o mesmo motor do mundo
 * (HUDs, câmera, habilidades, vida); só o cenário e a apresentação "jogador VS Bispo" mudam.
 * "greed" é a dimensão 5 — a do Pecado da Ganância — e não é um quinto Bispo.
 */
export const DIM_FLOOR_Y = -2000;

export const DIMENSIONS = {
  bishop1: {
    key: 'bishop1', order: 1, name: 'VHAZRAEL', title: 'O Primeiro Bispo', epithet: 'O Ceifador dos Condenados',
    kicker: 'DIMENSÃO I · A CÂMARA DOS CONDENADOS', portrait: 'Vhazrael-vs.webp', rig: 'bishop1', profile: 'vhazrael', hp: 1680, // Mod 320: 4× (em jogo × squadHp 2,5: 650 → 2600)
    line: '“Na grande fome, só o meu celeiro estava cheio. Eu não abri a porta.”',
    rage: 'Ninguém mais passa fome. E ninguém mais come.',
    center: { x: 400, z: 0 }, radius: 52, accent: '#e9be6f', theme: 'goldenMeadow' /* Mod 395: arena maior (30 → 52 m) para esquiva, saltos e perseguição */
  },
  bishop2: {
    key: 'bishop2', order: 2, name: 'VORGAZHEK', title: 'O Segundo Bispo', epithet: 'O Arauto das Almas Endividadas',
    kicker: 'DIMENSÃO II · O OLHO QUE COBRA', portrait: 'Vorgazhek-vs.webp', rig: 'bishop2n', profile: 'vorgazhek', hp: 1300,
    line: '“Eu perdi uma guerra e fugi. Aqui eu não perco mais ninguém. Nem você.”',
    rage: 'Ninguém vai embora daqui. Ninguém!',
    center: { x: 800, z: 0 }, radius: 85, accent: '#e0303c', theme: 'eyes'
  },
  bishop3: {
    key: 'bishop3', order: 3, name: "ZAR'KHAEL", title: 'O Terceiro Bispo', epithet: 'O Carrasco de Invernália',
    kicker: 'DIMENSÃO III · O REINO DO CARRASCO', portrait: 'Zarkhael-vs.webp', rig: 'bishop3', profile: 'zarkhael', hp: 1600,
    line: '“Todo mundo morre. Eu resolvi que comigo ia ser diferente.”',
    rage: 'Para! Esses anos são meus!',
    center: { x: 1200, z: 0 }, radius: 42, accent: '#d8d8e8', theme: 'mushrooms'
  },
  bishop4: {
    key: 'bishop4', order: 4, name: 'VÉRAXION', title: 'O Quarto Bispo', epithet: 'O Guardião das Promessas',
    kicker: 'DIMENSÃO IV · O CORREDOR SEM FIM', portrait: 'Veraxion-vs.webp', rig: 'bishop4', profile: 'veraxion', hp: 1900,
    line: '“Tenho na mesa um documento sobre você. Leia depois da sentença.”',
    rage: 'Eu sou a lei! Eu!',
    center: { x: 1600, z: 0 }, radius: 34, limit: { x: 33.5, z0: -60, z1: 41 }, accent: '#9ab4ff', theme: 'hall'
  },
  reliquia: { // Mod 395: a loja em 3D — Relicário das Lâminas Caídas (provador TESTAR)
    key: 'reliquia', order: 0, name: 'RELICÁRIO', title: 'Loja', epithet: 'Das Lâminas Caídas',
    kicker: 'LOJA', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: 2000, z: 0 }, radius: 22, accent: '#ffc463', theme: 'reliquary'
  },
  ceu: {
    key: 'ceu', order: 0, name: 'REINO CELESTIAL', title: 'Prólogo', epithet: 'Diante do Trono',
    kicker: 'PRÓLOGO', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -400, z: 0 }, radius: 80, accent: '#f3c25a', theme: 'heaven'
  },
  vulcao: {
    key: 'vulcao', order: 0, name: 'VULCÃO', title: 'Ato II', epithet: 'O vulcão falso',
    kicker: 'ATO II', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -1200, z: 0 }, radius: 140, accent: '#ff7a30', theme: 'volcano'
  },
  estalagem: {
    key: 'estalagem', order: 0, name: 'ESTALAGEM', title: 'Ato III', epithet: 'A hospedagem de graça',
    kicker: 'ATO III', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -1600, z: 0 }, radius: 80, accent: '#ffb060', theme: 'inn'
  },
  gelo: {
    key: 'gelo', order: 0, name: 'CAVERNA DE GELO', title: 'Ato III', epithet: 'O esconderijo do Terceiro Bispo',
    kicker: 'ATO III', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -2000, z: 0 }, radius: 120, accent: '#9ed0ff', theme: 'icecave'
  },
  distorcida: {
    key: 'distorcida', order: 0, name: 'DIMENSÃO DISTORCIDA', title: 'Ato III', epithet: 'Tudo ao contrário',
    kicker: 'ATO III', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -2400, z: 0 }, radius: 90, accent: '#8ad0ff', theme: 'distorted'
  },
  torre: {
    key: 'torre', order: 0, name: 'TORRE DE VÉRAXION', title: 'Ato IV', epithet: 'Sete pisos',
    kicker: 'ATO IV', portrait: 'assets/ui/rostos/anjo-cartao.webp', rig: null, profile: null, hp: 0,
    line: '', rage: '', center: { x: -2800, z: 0 }, radius: 60, accent: '#dfe6ff', theme: 'tower'
  },
  greed: {
    key: 'greed', order: 5, name: 'GANÂNCIA', title: 'O Pecado Capital', epithet: 'A Raiz de Todos os Males',
    kicker: 'DIMENSÃO V · O SALÃO DELA', portrait: 'Ganancia-vs.webp', rig: 'greed1', profile: 'greed1', hp: 1050,
    line: '“Não precisei mentir. Bastou que alguém desejasse um pouco mais.”',
    rage: '', center: { x: 0, z: 0 }, radius: 40, accent: '#ff4a3a', theme: 'root'
  }
};

export const BISHOP_KEYS = ['bishop1', 'bishop2', 'bishop3', 'bishop4'];

/** Dimensão do perfil de luta (vhazrael → bishop1, vorgazhek → bishop2 …), ou null. */
export function dimensionForProfile(profile) {
  for (const d of Object.values(DIMENSIONS)) if (d.profile === profile) return d;
  return null;
}

/** Especificação de física/arena: centro no plano, altura do piso e raio caminhável. */
export function arenaSpec(key) {
  const d = DIMENSIONS[key];
  if (!d) return null;
  return { x: d.center.x, z: d.center.z, y: DIM_FLOOR_Y, radius: d.radius, limit: d.limit || null, accent: d.accent };
}

/** Dados do cartão "VS" exibido antes de cada luta. */
export function vsCard(key, playerName) {
  const d = DIMENSIONS[key];
  if (!d) return null;
  return {
    kicker: d.kicker, bishopName: d.name, bishopTitle: d.epithet, bishopImage: d.portrait,
    playerName: String(playerName || 'Protagonista').toUpperCase(), line: d.line, accent: d.accent
  };
}

/** Pontos da arena: onde o jogador nasce e onde o chefe aparece (frente a frente). */
export function arenaSpots(key) {
  const d = DIMENSIONS[key];
  if (!d) return null;
  return { player: { x: d.center.x, z: d.center.z + 10 }, boss: { x: d.center.x, z: d.center.z - 2 } };
}
