// 16stan 専用。4軸のタイプ判定と独立した、推し活の熱中ぶりを楽しむためのスコア。
const StanMeter = (() => {
    const lines = {
        "こなはひ": "双眼鏡の中、今日も推ししかいない。",
        "こなはみ": "全員の見せ場を語ってたら、終電だった。",
        "こなしひ": "ひとり参戦、心の中は大歓声。",
        "こなしみ": "帰り道まで、脳内アンコール中。",
        "こうはひ": "推しの通知だけ、反射神経が違う。",
        "こうはみ": "布教のつもりが、相関図まで描いてた。",
        "こうしひ": "朝のルーティン、まず推しの顔。",
        "こうしみ": "あの名場面、何分何秒か言えます。",
        "まなはひ": "推しに会う日のために、有休を守ってる。",
        "まなはみ": "「一言で言うと」から始まる長文レポ。",
        "まなしひ": "たった一瞬の目線で、しばらく生きていける。",
        "まなしみ": "初期の映像と見比べて、また泣いてる。",
        "まうはひ": "一気見のあと、感想が一気にあふれる。",
        "まうはみ": "週末、気づいたら制作陣のインタビューまで。",
        "まうしひ": "巻き戻したのは、推しのまばたき。",
        "まうしみ": "推しを追ってたはずが、箱ごと好きになった。"
    };

    // 1 = とても当てはまる。日常の反応と、4つの楽しみ方を0〜6点で評価。
    // ペアは強い方を採用。現場・在宅など、どちらのスタイルでも満点になる。
    const factors = [
        { ids: ["A1"], weight: 3 },
        { ids: ["A3"], weight: 4 },
        { ids: ["A6"], weight: 2, reverse: true },
        { ids: ["A2", "A5"], weight: 2 },
        { ids: ["B1", "B5"], weight: 2 },
        { ids: ["C1", "C5"], weight: 2 },
        { ids: ["D3", "D6"], weight: 2 }
    ];
    const maximum = factors.reduce((sum, f) => sum + 6 * f.weight, 0);
    const percent = value => Math.round(100 * value / maximum);

    // 各選択肢を等確率とした理論分布。11問は重複せず、残り13問は分子・分母で相殺。
    // n問の最大値が x になる場合の数は (x+1)^n - x^n。整数のまま畳み込む。
    function histogram() {
        let counts = [1];
        for (const { ids, weight } of factors) {
            const next = Array(counts.length + 6 * weight).fill(0);
            counts.forEach((count, sum) => {
                for (let x = 0; x <= 6; x++) {
                    next[sum + x * weight] += count * ((x + 1) ** ids.length - x ** ids.length);
                }
            });
            counts = next;
        }
        const bins = Array(101).fill(0);
        counts.forEach((count, value) => { bins[percent(value)] += count; });
        return bins;
    }
    const bins = histogram();
    const total = bins.reduce((a, b) => a + b, 0);

    function describe(code, score) {
        if (!Object.hasOwn(lines, code) || !Number.isInteger(score) || !bins[score]) return null;
        const top = Math.ceil(100 * bins.slice(score).reduce((a, b) => a + b, 0) / total);
        const same = 100 * bins[score] / total;
        const comparison = top <= 5
            ? "全回答パターンで上位" + top + "%"
            : "全回答パターンで同じ点数は" + (same < 1 ? "1%未満" : "約" + same.toFixed(1) + "%");
        return { score, comparison, line: lines[code] };
    }

    function measure(code, answers) {
        let value = 0;
        for (const { ids, weight, reverse } of factors) {
            const values = ids.map(id => Number(answers[id]));
            if (!values.every(v => Number.isInteger(v) && v >= 1 && v <= 7)) return null;
            value += weight * Math.max(...values.map(v => reverse ? v - 1 : 7 - v));
        }
        return describe(code, percent(value));
    }
    return { measure, describe };
})();
