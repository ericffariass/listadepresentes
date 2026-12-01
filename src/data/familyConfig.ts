import type { GiftCategory, GiftPriority } from '../types';

export const SITE_TITLE = 'NATAL DE ERIQUINHO';

export const CANONICAL_WISHLIST_ID = 'natal_de_eriquinho';

export const PIX_KEY = '062.796.895-30';

export const HERO_MESSAGE =
  'Olá família linda maravilhosa, fiz uma lista de presentes para vocês saberem o que eu desejo para este natal lindo, alguns presentes estão um pouco mais caros e outros mais baratos, se quiserem podem se juntar para comprar algum. FELIZ NATAL!';

/**
 * COMO SUBSTITUIR AS IMAGENS EM PNG NA PASTA `public/`
 * - Capa principal: substitua `public/capa-natal.png`
 * - 20 cartões postais da família: substitua `public/fotos/foto-01.png` até `public/fotos/foto-20.png`
 * - Fotos dos presentes: substitua os arquivos em `public/presentes/`
 * Obs.: Nos cartões postais, apenas a imagem interna muda; a borda natalina continua fixa.
 */
export const FOTO_CAPA_PRINCIPAL = '/capa-natal.png';

export interface FamilyPhotoSlot {
  slotName: string;
  imagemUrl: string;
  rotacao: string;
  estiloFita: 'vermelha' | 'verde' | 'dourada';
}

export const FOTOS_DA_FAMILIA: FamilyPhotoSlot[] = [
  {
    slotName: 'FOTO_FAMILIA_01_CEIA',
    imagemUrl: '/fotos/foto-01.png',
    rotacao: '-rotate-6',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_02_ARVORE',
    imagemUrl: '/fotos/foto-02.png',
    rotacao: 'rotate-3',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_03_BRINDE',
    imagemUrl: '/fotos/foto-03.png',
    rotacao: '-rotate-3',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_04_SORRISOS',
    imagemUrl: '/fotos/foto-04.png',
    rotacao: 'rotate-5',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_05_ABRACOS',
    imagemUrl: '/fotos/foto-05.png',
    rotacao: '-rotate-4',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_06_PRESENTES',
    imagemUrl: '/fotos/foto-06.png',
    rotacao: 'rotate-4',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_07_MESA',
    imagemUrl: '/fotos/foto-07.png',
    rotacao: '-rotate-5',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_08_LUZES',
    imagemUrl: '/fotos/foto-08.png',
    rotacao: 'rotate-6',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_09_CRIANCAS',
    imagemUrl: '/fotos/foto-09.png',
    rotacao: '-rotate-3',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_10_AVOS',
    imagemUrl: '/fotos/foto-10.png',
    rotacao: 'rotate-4',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_11_SELFIE',
    imagemUrl: '/fotos/foto-11.png',
    rotacao: '-rotate-6',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_12_RISADAS',
    imagemUrl: '/fotos/foto-12.png',
    rotacao: 'rotate-3',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_13_SALA',
    imagemUrl: '/fotos/foto-13.png',
    rotacao: '-rotate-4',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_14_SOBREMESA',
    imagemUrl: '/fotos/foto-14.png',
    rotacao: 'rotate-5',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_15_PRIMOS',
    imagemUrl: '/fotos/foto-15.png',
    rotacao: '-rotate-3',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_16_PAIS',
    imagemUrl: '/fotos/foto-16.png',
    rotacao: 'rotate-4',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_17_VIAGEM',
    imagemUrl: '/fotos/foto-17.png',
    rotacao: '-rotate-5',
    estiloFita: 'dourada',
  },
  {
    slotName: 'FOTO_FAMILIA_18_ENFEITES',
    imagemUrl: '/fotos/foto-18.png',
    rotacao: 'rotate-6',
    estiloFita: 'verde',
  },
  {
    slotName: 'FOTO_FAMILIA_19_MEIA_NOITE',
    imagemUrl: '/fotos/foto-19.png',
    rotacao: '-rotate-4',
    estiloFita: 'vermelha',
  },
  {
    slotName: 'FOTO_FAMILIA_20_NOITE_FELIZ',
    imagemUrl: '/fotos/foto-20.png',
    rotacao: 'rotate-3',
    estiloFita: 'dourada',
  },
];

export interface InitialGiftConfig {
  id: string;
  title: string;
  category: GiftCategory;
  priceBrl: number;
  buyUrl: string;
  imageUrl: string;
  notes: string;
  priority: GiftPriority;
  featured?: boolean;
  highlightCaption?: string;
}

