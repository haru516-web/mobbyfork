// === 推し活モビー診断（16stan）質問設計・スコアリング・状態管理ロジック V2 ===
// 監査レポート（01.md / 02.md）の指摘事項を反映した本番組み込み用モジュール

// --- API HELPERS ---
async function submitLead(p) {
    try {
        const r = await fetch("/api/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d?.error || "送信失敗");
        return d;
    } catch (e) {
        console.error("[Stan] Lead error:", e);
        throw e;
    }
}

async function submitDiagnosis(p) {
    try {
        const r = await fetch("/api/diagnosis", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d?.error || "保存失敗");
        return d;
    } catch (e) {
        console.error("[Stan] Diag error:", e);
        throw e;
    }
}

// --- AXES DEFINITION (V2: 定義の明確化・一貫性強化) ---
// reverse: false の設問に「当てはまる(1)」ほど left（左極）、reverse: true の設問に「当てはまる(1)」ほど right（右極）に寄る
const AXES = {
    A: {
        key: "A",
        name: "追い方",
        left: "日常派",
        right: "まとめ派",
        leftCode: "こ",
        rightCode: "ま",
        leftDesc: "日々のスキマ時間やリアルタイムでこまめに推しの情報を追うスタイル",
        rightDesc: "休日やイベント・新作期などに自分のペースで一気にまとめて追うスタイル"
    },
    B: {
        key: "B",
        name: "接点",
        left: "現場派",
        right: "在宅派",
        leftCode: "な",
        rightCode: "う",
        leftDesc: "ライブ・舞台・試合・展示会・コラボカフェ・聖地巡礼など現地体験を重視するスタイル",
        rightDesc: "配信・映像・原作・ゲームなど自宅の落ち着いた環境でじっくり味わうスタイル"
    },
    C: {
        key: "C",
        name: "関わり方",
        left: "発信派",
        right: "静観派",
        leftCode: "は",
        rightCode: "し",
        leftDesc: "感想投稿・コメント・布教など、言葉や記録を外へ発信して楽しむスタイル",
        rightDesc: "SNSは見る専門（ROM専）中心で、感想や熱量を自分の中で噛み締めるスタイル"
    },
    D: {
        key: "D",
        name: "焦点",
        left: "単体派",
        right: "周辺派",
        leftCode: "ひ",
        rightCode: "み",
        leftDesc: "推し個人の魅力・活躍・スキルに一点集中して深く追うスタイル",
        rightDesc: "グループ・作品全体、共演者との関係性、制作背景や界隈文化まで広く楽しむスタイル"
    }
};

const AXIS_KEYS = ["A", "B", "C", "D"];

// イントロ画面などで表示するジャンル共通ガイド（2次元・舞台・ソロ推し等の迷い軽減用）
const DIAGNOSIS_INTRO_NOTE = "※ここでの「現場」はライブ・試合だけでなく、舞台・展示会・コラボカフェ・聖地巡礼などリアルに足を運ぶ場全般を指します。ソロ推しの場合、周辺派は「共演者・制作背景・世界観・界隈文化まで楽しむ傾向」としてお答えください。";

// --- QUESTIONS (V2: 全24問 / 各軸6問：順項目3・逆項目3 / 対称重み合計 3.0 vs 3.0) ---
// 全ジャンル対応（アイドル・舞台・アニメ・漫画・ゲーム・VTuber・スポーツ・ソロ推し）
// 旧P0欠陥（A9/A10/B7/B8/C2/C5/C9/C10/D10）および一般同意バイアスを完全解消
const QUESTIONS = [
    // A軸：追い方（日常派 [false] vs まとめ派 [true]） 順計 3.0 / 逆計 3.0
    { id: "A1", axis: "A", text: "推しの新情報や更新が来たら、作業中でもつい手を止めてすぐチェックしてしまう。", reverse: false, weight: 1.2 },
    { id: "A2", axis: "A", text: "通勤・通学中や寝る前など、毎日の決まったスキマ時間に推しを追うルーティンがある。", reverse: false, weight: 1.0 },
    { id: "A3", axis: "A", text: "1日まったく推しの情報を見ない日があると、少しそわそわしたり物足りなく感じる。", reverse: false, weight: 0.8 },
    { id: "A4", axis: "A", text: "配信・放送・新作更新などは、リアルタイムよりアーカイブや後追いで自分のタイミングで消化することが多い。", reverse: true, weight: 1.2 },
    { id: "A5", axis: "A", text: "平日はあまり推しに触れず、休日やイベント・新作の時期に一気にまとめて追うことが多い。", reverse: true, weight: 1.0 },
    { id: "A6", axis: "A", text: "追えていない情報や過去作が溜まっていても、あとで時間がある時にまとめて見ればいいと思える。", reverse: true, weight: 0.8 },

    // B軸：接点（現場派 [false] vs 在宅派 [true]） 順計 3.0 / 逆計 3.0
    { id: "B1", axis: "B", text: "交通費やスケジュールをやりくりしてでも、ライブ・舞台・試合・展示・コラボなどの現地に足を運びたい。", reverse: false, weight: 1.2 },
    { id: "B2", axis: "B", text: "画面越しで見るより、会場や聖地など「その場」に身を置いた瞬間に一番テンションが上がる。", reverse: false, weight: 1.0 },
    { id: "B3", axis: "B", text: "推し活では、自宅の快適さよりも現地ならではの臨場感や体験そのものを優先したい。", reverse: false, weight: 0.8 },
    { id: "B4", axis: "B", text: "移動や人混み、待ち時間の負担を考えると、現地に行くより家で映像・配信・作品を楽しむ方を選びがちだ。", reverse: true, weight: 1.2 },
    { id: "B5", axis: "B", text: "現地イベントの熱気よりも、自宅で一時停止や見返しをしながらじっくり味わえる方が満たされる。", reverse: true, weight: 1.0 },
    { id: "B6", axis: "B", text: "直接現場に行かなくても、配信・映像・原作・ゲームなどの在宅コンテンツだけで十分満足できる。", reverse: true, weight: 0.8 },

    // C軸：関わり方（発信派 [false] vs 静観派 [true]） 順計 3.0 / 逆計 3.0
    { id: "C1", axis: "C", text: "推し活の感想やときめいた瞬間は、SNS投稿や友達への連絡など、すぐ誰かに共有したくなる。", reverse: false, weight: 1.2 },
    { id: "C2", axis: "C", text: "推しの投稿や作品に対して、いいねだけでなく自分の感想やコメントも積極的に書き込む方だ。", reverse: false, weight: 1.0 },
    { id: "C3", axis: "C", text: "推し活の記録や布教は、SNSやブログなど「人の目に見える形」で残すことが多い。", reverse: false, weight: 0.8 },
    { id: "C4", axis: "C", text: "SNSは推しの情報収集や他のファンの投稿を見る専門（ROM専）として使うことが多い。", reverse: true, weight: 1.2 },
    { id: "C5", axis: "C", text: "推しの感想をわざわざ言語化して外に出さなくても、自分の中で噛み締めるだけで十分満たされる。", reverse: true, weight: 1.0 },
    { id: "C6", axis: "C", text: "同じ界隈のファン同士の盛り上がりには、輪に入って話すより少し離れた場所から眺める方が心地いい。", reverse: true, weight: 0.8 },

    // D軸：焦点（単体派 [false] vs 周辺派 [true]） 順計 3.0 / 逆計 3.0
    { id: "D1", axis: "D", text: "グループや作品全体よりも、正直なところ「推し本人」に関する情報だけ追えれば満足だ。", reverse: false, weight: 1.2 },
    { id: "D2", axis: "D", text: "公式の企画やコンテンツでも、推しの出番や関わりが少ないとあまり見る気にならない。", reverse: false, weight: 1.0 },
    { id: "D3", axis: "D", text: "周囲との関係性や界隈ネタを広げるより、推し個人の魅力・表情・スキルをひたすら深掘りしたい。", reverse: false, weight: 0.8 },
    { id: "D4", axis: "D", text: "推しが出演・登場していない回やパートであっても、グループ・作品・界隈全体の動きなら楽しくチェックできる。", reverse: true, weight: 1.2 },
    { id: "D5", axis: "D", text: "推し単体だけでなく、共演者・仲間・ライバルとの関係性や掛け合いも含めて味わう方が楽しい。", reverse: true, weight: 1.0 },
    { id: "D6", axis: "D", text: "推しの周辺文化（制作背景・歴史・用語・界隈ネタなど）を知るほど、推し活が面白くなる。", reverse: true, weight: 0.8 }
];

// --- STORAGE, LABELS, STATE (V2) ---
const STORAGE_KEY = "stan_char_diag_v2";
const LEGACY_STORAGE_KEY = "stan_char_diag_v1";
const LOCAL_STORAGE_TTL_MS = 24 * 60 * 60 * 1000; // 24時間
const PAGE_SIZE = 4; // 24問 = 4問 × 6ページ（各ページにA/B/C/Dの4軸が1問ずつ）

const BALANCED_MARGIN = 5;       // 45%〜55%をバランス域（接戦軸）とみなす
const SUBTYPE_MARGIN = 10;       // 最も境界に近い軸が40%〜60%以内なら次点タイプを提示
const MIN_ANSWERS_PER_AXIS = 4;  // 各軸6問中の未回答ガード閾値

const AGE_OPTIONS = [
    "16歳未満", "16歳", "17歳", "18歳", "19歳", "20歳", "21歳",
    "22歳", "23歳", "24歳", "25歳", "26歳", "27歳", "28歳", "29歳以上"
];
const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbzu8ZWwvtKHWIwqnjqlKkdbPTWN1o7oSxpsBZ-Crdv6zlmCbSeWFlMDZ3sjU9SgCsFOgQ/exec";

const state = {
    step: "intro",
    page: 0,
    answers: {},
    questionOrder: null,
    profile: { name: "", email: "", age: "" },
    sentToSheet: false,
    consent: false,
    lineLoginPending: false,
    useWebLogin: false,
    lineSession: "",
    awaitingLine: false
};

let gateAgeOutsideHandler = null;

// 7段階尺度ラベル（序列の曖昧さを解消）
const ANS_LABEL = {
    1: "とても当てはまる",
    2: "当てはまる",
    3: "やや当てはまる",
    4: "どちらともいえない",
    5: "あまり当てはまらない",
    6: "当てはまらない",
    7: "全く当てはまらない"
};

const SNS_IMAGE_PATHS = {
    "こうしひ": "img/sns/こうしひ.webp",
    "こうしみ": "img/sns/こうしみ.webp",
    "こうはひ": "img/sns/こうはひ.webp",
    "こうはみ": "img/sns/こうはみ.webp",
    "こなしひ": "img/sns/こなしひ.webp",
    "こなしみ": "img/sns/こなしみ.webp",
    "こなはひ": "img/sns/こなはひ.webp",
    "こなはみ": "img/sns/こなはみ.webp",
    "まうしひ": "img/sns/まうしひ.webp",
    "まうしみ": "img/sns/まうしみ.webp",
    "まうはひ": "img/sns/まうはひ.webp",
    "まうはみ": "img/sns/まうはみ.webp",
    "まなしひ": "img/sns/まなしひ.webp",
    "まなしみ": "img/sns/まなしみ.webp",
    "まなはひ": "img/sns/まなはひ.webp",
    "まなはみ": "img/sns/まなはみ.webp"
};

function shuffleArray(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * 層化シャッフル（Stratified Shuffle）
 * 各ページ（4問）に必ず A/B/C/D の4軸が1問ずつ含まれるよう配置し、
 * 各軸内の出題順と各ページ内の並び順をシャッフルする（24問＝4問×6ページ）。
 */
function getQuestionOrder() {
    const buckets = { A: [], B: [], C: [], D: [] };
    QUESTIONS.forEach((q, idx) => {
        if (buckets[q.axis]) buckets[q.axis].push(idx);
    });
    AXIS_KEYS.forEach(k => shuffleArray(buckets[k]));

    const numPages = Math.max(...AXIS_KEYS.map(k => buckets[k].length));
    const order = [];
    for (let p = 0; p < numPages; p++) {
        const pageItems = [];
        AXIS_KEYS.forEach(k => {
            if (p < buckets[k].length) pageItems.push(buckets[k][p]);
        });
        shuffleArray(pageItems);
        order.push(...pageItems);
    }
    return order;
}

function isValidQuestionOrder(order) {
    if (!Array.isArray(order) || order.length !== QUESTIONS.length) return false;
    const seen = new Set();
    for (let i = 0; i < order.length; i++) {
        const idx = order[i];
        if (!Number.isInteger(idx) || idx < 0 || idx >= QUESTIONS.length || seen.has(idx)) {
            return false;
        }
        seen.add(idx);
    }
    return true;
}

function normalizeAgeValue(age) {
    const normalized = (age || "").trim();
    if (!normalized) return "";
    const legacyMap = {
        "~14": "16歳未満",
        "15-17": "17歳",
        "18-19": "19歳",
        "20-24": "24歳",
        "25-29": "29歳以上",
        "30-39": "29歳以上",
        "40+": "29歳以上"
    };
    if (legacyMap[normalized]) return legacyMap[normalized];
    if (AGE_OPTIONS.includes(normalized)) return normalized;
    if (/^\d+$/.test(normalized)) return `${normalized}歳`;
    if (/^\d+以上$/.test(normalized)) return normalized.replace("以上", "歳以上");
    return normalized;
}

/**
 * sessionStorage と localStorage（TTL: 24時間）の双方に状態を保存する。
 * 片方のストレージが利用不可でも他方の保存を継続する。
 */
function saveState() {
    state.savedAt = Date.now();
    const serialized = JSON.stringify(state);
    try {
        sessionStorage.setItem(STORAGE_KEY, serialized);
    } catch {
        /* Keep in-memory answers usable while this tab stays open. */
    }
    try {
        const envelope = {
            savedAt: Date.now(),
            data: state
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    } catch {
        /* Ignore localStorage quota/privacy errors. */
    }
}

/**
 * sessionStorage を優先し、無ければ localStorage（TTL: 24時間以内）から復元する。
 * 期限切れデータや設問数不整合の questionOrder は安全に破棄する。
 */
function loadState() {
    try {
        const sessionRaw = sessionStorage.getItem(STORAGE_KEY);
        if (sessionRaw) {
            const parsed = JSON.parse(sessionRaw);
            if (parsed && Date.now() - parsed.savedAt <= LOCAL_STORAGE_TTL_MS) {
                Object.assign(state, parsed);
            } else {
                sessionStorage.removeItem(STORAGE_KEY);
            }
        } else {
            const localRaw = localStorage.getItem(STORAGE_KEY);
            if (localRaw) {
                const parsed = JSON.parse(localRaw);
                let restored = null;
                if (parsed && typeof parsed === "object" && "savedAt" in parsed && "data" in parsed) {
                    const isExpired = typeof parsed.savedAt !== "number" || (Date.now() - parsed.savedAt) > LOCAL_STORAGE_TTL_MS;
                    if (isExpired) {
                        localStorage.removeItem(STORAGE_KEY);
                    } else if (parsed.data && typeof parsed.data === "object") {
                        restored = parsed.data;
                    }
                } else if (parsed && Date.now() - parsed.savedAt <= LOCAL_STORAGE_TTL_MS) {
                    restored = parsed;
                }

                if (restored) {
                    restored.lineSession = "";
                    restored.awaitingLine = false;
                    restored.consent = false;
                    if (restored.step === "result") restored.step = "gate";
                    Object.assign(state, restored);
                }
            }
        }
    } catch {
        /* Fall back to default state on corrupted storage data. */
    }

    // V2設問IDのみに回答をサニタイズし、不整合な出題順・ページ番号を補正
    const validIds = new Set(QUESTIONS.map(q => q.id));
    const cleanAnswers = {};
    if (state.answers && typeof state.answers === "object") {
        Object.keys(state.answers).forEach(id => {
            const v = state.answers[id];
            if (validIds.has(id) && Number.isInteger(v) && v >= 1 && v <= 7) {
                cleanAnswers[id] = v;
            }
        });
    }
    state.answers = cleanAnswers;

    if (!isValidQuestionOrder(state.questionOrder)) {
        state.questionOrder = null;
    }

    const maxPage = Math.max(0, Math.ceil(QUESTIONS.length / PAGE_SIZE) - 1);
    if (!Number.isInteger(state.page) || state.page < 0 || state.page > maxPage) {
        state.page = 0;
    }

    state.profile = {
        name: state.profile?.name || "",
        email: state.profile?.email || "",
        age: normalizeAgeValue(state.profile?.age || "")
    };
}

/**
 * 診断状態を完全初期化し、sessionStorage / localStorage の双方をクリアする。
 */
function resetState() {
    if (typeof generation !== "undefined") {
        generation++;
    }
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { }
    try { localStorage.removeItem(STORAGE_KEY); } catch { }
    try { localStorage.removeItem(LEGACY_STORAGE_KEY); } catch { }

    state.step = "intro";
    state.page = 0;
    state.answers = {};
    state.questionOrder = null;
    state.profile = { name: "", email: "", age: "" };
    state.sentToSheet = false;
    state.consent = false;
    state.lineLoginPending = false;
    state.useWebLogin = false;
    state.lineSession = "";
    state.awaitingLine = false;
    saveState();
}

// --- SCORING LOGIC: computeResult V2 ---
if (typeof window !== "undefined") {
    window.addEventListener("focus", () => {
        if (typeof resumeLine === "function") resumeLine();
    });
}

/**
 * 診断結果算出 V2
 * 1. 対称重み付け＋順逆分離平均（未回答混入時の片側バイアスを数学的に解消）
 * 2. 厳密50%時の極端度（4からの偏差の符号付き二乗和）→決定的パリティによる公平なタイブレーク
 * 3. 45%〜55%の接戦軸を検出する balancedAxes と、境界最近接の次点タイプ subCode を算出
 * 4. leftPct = 100 - Math.round(pct) により表示パーセンテージの合計100%を常時保証
 *
 * @returns {{
 *   code: string,
 *   pcts: Record<"A"|"B"|"C"|"D", number>,
 *   displayPcts: Record<"A"|"B"|"C"|"D", { left: number, right: number }>,
 *   balancedAxes: Array<"A"|"B"|"C"|"D">,
 *   subCode: string | null,
 *   incompleteAxes: Array<"A"|"B"|"C"|"D">
 * }}
 */
function computeResult() {
    const fwdSum = { A: 0, B: 0, C: 0, D: 0 };
    const fwdW = { A: 0, B: 0, C: 0, D: 0 };
    const revSum = { A: 0, B: 0, C: 0, D: 0 };
    const revW = { A: 0, B: 0, C: 0, D: 0 };
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    // 極端度タイブレーク用：4からの偏差の符号付き二乗和（負＝左極への強い共感、正＝右極への強い共感）
    const extremity = { A: 0, B: 0, C: 0, D: 0 };

    let answerHash = 0;
    QUESTIONS.forEach((q, idx) => {
        const v = state.answers[q.id];
        if (v == null || v < 1 || v > 7) return;
        const w = typeof q.weight === "number" ? q.weight : 1.0;
        const s = q.reverse ? 8 - v : v;

        if (q.reverse) {
            revSum[q.axis] += s * w;
            revW[q.axis] += w;
        } else {
            fwdSum[q.axis] += s * w;
            fwdW[q.axis] += w;
        }
        counts[q.axis]++;

        const diff = s - 4;
        extremity[q.axis] += w * diff * Math.abs(diff);
        answerHash += (idx + 1) * v;
    });

    let code = "";
    const pcts = {};
    const displayPcts = {};
    const balancedAxes = [];
    const incompleteAxes = [];
    const axisMargins = [];

    AXIS_KEYS.forEach((k, axisIdx) => {
        if (counts[k] < MIN_ANSWERS_PER_AXIS) {
            incompleteAxes.push(k);
        }

        // 順項目・逆項目の加重平均を独立計算してから統合（未回答混入時の偏り防止）
        let avg = 4;
        if (fwdW[k] > 0 && revW[k] > 0) {
            avg = ((fwdSum[k] / fwdW[k]) + (revSum[k] / revW[k])) / 2;
        } else if (fwdW[k] > 0) {
            avg = fwdSum[k] / fwdW[k];
        } else if (revW[k] > 0) {
            avg = revSum[k] / revW[k];
        }

        const pct = Number((((avg - 1) / 6) * 100).toFixed(10));
        pcts[k] = pct;

        // 100%保証丸め（101%丸めバグを根本解消）
        const rightPct = Math.round(pct);
        const leftPct = 100 - rightPct;
        displayPcts[k] = { left: leftPct, right: rightPct };

        const margin = Math.abs(pct - 50);
        axisMargins.push({ axis: k, margin });
        if (margin <= BALANCED_MARGIN) {
            balancedAxes.push(k);
        }

        // 50%境界の判定：左派固定（pct <= 50）を廃止し、極端度 -> 決定的パリティで公平にタイブレーク
        let isLeft;
        if (Math.abs(pct - 50) < 1e-9) {
            if (Math.abs(extremity[k]) > 1e-9) {
                isLeft = extremity[k] < 0;
            } else {
                isLeft = ((answerHash + axisIdx) % 2) === 0;
            }
        } else {
            isLeft = pct < 50;
        }

        code += isLeft ? AXES[k].leftCode : AXES[k].rightCode;
    });

    // 境界最近接の1軸を反転させた次点タイプ（subCode）を算出
    const closest = [...axisMargins].sort((a, b) => a.margin - b.margin)[0];
    let subCode = null;
    if (closest && closest.margin <= SUBTYPE_MARGIN) {
        const idx = AXIS_KEYS.indexOf(closest.axis);
        const curChar = code[idx];
        const altChar = curChar === AXES[closest.axis].leftCode
            ? AXES[closest.axis].rightCode
            : AXES[closest.axis].leftCode;
        subCode = code.slice(0, idx) + altChar + code.slice(idx + 1);
    }

    return {
        code,
        pcts,
        displayPcts,
        balancedAxes,
        subCode,
        incompleteAxes
    };
}
