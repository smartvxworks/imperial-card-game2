import '../styles/main.scss';

// 动态加载 Font Awesome
const loadFontAwesome = () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
    document.head.appendChild(link);
};

// 主游戏逻辑
class ImperialCardGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.adsMatched = 0;
        this.totalAdPairs = 0;
        this.attempts = 0;
        this.totalPoints = 0;
        this.gameCompleted = false;
        this.selectedRanks = [];
        this.currentLevel = 1;
        this.timeLeft = 0;
        this.timer = null;
        this.hintsRemaining = 3;
        this.completedLevels = [];
        this.collectedImperialPoints = 0;
        this.targetPairsCount = 0;

        // 游戏配置
        this.gridSizeConfig = [
            null,
            [3,3], [3,3], [3,3],
            [4,4], [4,4], [4,4], [4,4],
            [5,5], [5,5], [5,5],
            [6,6], [6,6], [6,6],
            [7,7], [7,7]
        ];

        this.imperialTimeBonus = {
            "皇后": 10, "皇贵妃": 8, "贵妃": 6, "妃": 5,
            "嫔": 4, "贵人": 3, "常在": 2, "答应": 2
        };

        this.ranks = [
            { name: "皇后", points: 50, crowns: 3 },
            { name: "皇贵妃", points: 40, crowns: 2 },
            { name: "贵妃", points: 30, crowns: 1 },
            { name: "妃", points: 20, crowns: 0 },
            { name: "嫔", points: 10, crowns: 0 },
            { name: "贵人", points: 5, crowns: 0 },
            { name: "常在", points: 3, crowns: 0 },
            { name: "答应", points: 2, crowns: 0 }
        ];

        this.adImages = [
            { name: "可口可乐", color: "#FF6B6B" }, { name: "Nike", color: "#4ECDC4" },
            { name: "小米", color: "#FFE66D" }, { name: "华为", color: "#9b59b6" },
            { name: "苹果", color: "#3498db" }, { name: "翠屏汇", color: "#2ecc71" },
            { name: "红豆", color: "#e74c3c" }, { name: "新日电动车", color: "#1abc9c" },
            { name: "KFC", color: "#f39c12" }, { name: "麦当劳", color: "#d35400" },
            { name: "宝马", color: "#34495e" }, { name: "奔驰", color: "#8e44ad" },
            { name: "乐事", color: "#8e44ad" }, { name: "苗小坛", color: "#8e44ad" },
            { name: "希尔顿", color: "#8e44ad" }, { name: "蒙牛", color: "#8e44ad" },
            { name: "伊利", color: "#8e44ad" }, { name: "光明", color: "#8e44ad" },
            { name: "锡笼记", color: "#8e44ad" }, { name: "泡泡玛特", color: "#8e44ad" }
        ];
    }

    init() {
        this.createGameInterface();
        this.initScrollbar();
        this.initEventListeners();
        this.startLevel(1);
    }

    createGameInterface() {
        const contentWrapper = document.getElementById('content-wrapper');
        
        contentWrapper.innerHTML = `
            <div class="header">
                <i class="crown-icon fas fa-crown"></i>
                <h1>皇帝妃子翻牌游戏</h1>
                <i class="crown-icon fas fa-crown"></i>
            </div>

            <div class="instructions">
                <h3><i class="fas fa-info-circle"></i> 游戏规则</h3>
                <p><strong>🎯 核心玩法：</strong>翻开两张卡片，若广告图片相同，则保持翻开；若不同则翻回。匹配<strong>所有</strong>广告对即可获胜。</p>
                <p><strong>👸 妃子系统：</strong>场上有随机妃子卡，翻开后可查看身份，并<strong>立即增加游戏时间</strong>（皇后+10秒，答应+2秒）。</p>
                <p><strong>💰 积分机制：</strong>妃子积分不会立刻到账，必须<strong>通关成功后</strong>才能将所有已翻开的妃子积分累加至总分。</p>
                <p><strong>⏱️ 时间策略：</strong>善用妃子卡争取更多时间，但注意每关时间最多不超过初始时间的两倍。</p>
                <p><strong>💡 提示功能：</strong>点击【提示】按钮可高亮一对可匹配的广告卡（共3次机会）。</p>
            </div>

            <div class="game-info">
                <div class="info-item">
                    <div>广告匹配对数</div>
                    <div class="info-value" id="ads-matched">0</div>
                    <div id="total-ad-pairs">/?</div>
                </div>
                <div class="info-item">
                    <div>尝试次数</div>
                    <div class="info-value" id="attempts">0</div>
                </div>
                <div class="info-item">
                    <div>总积分</div>
                    <div class="info-value" id="total-points">0</div>
                </div>
                <div class="level-info">
                    <div>关卡: <span id="current-level">1</span>/15</div>
                    <div>时间: <span id="time-left">60</span>秒</div>
                    <div>目标: <span id="target-pairs">?</span>对</div>
                </div>
            </div>

            <div class="current-ranks">
                <h3>本局妃子卡片</h3>
                <div id="current-ranks-container"></div>
            </div>

            <div class="game-board" id="game-board"></div>

            <div class="level-selection" id="level-selection"></div>

            <div class="rankings">
                <div class="rank-item">皇后: 50积分 <i class="fas fa-crown"></i><i class="fas fa-crown"></i><i class="fas fa-crown"></i></div>
                <div class="rank-item">皇贵妃: 40积分 <i class="fas fa-crown"></i><i class="fas fa-crown"></i></div>
                <div class="rank-item">贵妃: 30积分 <i class="fas fa-crown"></i></div>
                <div class="rank-item">妃: 20积分</div>
                <div class="rank-item">嫔: 10积分</div>
                <div class="rank-item">贵人: 5积分</div>
                <div class="rank-item">常在: 3积分</div>
                <div class="rank-item">答应: 2积分</div>
            </div>

            <div class="controls">
                <button id="restart"><i class="fas fa-redo"></i> 重新开始</button>
                <button id="hint"><i class="fas fa-lightbulb"></i> 提示 (<span id="hint-count">3</span>)</button>
                <button id="next-level" disabled><i class="fas fa-arrow-right"></i> 下一关</button>
            </div>

            <div class="result" id="result"></div>
        `;
    }

    initScrollbar() {
        const contentWrapper = document.getElementById('content-wrapper');
        const scrollThumb = document.getElementById('scroll-thumb');

        if (!contentWrapper || !scrollThumb) return;

        const updateThumb = () => {
            const { scrollTop, scrollHeight, clientHeight } = contentWrapper;
            const totalScrollable = scrollHeight - clientHeight;

            if (totalScrollable <= 0) {
                document.querySelector('.inner-scrollbar-track').style.display = 'none';
                return;
            } else {
                document.querySelector('.inner-scrollbar-track').style.display = 'block';
            }

            const thumbHeight = Math.max((clientHeight / scrollHeight) * clientHeight, 20);
            const maxTop = clientHeight - thumbHeight;
            const ratio = scrollTop / totalScrollable;
            const thumbTop = ratio * maxTop;

            scrollThumb.style.height = `${thumbHeight}px`;
            scrollThumb.style.top = `${thumbTop}px`;
        };

        contentWrapper.addEventListener('scroll', updateThumb);

        let isDragging = false;
        scrollThumb.addEventListener('mousedown', e => {
            isDragging = true;
            const startY = e.clientY;
            const startTop = parseInt(window.getComputedStyle(scrollThumb).top, 10);
            scrollThumb.classList.add('dragging');
            document.querySelector('.inner-scrollbar-track').style.opacity = '1';

            const onMove = moveEvent => {
                if (!isDragging) return;
                const dy = moveEvent.clientY - startY;
                const maxTop = contentWrapper.clientHeight - scrollThumb.offsetHeight;
                const newTop = Math.max(0, Math.min(maxTop, startTop + dy));
                const ratio = newTop / maxTop;
                contentWrapper.scrollTop = ratio * (contentWrapper.scrollHeight - contentWrapper.clientHeight);
            };

            const upHandler = () => {
                isDragging = false;
                scrollThumb.classList.remove('dragging');
                document.querySelector('.inner-scrollbar-track').style.opacity = '';
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', upHandler);
            };

            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', upHandler);
        });

        document.querySelector('.inner-scrollbar-track').addEventListener('click', e => {
            const trackRect = e.currentTarget.getBoundingClientRect();
            const clickY = e.clientY - trackRect.top;
            const thumbH = scrollThumb.offsetHeight;
            const targetRatio = (clickY - thumbH / 2) / (trackRect.height - thumbH);
            const targetScroll = targetRatio * (contentWrapper.scrollHeight - contentWrapper.clientHeight);
            contentWrapper.scrollTop = targetScroll;
        });

        const initAndResize = () => {
            requestAnimationFrame(updateThumb);
        };

        initAndResize();
        window.addEventListener('resize', initAndResize);
    }

    initEventListeners() {
        const fullscreenBtn = document.getElementById('fullscreen-btn');
        const scrollableArea = document.getElementById('scrollable-area');

        const toggleFullscreen = () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(e => console.error("无法进入全屏:", e));
                fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
                fullscreenBtn.title = "退出全屏";
            } else {
                document.exitFullscreen();
                fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
                fullscreenBtn.title = "进入全屏";
            }
        };

        scrollableArea.addEventListener('dblclick', toggleFullscreen);
        fullscreenBtn.addEventListener('click', toggleFullscreen);

        document.addEventListener('fullscreenchange', () => {
            if (document.fullscreenElement) {
                fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
            } else {
                fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
            }
        });

        // 游戏控制按钮
        document.getElementById('restart').addEventListener('click', () => {
            this.startLevel(this.currentLevel);
        });

        document.getElementById('hint').addEventListener('click', () => {
            this.useHint();
        });

        document.getElementById('next-level').addEventListener('click', () => {
            if (this.currentLevel < 15) {
                this.startLevel(this.currentLevel + 1);
            }
        });
    }

    startLevel(level) {
        clearInterval(this.timer);
        this.currentLevel = level;
        const [rows, cols] = this.gridSizeConfig[level];
        const totalSlots = rows * cols;
        const basePairs = Math.floor(totalSlots * 0.4);
        const imperialCount = Math.min(Math.ceil(level / 3), 5);
        const timeLimit = 60 + level * 10;

        const gameBoard = document.getElementById('game-board');
        gameBoard.innerHTML = '';
        
        this.cards = [];
        this.flippedCards = [];
        this.adsMatched = 0;
        this.attempts = 0;
        this.gameCompleted = false;
        this.hintsRemaining = 3;
        this.collectedImperialPoints = 0;

        document.getElementById('ads-matched').textContent = '0';
        document.getElementById('attempts').textContent = '0';
        document.getElementById('result').style.display = 'none';
        document.getElementById('hint-count').textContent = this.hintsRemaining;
        document.getElementById('hint').disabled = false;

        document.getElementById('current-level').textContent = level;
        this.timeLeft = timeLimit;
        document.getElementById('time-left').textContent = this.timeLeft;
        
        this.targetPairsCount = basePairs;
        document.getElementById('target-pairs').textContent = this.targetPairsCount;

        // 选择妃子
        const availableRanks = [...this.ranks];
        this.selectedRanks = [];
        for (let i = 0; i < imperialCount; i++) {
            const idx = Math.floor(Math.random() * availableRanks.length);
            this.selectedRanks.push(availableRanks[idx]);
            availableRanks.splice(idx, 1);
        }

        document.getElementById('current-ranks-container').innerHTML = this.selectedRanks.map(r => {
            const crowns = '<i class="fas fa-crown" style="color:#ffd700;margin:0 2px;"></i>'.repeat(r.crowns);
            return `<span style="margin:10px;color:#ffd700">${r.name}(+${r.points})${crowns}</span>`;
        }).join('');

        // 创建卡片
        const cardValues = this.createCardValues(totalSlots, basePairs, imperialCount);
        this.renderCards(cardValues, cols);

        this.totalAdPairs = cardValues.filter(c => c.type === 'ad').length / 2;
        document.getElementById('total-ad-pairs').textContent = `/ ${this.totalAdPairs}`;

        this.initLevelSelection();
        document.getElementById('next-level').disabled = true;

        this.timer = setInterval(() => {
            this.timeLeft--;
            document.getElementById('time-left').textContent = this.timeLeft;
            if (this.timeLeft <= 0) {
                clearInterval(this.timer);
                this.gameCompleted = true;
                document.getElementById('result').style.display = 'block';
                document.getElementById('result').textContent = `时间到！游戏失败。`;
                document.getElementById('result').style.background = 'rgba(139,0,0,0.3)';
                document.getElementById('result').style.color = '#ff6b6b';
            }
        }, 1000);
    }

    createCardValues(totalSlots, basePairs, imperialCount) {
        const shuffledAds = this.shuffleArray([...this.adImages]);
        const selectedAdImages = shuffledAds.slice(0, basePairs);
        const adValueToImageMap = new Map();
        
        for (let i = 0; i < basePairs; i++) {
            adValueToImageMap.set(i, selectedAdImages[i]);
        }

        let cardValues = [];

        // 添加目标广告对
        for (let i = 0; i < basePairs; i++) {
            cardValues.push({ type: 'ad', value: i, isTarget: true });
            cardValues.push({ type: 'ad', value: i, isTarget: true });
        }

        // 添加妃子
        this.selectedRanks.forEach(r => {
            cardValues.push({ type: 'imperial', value: r });
        });

        // 添加填充卡片
        const remainingSlots = totalSlots - cardValues.length;
        if (remainingSlots > 0) {
            const fillerPairsNeeded = Math.floor(remainingSlots / 2);
            const fillerPool = this.adImages.filter(a => !selectedAdImages.includes(a));
            
            let expandedFillerPool = [...fillerPool];
            if (expandedFillerPool.length < fillerPairsNeeded) {
                const needed = fillerPairsNeeded - expandedFillerPool.length;
                for (let i = 0; i < needed; i++) {
                    expandedFillerPool.push(...fillerPool);
                }
            }
            
            this.shuffleArray(expandedFillerPool);
            
            const fillerStartValue = basePairs + this.selectedRanks.length;
            for (let i = 0; i < fillerPairsNeeded; i++) {
                const ad = expandedFillerPool[i % expandedFillerPool.length];
                const value = fillerStartValue + i;
                cardValues.push({ 
                    type: 'ad', 
                    value: value, 
                    isTarget: false, 
                    fillerAd: ad 
                });
                cardValues.push({ 
                    type: 'ad', 
                    value: value, 
                    isTarget: false, 
                    fillerAd: ad 
                });
            }
            
            if (remainingSlots % 2 === 1) {
                const randomRank = this.ranks[Math.floor(Math.random() * this.ranks.length)];
                cardValues.push({ type: 'imperial', value: randomRank });
            }
        }

        return this.shuffleArray(cardValues);
    }

    renderCards(cardValues, cols) {
        const gameBoard = document.getElementById('game-board');
        gameBoard.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

        const adValueToImageMap = new Map();
        cardValues.forEach(item => {
            if (item.type === 'ad' && item.isTarget) {
                adValueToImageMap.set(item.value, this.adImages[item.value % this.adImages.length]);
            }
        });

        cardValues.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';

            let crownIcons = '';
            if (item.type === 'imperial') {
                for (let i = 0; i < item.value.crowns; i++) {
                    crownIcons += '<i class="crown fas fa-crown"></i>';
                }
            }

            let adInfo = null;
            if (item.type === 'ad' && item.isTarget) {
                adInfo = adValueToImageMap.get(item.value);
            } else if (item.type === 'ad' && !item.isTarget && item.fillerAd) {
                adInfo = item.fillerAd;
            } else if (item.type === 'ad' && !item.isTarget) {
                adInfo = this.adImages[Math.floor(Math.random() * this.adImages.length)];
            }

            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-back">?</div>
                    <div class="card-front ${item.type === 'imperial' ? 'imperial-front' : ''}">
                        ${item.type === 'imperial' ?
                            `<div class="rank">${item.value.name}</div>
                             <div class="crowns">${crownIcons}</div>
                             <div class="points">+${item.value.points}积分</div>` :
                            `<div class="ad-img" style="background:${adInfo?.color || '#ccc'}">
                                ${adInfo?.name || '广告'}
                             </div>`
                        }
                    </div>
                </div>
            `;

            card.dataset.type = item.type;
            if (item.type === 'imperial') {
                card.dataset.value = item.value.name;
                card.dataset.rank = item.value.name;
                card.dataset.points = item.value.points;
            } else {
                card.dataset.value = item.value.toString();
                card.dataset.isTarget = item.isTarget ? 'true' : 'false';
            }

            card.addEventListener('click', () => this.flipCard(card));
            gameBoard.appendChild(card);
            this.cards.push(card);
        });
    }

    flipCard(card) {
        if (this.gameCompleted || card.classList.contains('flipped') ||
            (this.flippedCards.length >= 2 && card.dataset.type !== 'imperial')) return;

        if (card.dataset.type === 'imperial') {
            if (!card.classList.contains('flipped')) {
                card.classList.add('flipped');
                card.classList.add('matched');
                const points = parseInt(card.dataset.points);
                this.collectedImperialPoints += points;
                const bonusSeconds = this.imperialTimeBonus[card.dataset.rank] || 2;
                const maxTime = 60 + this.currentLevel * 10;
                this.timeLeft = Math.min(this.timeLeft + bonusSeconds, maxTime);
                document.getElementById('time-left').textContent = this.timeLeft;
                this.showPointsAnimation(card, points);
                this.trigger3DCrownAnimation(card, card.dataset.rank);
                this.activateStageLights();
            }
            return;
        }

        if (this.flippedCards.length >= 2) return;

        card.classList.add('flipped');
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.attempts++;
            document.getElementById('attempts').textContent = this.attempts;
            setTimeout(() => {
                const [c1, c2] = this.flippedCards;
                if (c1.dataset.value === c2.dataset.value) {
                    c1.classList.add('matched');
                    c2.classList.add('matched');
                    this.adsMatched++;
                    document.getElementById('ads-matched').textContent = this.adsMatched;
                    
                    if (this.adsMatched === this.totalAdPairs) {
                        this.levelComplete();
                    }
                } else {
                    c1.classList.remove('flipped');
                    c2.classList.remove('flipped');
                }
                this.flippedCards = [];
            }, 1000);
        }
    }

    levelComplete() {
        this.gameCompleted = true;
        clearInterval(this.timer);
        const reward = 50 + this.currentLevel * 10;
        this.totalPoints += reward + this.collectedImperialPoints;
        document.getElementById('total-points').textContent = this.totalPoints;

        if (!this.completedLevels.includes(this.currentLevel)) {
            this.completedLevels.push(this.currentLevel);
        }

        document.getElementById('result').style.display = 'block';
        document.getElementById('result').textContent = `恭喜！第${this.currentLevel}关完成！获得${reward}+${this.collectedImperialPoints}=总${reward+this.collectedImperialPoints}分`;
        document.getElementById('next-level').disabled = false;
        this.initLevelSelection();
    }

    useHint() {
        if (this.hintsRemaining <= 0 || this.gameCompleted) return;
        this.hintsRemaining--;
        document.getElementById('hint-count').textContent = this.hintsRemaining;
        document.getElementById('hint').disabled = this.hintsRemaining <= 0;

        const allValueMap = new Map();
        this.cards.forEach(c => {
            if (!c.classList.contains('matched') && !c.classList.contains('flipped') && 
                c.dataset.type === 'ad') {
                const v = c.dataset.value;
                if (!allValueMap.has(v)) allValueMap.set(v, []);
                allValueMap.get(v).push(c);
            }
        });

        let pair = null;
        for (const [v, list] of allValueMap) {
            if (list.length === 2) { pair = list; break; }
        }

        if (pair) {
            pair.forEach(c => c.classList.add('highlight'));
            setTimeout(() => pair.forEach(c => c.classList.remove('highlight')), 1000);
        }
    }

    initLevelSelection() {
        const levelSelectionContainer = document.getElementById('level-selection');
        levelSelectionContainer.innerHTML = '';
        for (let i = 1; i <= 15; i++) {
            const btn = document.createElement('div');
            btn.className = 'level-btn';
            if (i === this.currentLevel) btn.classList.add('current');
            else if (this.completedLevels.includes(i)) btn.classList.add('completed');
            btn.textContent = i;
            btn.addEventListener('click', () => {
                if (i <= this.completedLevels.length + 1) this.startLevel(i);
            });
            levelSelectionContainer.appendChild(btn);
        }
    }

    showPointsAnimation(card, points) {
        const p = document.createElement('div');
        p.className = 'points-popup';
        p.textContent = `+${points}`;
        const r = card.getBoundingClientRect();
        p.style.left = `${r.left + r.width/2}px`;
        p.style.top = `${r.top}px`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }

    trigger3DCrownAnimation(card, rankName) {
        const container = document.createElement('div');
        container.className = 'crown-animation-container';

        const crown3D = document.createElement('div');
        crown3D.className = 'three-dee-crown';

        const rankClassMap = {
            "皇后": "rank-queen",
            "皇贵妃": "rank-imperial-noble",
            "贵妃": "rank-noble",
            "妃": "rank-consort",
            "嫔": "rank-pin",
            "贵人": "rank-guiren",
            "常在": "rank-changzai",
            "答应": "rank-daying"
        };
        const rankClass = rankClassMap[rankName] || "rank-consort";
        crown3D.classList.add(rankClass);

        const base = document.createElement('div');
        base.className = 'crown-base';
        crown3D.appendChild(base);

        for (let i = 0; i < 5; i++) {
            const spike = document.createElement('div');
            spike.className = 'spike';
            crown3D.appendChild(spike);
        }

        const gem = document.createElement('div');
        gem.className = 'gem';
        crown3D.appendChild(gem);

        container.appendChild(crown3D);
        document.body.appendChild(container);

        setTimeout(() => {
            if (container.parentNode) {
                container.parentNode.removeChild(container);
            }
        }, 1500);
    }

    activateStageLights() {
        const stageLights = document.getElementById('stage-lights');
        stageLights.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            const beam = document.createElement('div');
            beam.className = 'light-beam';
            beam.style.left = `${Math.random() * 100}%`;
            stageLights.appendChild(beam);
        }
        stageLights.classList.add('active');
        setTimeout(() => {
            stageLights.classList.remove('active');
        }, 3000);
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    loadFontAwesome();
    const game = new ImperialCardGame();
    game.init();
});