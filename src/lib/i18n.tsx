"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type LocaleCode =
  | "en"
  | "es"
  | "fr"
  | "it"
  | "pt"
  | "de"
  | "ru"
  | "zh"
  | "ja";

export interface LocaleOption {
  code: LocaleCode;
  countryCode: string;
  label: string;
}

export const LOCALES: LocaleOption[] = [
  { code: "en", countryCode: "us", label: "English" },
  { code: "es", countryCode: "ar", label: "Español" },
  { code: "fr", countryCode: "fr", label: "Français" },
  { code: "it", countryCode: "it", label: "Italiano" },
  { code: "pt", countryCode: "br", label: "Português" },
  { code: "de", countryCode: "de", label: "Deutsch" },
  { code: "ru", countryCode: "ru", label: "Русский" },
  { code: "zh", countryCode: "cn", label: "中文" },
  { code: "ja", countryCode: "jp", label: "日本語" },
];

export interface TranslationStrings {
  heroTitle: string;
  heroSubtitleLive: string;
  heroSubtitleFrozen: string;
  enterBid: string;
  locked: string;
  frozen: string;
  frozenPct: string;
  overtime: string;
  kingBadge: string;
  immortalBadge: string;
  advisorBadge: string;
  visit: string;
  boost: string;
  boosted: string;
  dethroneOne: string;
  throneFrozenForever: string;
  courtCommoners: string;
  searchPlaceholder: string;
  sortTop: string;
  sortReign: string;
  sortNew: string;
  noCommoners: string;
  tickerDethroned: string;
  tickerBoosted: string;
  tickerJoined: string;
  modalTitleNew: string;
  modalTitleBoost: string;
  stepDetails: string;
  stepBoost: string;
  stepCheckout: string;
  uploadLogo: string;
  fieldTitle: string;
  fieldTagline: string;
  fieldUrl: string;
  fieldHandle: string;
  fieldEmail: string;
  selectAmount: string;
  estRank: string;
  takeOne: string;
  continueBtn: string;
  checkingBtn: string;
  backBtn: string;
  simulateBidBtn: string;
  gatewaySlotTitle: string;
}

