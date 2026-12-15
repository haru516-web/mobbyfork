/* Optional companion for the existing diagnosis screens. The quizzes own all answers and scoring. */
window.MobbyQuiz = (() => {
    'use strict';

    const chapters = {
        school: ['朝の教室','朝の会','一時間目','休み時間','お昼休み','午後の授業','放課後','夕暮れの教室'],
        love: ['月が出るころ','おやすみ前','通知の灯り','真夜中の部屋','ひみつの時間','夢の入り口','星降る夜','夜明けの空'],
        romance: ['花の小道','春の木漏れ日','風にのる花びら','午後の庭','夕暮れのバラ','帰り道','一番星','星空の約束'],
        night: ['開店準備','ネオンの街','乾杯の合図','きらめく街','夜のショー','光のステージ','ラストソング','朝焼けの街']
    };
    const agree = ['とてもそう思う','そう思う','ややそう思う','どちらでもない','あまりそう思わない','そう思わない','全くそう思わない'];
    const fits = ['とても当てはまる','当てはまる','やや当てはまる','どちらでもない','あまり当てはまらない','当てはまらない','全く当てはまらない'];
    const unlocks = [1, 10, 20, 30];
    const rewards = {
        school: ['旗かざり','紙飛行機'],
        love: ['ライト','ハート'],
        romance: ['ハート','花びら'],
        night: ['ライト','宝石']
    };
    const compactKey = 'mobby-quiz-mini';
    const choices = '.likert-btn, [data-love-answer]';
    const nextPage = '#btnNext, [data-love-page-next]';

    function makeStage(theme, preview) {
        const stage = document.createElement('div');
        stage.className = 'mq-stage';
        stage.innerHTML = `
            <div class="mq-diorama">
                ${MobbyQuizSets.scene(theme)}
                <button type="button" class="mq-play" aria-label="モビーをタップして遊ぶ。左右にスワイプか矢印キーで回転"></button>
            </div>
            ${preview ? '<p class="mq-tip">答えに合わせてモビーの小物が増えるよ</p>' : `
            <div class="mq-caption">
                <div class="mq-chapter"><b></b><span></span></div>
                <button type="button" class="mq-toggle" aria-expanded="true">ミニ</button>
            </div>
            <div class="mq-meter">
                <span class="mq-count"></span>
                <div class="mq-track" role="progressbar" aria-label="回答した問題数" aria-valuemin="0"><i></i></div>
                <span class="mq-percent"></span>
            </div>
            <span role="status" class="mq-sr"></span>`}`;
        return stage;
    }

    function bindToy(button, state, view) {
        let drag;
        const turn = angle => {
            state.yaw = Math.max(-1.42, Math.min(1.42, angle));
            view.request();
        };
        button.addEventListener('pointerdown', e => {
            if (!e.isPrimary || e.button !== 0) return;
            drag = { x: e.clientX, start: state.yaw, moved: false, id: e.pointerId };
            button.setPointerCapture?.(e.pointerId);
        });
        button.addEventListener('pointermove', e => {
            if (!drag || e.pointerId !== drag.id || !button.hasPointerCapture?.(e.pointerId)) return;
            const dx = e.clientX - drag.x;
            if (Math.abs(dx) > 5) drag.moved = true;
            if (drag.moved) turn(drag.start + dx * 4.6 / button.offsetWidth);
        });
        button.addEventListener('keydown', e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            turn(state.yaw + (e.key === 'ArrowLeft' ? -.32 : .32));
        });
        button.addEventListener('click', e => {
            if (e.detail && drag?.moved) return;
            state.yaw = 0;
            state.energy = state.energy === 3 ? 1 : 3;
            state.reacted = performance.now();
            view.request();
            cheer(button.parentNode, false);
        });
    }

    // Finite, local effects only. Avoid a second animation loop or any work while minimized.
    function cheer(box, milestone) {
        if (StanToy.reduced() || !box.offsetHeight || !box.animate) return;
        const n = StanToy.eco() ? 3 : milestone ? 18 : 6;
        const {clientWidth: width, clientHeight: height} = box;
        for (let i = 0; i < n; ++i) {
            const star = document.createElement('i');
            star.className = 'mq-glint';
            const theta = 2 * Math.PI * i / n;
            const x = Math.cos(theta) * width * .39;
            const y = Math.sin(theta) * height * .38;
            box.append(star);
            const animation = star.animate([
                { transform:'scale(.4)', opacity:0 },
                { transform:`translate(${x * .8}px, ${y * .8}px) scale(1.15) rotate(45deg)`, opacity:1, offset:.55 },
                { transform:`translate(${x}px, ${y}px) scale(.4) rotate(110deg)`, opacity:0 }
            ], { duration:milestone ? 880 : 580, delay:(i % 3) * 43, easing:'ease-out' });
            animation.onfinish = () => star.remove();
        }
    }

    // Connect a tap to the toy without covering the next choice or intercepting touches.
    function sendStar(button, stage) {
        if (StanToy.eco() || !button.animate || stage.classList.contains('mq-mini')) return;
        const origin = button.getBoundingClientRect();
        const dest = stage.querySelector('.mq-diorama').getBoundingClientRect();
        const x = origin.left + origin.width / 2;
        const y = origin.top + origin.height / 2;
        if (y > innerHeight || y < dest.bottom) return;
        const dx = dest.left + dest.width / 2 - x;
        const dy = dest.top + dest.height / 2 - y;
        const dot = document.createElement('i');
        dot.className = 'mq-shooting-star';
        Object.assign(dot.style,{left:x + 'px', top:y + 'px', color:getComputedStyle(button.closest('label') || button).color});
        document.body.append(dot);
        const fly = dot.animate([
            {transform:'scale(.5)'},
            {transform:`translate(${dx * .27}px,${dy * .57}px) scale(1.15) rotate(90deg)`},
            {transform:`translate(${dx}px,${dy}px) scale(.2) rotate(180deg)`, opacity:.3}
        ], {duration:330,easing:'ease-in'});
        fly.oncancel = fly.onfinish = () => dot.remove();
        return fly;
    }

    function prepareCard(card, theme) {
        const title = card.querySelector('.qText,h3');
        const counter = card.querySelector('.kicker,.love-question__count');
        const options = [...card.querySelectorAll(choices)];
        const label = document.createElement('span');
        label.className = 'mq-choice';
        const number = counter.textContent.trim();
        title.id = 'mq-' + number;
        card.setAttribute('role','group');
        card.setAttribute('aria-labelledby',title.id);
        card.tabIndex = -1;
        counter.append(label);
        options.forEach((el, i) => {
            const text = el.closest('label')?.title || (theme === 'love' ? fits : agree)[i];
            el.setAttribute('aria-label',text);
            el.closest('label')?.setAttribute('data-i',i + 1);
        });
        function refresh() {
            const selected = options.find(el => el.checked || el.classList.contains('selected'));
            for (const el of options) if (el.tagName === 'BUTTON') {
                el.setAttribute('aria-pressed', String(el === selected));
            }
            label.textContent = selected ? selected.getAttribute('aria-label') : '';
            card.classList.toggle('mq-done', !!selected);
            card.classList.remove('mq-missing');
        }
        refresh();
        return { card, number, refresh };
    }

    function reveal(stage, target, force) {
        const {top, bottom} = target.getBoundingClientRect();
        const edge = stage.offsetHeight + parseFloat(getComputedStyle(stage).top) + 14;
        if (!force && bottom <= innerHeight - 16 && top >= edge - 4) return;
        const space = Math.max(0, (innerHeight - edge - target.offsetHeight) * .24);
        window.scrollBy({top: top - edge - space, behavior: StanToy.reduced() ? 'instant' : 'smooth'});
    }

    function setScene(stage, theme, level, count) {
        const [top, bottom] = MobbyQuizSets.palettes[theme][level];
        stage.style.setProperty('--mq-sky', '#' + top);
        stage.style.setProperty('--mq-horizon', '#' + bottom);
        stage.classList.toggle('mq-decorated', count >= 5);
        stage.classList.toggle('mq-starry', count >= 15);
        stage.classList.toggle('mq-special-on', count >= 25);
        stage.classList.toggle('mq-finale', count >= 40);
        if (theme === 'school') {
            const hours = [8, 8.5, 9, 10, 12, 13, 15, 17];
            stage.querySelector('.mq-hour').setAttribute('transform',`rotate(${hours[level] * 30} 360 27)`);
            stage.querySelector('.mq-minute').setAttribute('transform',`rotate(${hours[level] % 1 * 360} 360 27)`);
            stage.style.setProperty('--mq-dusk', String(Math.max(0, level - 3) * .064));
        }
    }

    function runQuiz(panel, theme, stage, read, initial, kit, state, view) {
        const cards = [...panel.querySelectorAll('.qCard,.love-question')].map(el => prepareCard(el, theme));
        const next = panel.querySelector(nextPage);
        const message = stage.querySelector('.mq-chapter span');
        const countText = stage.querySelector('.mq-count');
        const track = stage.querySelector('.mq-track');
        const percent = stage.querySelector('.mq-percent');
        const live = stage.querySelector('.mq-sr');
        const total = initial.questions.length;
        const page = Number(initial.page);
        const size = initial.pageSize;
        const pageCount = Math.ceil(total / size);
        const toggle = stage.querySelector('.mq-toggle');
        const stageName = chapters[theme][page];
        const goals = {5:rewards[theme][0], 15:'星空', 25:rewards[theme][1], 35:'星の輪'};
        let autoScroll, clearMessage, flight;
        stage.querySelector('.mq-chapter b').textContent = `${page + 1}/${pageCount}　${stageName}`;
        track.setAttribute('aria-valuemax', total);
        function compact(mini) {
            stage.classList.toggle('mq-mini',mini);
            toggle.textContent = mini ? '広げる' : 'ミニ';
            toggle.setAttribute('aria-expanded',String(!mini));
            if (!mini) view.refresh();
        }
        try { compact(sessionStorage.getItem(compactKey) === '1'); } catch {}
        toggle.addEventListener('click', () => {
            clearTimeout(autoScroll);
            const mini = !stage.classList.contains('mq-mini');
            compact(mini);
            try { sessionStorage.setItem(compactKey,mini ? '1' : '0'); } catch {}
        });

        function firstMissing() {
            return cards.find(x => !x.card.classList.contains('mq-done'));
        }
        function hint() {
            if (!firstMissing()) return page === pageCount - 1 ? '完成！ 結果へ' : '5問クリア！';
            if (state.count === 0) return 'タップしてみてね';
            const goal = Math.ceil((state.count + 1) / size) * size;
            const gift = goal === total ? '完成！' : goals[goal] || '新しい小物';
            return `あと${goal - state.count}問で${gift}`;
        }
        function say(text) {
            clearTimeout(clearMessage);
            message.textContent = text || hint();
            live.textContent = `${state.count}問回答。${message.textContent}`;
            if (text) clearMessage = setTimeout(() => {message.textContent = hint();}, 2400);
        }
        function update(data, value) {
            const {questions, answers, sides} = data;
            const answered = questions.filter(q => answers[q.id]);
            const axes = [...new Set(answered.map(q => q.axis))];
            const previous = state.count;
            state.count = answered.length;
            const progress = state.count / total * 100;
            track.setAttribute('aria-valuenow', state.count);
            track.firstElementChild.style.width = progress + '%';
            countText.textContent = `${state.count} / ${total} 問`;
            percent.textContent = Math.round(progress) + '%';
            setScene(stage, theme, page, state.count);
            const now = performance.now();
            let changed = '';
            state.slots = axes.slice(0, unlocks.filter(n => state.count >= n).length).map((axis, i) => {
                const id = kit.lookup(axis, sides[axis]);
                if (id === state.slots[i]?.id) return state.slots[i];
                changed = kit.names[id];
                return {id, since: value ? now : -5000};
            });
            if (value) {
                state.energy = Math.abs(value - 4);
                state.reacted = now;
                const milestone = state.count > previous && state.count % size === 0;
                if (state.count === total && milestone) state.completed = now;
                cheer(stage.querySelector('.mq-diorama'), milestone);
                const discovery = (milestone && goals[state.count]) || changed;
                say(state.count < total && discovery ? discovery + 'が登場！' : '');
            } else say();
            view.request();
        }
        update(initial);
        panel.addEventListener(theme === 'romance' ? 'change' : 'click', event => {
            const button = event.target.closest(choices);
            if (!button) return;
            const current = cards.find(x => x.card.contains(button));
            if (!current) return;
            const editing = current.card.classList.contains('mq-done');
            flight?.cancel();
            flight = sendStar(button,stage);
            current.refresh();
            update(read(), Number(button.dataset.val || button.value));
            clearTimeout(autoScroll);
            // Leave revisions and keyboard navigation under the reader's control.
            if (editing || (event.detail === 0 && button.matches(':focus-visible'))) return;
            const target = cards.slice(cards.indexOf(current) + 1).find(x => !x.card.classList.contains('mq-done')) || firstMissing();
            autoScroll = setTimeout(() => {
                if (stage.offsetHeight) reveal(stage, target?.card || next, false);
            }, 155);
        });
        panel.addEventListener('click', event => {
            if (!event.target.closest(nextPage)) return;
            const missing = firstMissing();
            if (!missing) return;
            event.preventDefault();
            event.stopPropagation();
            clearTimeout(autoScroll);
            missing.card.classList.add('mq-missing');
            missing.card.focus({preventScroll:true});
            reveal(stage, missing.card, true);
            say(missing.number + ' を選んでね');
        }, true);
        window.scrollTo({top:0,behavior:'instant'});
        return () => {
            flight?.cancel();
            clearTimeout(autoScroll);
            clearTimeout(clearMessage);
        };
    }

    function connect(root, theme, read) {
        if (!root || !window.MobbyQuizToys || !window.MobbyQuizSets || !window.StanToy) return;
        let active, view, cleanup, kit, girl;
        function reset() {
            cleanup?.();
            view?.dispose();
            cleanup = view = null;
            document.body.removeAttribute('data-mq');
            document.body.classList.remove('mq-playing');
        }
        function sync() {
            const quiz = root.querySelector('.progress-wrap, .love-progress')?.parentElement;
            const intro = root.querySelector('#btnStart, [data-love-diagnosis-start]')?.closest('.panel,.love-diagnosis--intro');
            const panel = quiz || intro;
            if (active === panel) return;
            reset();
            active = panel;
            if (!panel) return;
            const preview = !quiz;
            const stage = makeStage(theme, preview);
            try {
                const data = quiz && read();
                const female = !!data?.female;
                if (!kit || girl !== female) {
                    girl = female;
                    kit = MobbyQuizToys.create(theme, girl);
                }
                const state = {
                    preview, yaw:0, energy:0, reacted:-5000, completed:-5000, phase:performance.now(), count:0,
                    slots:preview ? [...'ABCD'].map((axis,i) => ({id:kit.lookup(axis, i % 2 ? 'R' : 'L'),since:-5000})) : []
                };
                document.body.dataset.mq = theme;
                document.body.classList.toggle('mq-playing',!!quiz);
                panel.classList.add(preview ? 'mq-intro' : 'mq-quiz');
                if (preview) {
                    setScene(stage,theme,0,5);
                    panel.querySelector('.big,.love-diagnosis__hero').after(stage);
                } else panel.prepend(stage);
                const play = stage.querySelector('.mq-play');
                view = StanToy.mount(play, 'quiz-' + theme + (girl ? '-girl' : ''),
                    (t,ratio,lite,cpu) => kit.render(t,ratio,lite,cpu,state));
                bindToy(play,state,view);
                if (quiz) cleanup = runQuiz(panel,theme,stage,read,data,kit,state,view);
            } catch (error) {
                reset();
                panel.classList.remove('mq-intro','mq-quiz');
                stage.remove();
                console.warn('Quiz companion unavailable',error);
            }
        }
        new MutationObserver(sync).observe(root, {childList:true});
        sync();
    }
    return {connect};
})();