/**
 * LISTA OFICIAL DE PRESENTES DO NATAL DE ERIQUINHO (DO MENOR PARA O MAIOR PREÇO)
 * Imagens salvas em `public/presentes/` como `.png`.
 */
export const PRESENTES_DO_ERIQUINHO: InitialGiftConfig[] = [
  {
    id: 'presente_hilux',
    title: 'Miniatura Toyota Hilux SRV 2020 Metal 12cm (Prata)',
    category: 'Lazer',
    priceBrl: 38.9,
    buyUrl: 'https://a.co/d/0bE863gv',
    imageUrl: '/presentes/presente-02-hilux.png',
    notes: 'Miniatura em metal com portas que abrem e fricção.',
    priority: 'baixa',
  },
  {
    id: 'presente_bone_bazico',
    title: 'Boné Bázico Classic (Azul-Marinho)',
    category: 'Moda',
    priceBrl: 120.0,
    buyUrl: 'https://sejabazico.com.br/products/bone-bazico-classic?variant=51428528554280',
    imageUrl: '/presentes/presente-06-bone-bazico.png',
    notes: 'Modelo Classic em algodão azul-marinho.',
    priority: 'media',
  },
  {
    id: 'presente_funko_aranha',
    title: 'Funko Pop! Marvel Homem-Aranha com Suéter Natalino',
    category: 'Lazer',
    priceBrl: 142.49,
    buyUrl: 'https://a.co/d/01nEUWVr',
    imageUrl: '/presentes/presente-01-funko-homem-aranha.png',
    notes: 'Boneco colecionável em vinil com tema de Natal.',
    priority: 'media',
  },
  {
    id: 'presente_camiseta_bazica',
    title: 'Camiseta Bázica Regular (Esmeralda · Tam. M)',
    category: 'Moda',
    priceBrl: 170.0,
    buyUrl: 'https://sejabazico.com.br/products/bazica-regular-1?variant=51455710953768',
    imageUrl: '/presentes/presente-07-camiseta-bazica.png',
    notes: 'Cor Esmeralda, tamanho M.',
    priority: 'media',
  },
  {
    id: 'presente_lego_aranha',
    title: 'LEGO Marvel Batalha Épica: Homem-Aranha vs. Sandman (201 Peças)',
    category: 'Lazer',
    priceBrl: 189.99,
    buyUrl: 'https://a.co/d/0fyjugbo',
    imageUrl: '/presentes/presente-05-lego-aranha.png',
    notes: 'Conjunto LEGO Marvel 76334 com 201 peças.',
    priority: 'media',
  },
  {
    id: 'presente_copo_stanley',
    title: 'Copo Térmico Stanley com Tampa 473ml (Navy)',
    category: 'Casa',
    priceBrl: 251.75,
    buyUrl: 'https://a.co/d/0eagHvJe',
    imageUrl: '/presentes/presente-08-copo-stanley.png',
    notes: 'Para bebidas quentes ou frias, cor azul Navy.',
    priority: 'media',
  },
  {
    id: 'presente_headset_g321',
    title: 'Headset Gamer Sem Fio Logitech G321 Lightspeed Bluetooth',
    category: 'Tech',
    priceBrl: 313.15,
    buyUrl: 'https://a.co/d/04VA4Twz',
    imageUrl: '/presentes/presente-04-headset-g321.png',
    notes: 'Sem fio Lightspeed + Bluetooth, bateria de 20h.',
    priority: 'alta',
  },
  {
    id: 'presente_teclado_gpro',
    title: 'Teclado Mecânico Gamer Logitech G PRO RGB (TKL)',
    category: 'Tech',
    priceBrl: 629.99,
    buyUrl: 'https://a.co/d/0cR0WxU4',
    imageUrl: '/presentes/presente-03-teclado-gpro.png',
    notes: 'Layout US, RGB LIGHTSYNC e cabo destacável.',
    priority: 'alta',
  },
  {
    id: 'presente_ps5_slim',
    title: 'PlayStation®5 Slim Disk (ASTRO BOT + Gran Turismo 7)',
    category: 'Tech',
    priceBrl: 4689.0,
    buyUrl: 'https://a.co/d/05g5SaBR',
    imageUrl: '/presentes/presente-09-playstation5.png',
    notes: 'Versão Slim com leitor de disco + 2 jogos inclusos.',
    priority: 'alta',
    featured: true,
    highlightCaption:
      'SE TODO MUNDO QUISER SE JUNTAR PRA COMPRAR UM PLAYSTATION, EU NÃO QUERO MAIS PRESENTE NENHUM, TIOS E TIAS, AVÓS, E MEUS PAIS, TODA AJUDA É OTIMA 😁',
  },
];