const TRANSLATIONS: Record<LocaleCode, TranslationStrings> = {
  en: {
    heroTitle: "Take the throne.",
    heroSubtitleLive: "Hold #1 at $1,000,000 to freeze forever.",
    heroSubtitleFrozen: "Locked forever in Digital Amber.",
    enterBid: "Enter / Bid",
    locked: "Locked",
    frozen: "FROZEN",
    frozenPct: "Frozen",
    overtime: "OVERTIME",
    kingBadge: "King",
    immortalBadge: "Immortal",
    advisorBadge: "Advisor",
    visit: "Visit",
    boost: "Boost",
    boosted: "Boosted",
    dethroneOne: "Dethrone #1",
    throneFrozenForever: "Throne Frozen Forever",
    courtCommoners: "Court Commoners",
    searchPlaceholder: "Search...",
    sortTop: "Top",
    sortReign: "Reign",
    sortNew: "New",
    noCommoners: "No commoners found",
    tickerDethroned: "dethroned",
    tickerBoosted: "got a boost!",
    tickerJoined: "joined the board!",
    modalTitleNew: "Claim Your Spot on Dethrone",
    modalTitleBoost: "Boost",
    stepDetails: "Contender Details",
    stepBoost: "Choose Boost",
    stepCheckout: "Checkout & Launch",
    uploadLogo: "Upload Logo (PNG/JPG/WebP)",
    fieldTitle: "Title *",
    fieldTagline: "Tagline",
    fieldUrl: "Website URL (https://) *",
    fieldHandle: "@Handle (Optional)",
    fieldEmail: "Owner Email (for Dethrone alerts) *",
    selectAmount: "Select Amount (USD)",
    estRank: "Est. Rank",
    takeOne: "Take #1",
    continueBtn: "Continue",
    checkingBtn: "Running safety check...",
    backBtn: "Back",
    simulateBidBtn: "Simulate Successful Bid (Demo)",
    gatewaySlotTitle: "PAYMENT GATEWAY SLOT (UNATTACHED)",
  },
  es: {
    heroTitle: "Toma el trono.",
    heroSubtitleLive: "Mantené el #1 al llegar a $1,000,000 para congelarlo.",
    heroSubtitleFrozen: "Congelado para siempre en Ámbar Digital.",
    enterBid: "Entrar / Ofertar",
    locked: "Bloqueado",
    frozen: "CONGELADO",
    frozenPct: "Congelado",
    overtime: "TIEMPO EXTRA",
    kingBadge: "Rey",
    immortalBadge: "Inmortal",
    advisorBadge: "Consejero",
    visit: "Visitar",
    boost: "Impulsar",
    boosted: "Impulsado",
    dethroneOne: "Destronar #1",
    throneFrozenForever: "Trono Congelado",
    courtCommoners: "Plebeyos de la Corte",
    searchPlaceholder: "Buscar...",
    sortTop: "Top",
    sortReign: "Reinado",
    sortNew: "Nuevo",
    noCommoners: "No se encontraron plebeyos",
    tickerDethroned: "destronó a",
    tickerBoosted: "¡recibió un impulso!",
    tickerJoined: "¡se unió al tablero!",
    modalTitleNew: "Reclamá tu lugar en Dethrone",
    modalTitleBoost: "Impulsar a",
    stepDetails: "Datos del Retador",
    stepBoost: "Elegir Impulso",
    stepCheckout: "Pago y Lanzamiento",
    uploadLogo: "Subir Logo (PNG/JPG/WebP)",
    fieldTitle: "Título *",
    fieldTagline: "Lema",
    fieldUrl: "URL del sitio (https://) *",
    fieldHandle: "@Usuario (Opcional)",
    fieldEmail: "Email (para alertas) *",
    selectAmount: "Elegí el monto (USD)",
    estRank: "Puesto est.",
    takeOne: "Tomar #1",
    continueBtn: "Continuar",
    checkingBtn: "Verificando seguridad...",
    backBtn: "Volver",
    simulateBidBtn: "Simular Oferta Exitosa (Demo)",
    gatewaySlotTitle: "PASARELA DE PAGO (SIN CONECTAR)",
  },
  fr: {
    heroTitle: "Prenez le trône.",
    heroSubtitleLive: "Gardez la #1 à 1 000 000 $ pour figer l'histoire.",
    heroSubtitleFrozen: "Figé à jamais dans l'Ambre Numérique.",
    enterBid: "Entrer / Miser",
    locked: "Verrouillé",
    frozen: "FIGÉ",
    frozenPct: "Figé",
    overtime: "PROLONGATION",
    kingBadge: "Roi",
    immortalBadge: "Immortel",
    advisorBadge: "Conseiller",
    visit: "Visiter",
    boost: "Booster",
    boosted: "Boosté",
    dethroneOne: "Détrôner #1",
    throneFrozenForever: "Trône Figé à Jamais",
    courtCommoners: "Roturiers de la Cour",
    searchPlaceholder: "Chercher...",
    sortTop: "Top",
    sortReign: "Règne",
    sortNew: "Nouveau",
    noCommoners: "Aucun roturier trouvé",
    tickerDethroned: "a détrôné",
    tickerBoosted: "a reçu un boost !",
    tickerJoined: "a rejoint la cour !",
    modalTitleNew: "Réclamez votre place",
    modalTitleBoost: "Booster",
    stepDetails: "Détails du Challenger",
    stepBoost: "Choisir le Boost",
    stepCheckout: "Paiement & Lancement",
    uploadLogo: "Logo (PNG/JPG/WebP)",
    fieldTitle: "Titre *",
    fieldTagline: "Slogan",
    fieldUrl: "URL du site (https://) *",
    fieldHandle: "@Pseudo (Optionnel)",
    fieldEmail: "Email (alertes) *",
    selectAmount: "Montant (USD)",
    estRank: "Rang est.",
    takeOne: "Prendre #1",
    continueBtn: "Continuer",
    checkingBtn: "Vérification...",
    backBtn: "Retour",
    simulateBidBtn: "Simuler une mise (Démo)",
    gatewaySlotTitle: "PASSERELLE DE PAIEMENT (NON CONNECTÉE)",
  },
  it: {
    heroTitle: "Prendi il trono.",
    heroSubtitleLive: "Mantieni il #1 a $1.000.000 per congelarlo per sempre.",
    heroSubtitleFrozen: "Bloccato per sempre nell'Ambra Digitale.",
    enterBid: "Entra / Offri",
    locked: "Bloccato",
    frozen: "CONGELATO",
    frozenPct: "Congelato",
    overtime: "SUPPLEMENTARI",
    kingBadge: "Re",
    immortalBadge: "Immortale",
    advisorBadge: "Consigliere",
    visit: "Visita",
    boost: "Potenzia",
    boosted: "Potenziato",
    dethroneOne: "Detronizza #1",
    throneFrozenForever: "Trono Congelato",
    courtCommoners: "Popolani di Corte",
    searchPlaceholder: "Cerca...",
    sortTop: "Top",
    sortReign: "Regno",
    sortNew: "Nuovi",
    noCommoners: "Nessun popolano trovato",
    tickerDethroned: "ha detronizzato",
    tickerBoosted: "ha ricevuto un boost!",
    tickerJoined: "si è unito alla corte!",
    modalTitleNew: "Conquista il tuo posto",
    modalTitleBoost: "Potenzia",
    stepDetails: "Dettagli Sfidante",
    stepBoost: "Scegli Boost",
    stepCheckout: "Checkout & Lancio",
    uploadLogo: "Carica Logo (PNG/JPG/WebP)",
    fieldTitle: "Titolo *",
    fieldTagline: "Motto",
    fieldUrl: "URL sito (https://) *",
    fieldHandle: "@Handle (Opzionale)",
    fieldEmail: "Email (avvisi) *",
    selectAmount: "Importo (USD)",
    estRank: "Pos. stima",
    takeOne: "Prendi #1",
    continueBtn: "Continua",
    checkingBtn: "Controllo sicurezza...",
    backBtn: "Indietro",
    simulateBidBtn: "Simula Offerta (Demo)",
    gatewaySlotTitle: "GATEWAY DI PAGAMENTO (NON COLLEGATO)",
  },
  pt: {
    heroTitle: "Tome o trono.",
    heroSubtitleLive: "Segure o #1 em $1.000.000 para congelar para sempre.",
    heroSubtitleFrozen: "Congelado para sempre em Âmbar Digital.",
    enterBid: "Entrar / Dar Lance",
    locked: "Bloqueado",
    frozen: "CONGELADO",
    frozenPct: "Congelado",
    overtime: "PRORROGAÇÃO",
    kingBadge: "Rei",
    immortalBadge: "Imortal",
    advisorBadge: "Conselheiro",
    visit: "Visitar",
    boost: "Impulsionar",
    boosted: "Impulsionado",
    dethroneOne: "Destronar #1",
    throneFrozenForever: "Trono Congelado",
    courtCommoners: "Plebeus da Corte",
    searchPlaceholder: "Buscar...",
    sortTop: "Top",
    sortReign: "Reinado",
    sortNew: "Novos",
    noCommoners: "Nenhum plebeu encontrado",
    tickerDethroned: "destronou",
    tickerBoosted: "recebeu um impulso!",
    tickerJoined: "entrou na corte!",
    modalTitleNew: "Conquiste seu lugar",
    modalTitleBoost: "Impulsionar",
    stepDetails: "Dados do Desafiante",
    stepBoost: "Escolher Impulso",
    stepCheckout: "Pagamento e Envio",
    uploadLogo: "Enviar Logo (PNG/JPG/WebP)",
    fieldTitle: "Título *",
    fieldTagline: "Slogan",
    fieldUrl: "URL do site (https://) *",
    fieldHandle: "@Arroba (Opcional)",
    fieldEmail: "Email (alertas) *",
    selectAmount: "Valor (USD)",
    estRank: "Pos. est.",
    takeOne: "Pegar #1",
    continueBtn: "Continuar",
    checkingBtn: "Verificando...",
    backBtn: "Voltar",
    simulateBidBtn: "Simular Lance (Demo)",
    gatewaySlotTitle: "GATEWAY DE PAGAMENTO (DESCONECTADO)",
  },
  de: {
    heroTitle: "Nimm den Thron.",
    heroSubtitleLive: "Halte #1 bei 1.000.000 $ und friere für immer ein.",
    heroSubtitleFrozen: "Für immer in Digitalem Bernstein eingefroren.",
    enterBid: "Mitmachen / Bieten",
    locked: "Gesperrt",
    frozen: "EINGEFROREN",
    frozenPct: "Eingefroren",
    overtime: "VERLÄNGERUNG",
    kingBadge: "König",
    immortalBadge: "Unsterblich",
    advisorBadge: "Berater",
    visit: "Besuchen",
    boost: "Boosten",
    boosted: "Geboostet",
    dethroneOne: "#1 Entthronen",
    throneFrozenForever: "Thron Eingefroren",
    courtCommoners: "Hof-Bürger",
    searchPlaceholder: "Suchen...",
    sortTop: "Top",
    sortReign: "Amtszeit",
    sortNew: "Neu",
    noCommoners: "Keine Bürger gefunden",
    tickerDethroned: "entthronte",
    tickerBoosted: "wurde geboostet!",
    tickerJoined: "ist beigetreten!",
    modalTitleNew: "Sichere dir deinen Platz",
    modalTitleBoost: "Boosten:",
    stepDetails: "Teilnehmer-Daten",
    stepBoost: "Boost wählen",
    stepCheckout: "Kasse & Start",
    uploadLogo: "Logo hochladen (PNG/JPG/WebP)",
    fieldTitle: "Titel *",
    fieldTagline: "Slogan",
    fieldUrl: "Website-URL (https://) *",
    fieldHandle: "@Handle (Optional)",
    fieldEmail: "E-Mail (für Warnungen) *",
    selectAmount: "Betrag wählen (USD)",
    estRank: "Gesch. Rang",
    takeOne: "#1 holen",
    continueBtn: "Weiter",
    checkingBtn: "Sicherheitsprüfung...",
    backBtn: "Zurück",
    simulateBidBtn: "Gebot simulieren (Demo)",
    gatewaySlotTitle: "ZAHLUNGSANBIETER (NICHT VERBUNDEN)",
  },
  ru: {
    heroTitle: "Займи трон.",
    heroSubtitleLive: "Удержи #1 при $1,000,000, чтобы застыть навечно.",
    heroSubtitleFrozen: "Заморожено навсегда в Цифровом Янтаре.",
    enterBid: "Войти / Ставка",
    locked: "Закрыто",
    frozen: "ЗАМОРОЖЕНО",
    frozenPct: "Заморожено",
    overtime: "ОВЕРТАЙМ",
    kingBadge: "Король",
    immortalBadge: "Бессмертный",
    advisorBadge: "Советник",
    visit: "Открыть",
    boost: "Буст",
    boosted: "Усилен",
    dethroneOne: "Свергнуть #1",
    throneFrozenForever: "Трон Заморожен",
    courtCommoners: "Придворные",
    searchPlaceholder: "Поиск...",
    sortTop: "Топ",
    sortReign: "Правление",
    sortNew: "Новые",
    noCommoners: "Никого не найдено",
    tickerDethroned: "сверг",
    tickerBoosted: "получил буст!",
    tickerJoined: "присоединился!",
    modalTitleNew: "Займи место на Dethrone",
    modalTitleBoost: "Буст",
    stepDetails: "Данные участника",
    stepBoost: "Выбрать буст",
    stepCheckout: "Оплата и запуск",
    uploadLogo: "Загрузить лого (PNG/JPG/WebP)",
    fieldTitle: "Название *",
    fieldTagline: "Слоган",
    fieldUrl: "URL сайта (https://) *",
    fieldHandle: "@Ник (Необязательно)",
    fieldEmail: "Email (для уведомлений) *",
    selectAmount: "Сумма (USD)",
    estRank: "Прогноз",
    takeOne: "Взять #1",
    continueBtn: "Далее",
    checkingBtn: "Проверка...",
    backBtn: "Назад",
    simulateBidBtn: "Симуляция ставки (Демо)",
    gatewaySlotTitle: "ПЛАТЕЖНЫЙ ШЛЮЗ (НЕ ПОДКЛЮЧЕН)",
  },
  zh: {
    heroTitle: "登上王座。",
    heroSubtitleLive: "在总额达到 $1,000,000 时守住 #1 即可永久定格。",
    heroSubtitleFrozen: "已永久封存于数字琥珀中。",
    enterBid: "加入 / 出价",
    locked: "已锁定",
    frozen: "已定格",
    frozenPct: "已定格",
    overtime: "加时赛",
    kingBadge: "国王",
    immortalBadge: "永恒",
    advisorBadge: "顾问",
    visit: "访问",
    boost: "助力",
    boosted: "已助力",
    dethroneOne: "夺取 #1",
    throneFrozenForever: "王座已永久定格",
    courtCommoners: "宫廷平民",
    searchPlaceholder: "搜索...",
    sortTop: "最高",
    sortReign: "在位",
    sortNew: "最新",
    noCommoners: "未找到参与者",
    tickerDethroned: "取代了",
    tickerBoosted: "获得了助力！",
    tickerJoined: "加入了榜单！",
    modalTitleNew: "在 Dethrone 占领席位",
    modalTitleBoost: "助力",
    stepDetails: "参与者信息",
    stepBoost: "选择助力金额",
    stepCheckout: "确认并发布",
    uploadLogo: "上传徽标 (PNG/JPG/WebP)",
    fieldTitle: "名称 *",
    fieldTagline: "标语",
    fieldUrl: "网站链接 (https://) *",
    fieldHandle: "@账号 (可选)",
    fieldEmail: "邮箱 (用于被超越提醒) *",
    selectAmount: "选择金额 (USD)",
    estRank: "预计排名",
    takeOne: "夺取 #1",
    continueBtn: "继续",
    checkingBtn: "安全检查中...",
    backBtn: "返回",
    simulateBidBtn: "模拟出价成功 (演示)",
    gatewaySlotTitle: "支付网关插槽（未连接）",
  },
  ja: {
    heroTitle: "王座を奪え。",
    heroSubtitleLive: "総額 $1,000,000 到達時に #1 を守れば永遠に刻まれる。",
    heroSubtitleFrozen: "デジタル琥珀に永遠に封印されました。",
    enterBid: "参加 / 入札",
    locked: "ロック済み",
    frozen: "封印済み",
    frozenPct: "封印",
    overtime: "延長戦",
    kingBadge: "王様",
    immortalBadge: "不滅",
    advisorBadge: "側近",
    visit: "訪問",
    boost: "ブースト",
    boosted: "ブースト済み",
    dethroneOne: "#1 を奪う",
    throneFrozenForever: "王座は永遠に封印",
    courtCommoners: "宮廷の人々",
    searchPlaceholder: "検索...",
    sortTop: "トップ",
    sortReign: "在位",
    sortNew: "新着",
    noCommoners: "見つかりませんでした",
    tickerDethroned: "が王座を奪取：",
    tickerBoosted: "がブーストされました！",
    tickerJoined: "が参加しました！",
    modalTitleNew: "Dethrone に参加する",
    modalTitleBoost: "ブースト",
    stepDetails: "エントリー情報",
    stepBoost: "金額を選択",
    stepCheckout: "確認して公開",
    uploadLogo: "ロゴをアップロード (PNG/JPG/WebP)",
    fieldTitle: "タイトル *",
    fieldTagline: "タグライン",
    fieldUrl: "サイトURL (https://) *",
    fieldHandle: "@ハンドル (任意)",
    fieldEmail: "メール (王座奪取通知用) *",
    selectAmount: "金額を選択 (USD)",
    estRank: "予想順位",
    takeOne: "#1 を奪う",
    continueBtn: "次へ",
    checkingBtn: "安全性チェック中...",
    backBtn: "戻る",
    simulateBidBtn: "入札をシミュレート (デモ)",
    gatewaySlotTitle: "決済ゲートウェイ（未接続）",
  },
};

const LOCALE_STORAGE_KEY = "dethrone_locale_v1";

interface I18nContextValue {
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
  t: TranslationStrings;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY) as LocaleCode | null;
        if (saved && saved in TRANSLATIONS) {
          setLocaleState(saved);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const setLocale = useCallback((next: LocaleCode) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <I18nContext.Provider
      value={{
        locale,
        setLocale,
        t: TRANSLATIONS[locale],
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: "en",
      setLocale: () => {},
      t: TRANSLATIONS.en,
    };
  }
  return ctx;
}
