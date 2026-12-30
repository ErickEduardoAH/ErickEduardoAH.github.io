(() => {
    const el = id => document.getElementById(id);
    const inputs = [...document.querySelectorAll('#ruina input[type=range]')];
    const [capital, house, chance, runs] = inputs;
    const en = document.documentElement.lang === 'en';
    const percentSign = en ? '%' : ' %';
    const number = n => n.toLocaleString(en ? 'en-US' : 'es-MX');
    const percent = p => (100 * p).toFixed(2) + percentSign;
    const maxRounds = Number(el('roundLimit').value);
    let initial, target, probability, total, frame, path, lengths;

    function ruin(p) {
        if (p === 0 || p === 1) return 1 - p;
        const remaining = target - initial;
        if (p === .5) return remaining / target;
        // Usar exponentes negativos evita desbordamientos cerca de p = 0.
        const logRatio = Math.log((1 - p) / p);
        const rate = -Math.abs(logRatio);
        const ratio = Math.expm1(remaining * rate) / Math.expm1(target * rate);
        return logRatio > 0 ? ratio : Math.exp(initial * rate) * ratio;
    }

    function game(record) {
        let cash = initial, steps = 0;
        if (record) path = [cash];
        while (cash > 0 && cash < target && steps < maxRounds) {
            cash += Math.random() < probability ? 1 : -1;
            steps++;
            if (record) path.push(cash);
        }
        return {won: cash === target, ruined: cash === 0, steps};
    }

    function chart(id, maxX, maxY, caption, values, bars = false) {
        const svg = el(id);
        const width = Math.max(200, svg.clientWidth - 68);
        const x = t => 46 + width * t / maxX;
        const y = v => 195 - 180 * v / maxY;
        const text = (a,b,s,anchor='middle') =>
            '<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" fill="currentColor" font-size="12">'+s+'</text>';
        let html = text(x(maxX/2),236,caption);
        for (const k of [0,.5,1]) {
            html += '<path d="M46 '+y(k*maxY)+'h'+width+'" stroke="currentColor" opacity=".25"/>';
            html += text(40,y(k*maxY)+4,number(k*maxY),'end');
            html += text(x(k*maxX),214,number(Math.round(k*maxX)));
        }
        if (bars) {
            values.forEach((v,i) => {
                html += '<rect x="'+x(i*maxX/values.length)+'" y="'+y(v)+'" width="'+(width/values.length-1)+'" height="'+(195-y(v))+'" fill="currentColor"/>';
            });
        } else {
            const points = values.map((v,i) => x(i*maxX/(values.length-1))+','+y(v));
            html += '<polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points.join(' ')+'"/>';
            if (id === 'curve') html += '<circle cx="'+x(probability*100)+'" cy="'+y(ruin(probability)*100)+'" r="5" fill="#e57b22"/>';
        }
        svg.innerHTML = html;
    }

    function drawPath() {
        chart('pathChart',path.length-1,target,(en ? 'Round' : 'Ronda'),path);
        el('pathNote').textContent = en ? `Final balance after ${number(path.length-1)} rounds in coins: ${path.at(-1)}.`
            : 'Capital final de '+path.at(-1)+' monedas tras '+number(path.length-1)+' rondas.';
    }

    function histogram() {
        const size = Math.ceil(Math.max(...lengths)/15);
        const bins = Array(15).fill(0);
        for (const n of lengths) bins[Math.floor((n-1)/size)]++;
        chart('histogram',size*15,Math.max(...bins),(en ? 'Rounds per game' : 'Rondas por partida'),bins,true);
        const average = (lengths.reduce((a,b)=>a+b,0)/total).toFixed(1);
        el('duration').textContent = en ? `Each bar spans ${size} rounds. Average game length: ${average} rounds.`
            : 'Cada barra agrupa '+size+' rondas. Duración media de '+average+' rondas.';
    }

    function drawCurve() {
        chart('curve',100,100,(en ? 'Chance of winning a bet (%)' : 'Ganar una ronda (%)'),Array.from({length:401},(_,i)=>100*ruin(i/400)));
        el('curveNote').textContent = en ? `With ${initial} coins against ${house.value} and a ${chance.value}% chance of winning each bet, your risk of ruin is ${percent(ruin(probability))}.`
            : 'Con '+initial+' monedas frente a '+house.value+' y un '+chance.value+' % de probabilidad de ganar cada ronda, el riesgo de ruina es '+percent(ruin(probability))+'.';
    }

    function configure() {
        cancelAnimationFrame(frame);
        initial = capital.valueAsNumber;
        target = initial + house.valueAsNumber;
        probability = chance.valueAsNumber / 100;
        total = runs.valueAsNumber;
        const invalid = fields.some(field => !field.validity.valid);
        el('play').disabled = el('simulate').disabled = invalid;
        el('simulate').textContent = en ? `Simulate ${number(total)} games`
            : 'Simular '+number(total)+' partidas';
        el('pathFigure').hidden = el('summary').hidden = true;
        el('status').textContent = '';
        drawCurve();
    }

    el('play').onclick = () => {
        configure();
        const result = game(true);
        el('pathFigure').hidden = false;
        drawPath();
        el('status').textContent = !result.won && !result.ruined ? (en ? 'Game unfinished. Round limit reached.' : 'Partida inconclusa. Se alcanzó el límite de rondas.') : result.won ? (en ? 'You won all the coins.' : 'Alcanzaste la meta.') : (en ? 'You lost all your coins.' : 'Te quedaste sin capital.');
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const line = el('pathChart').querySelector('polyline');
            line.setAttribute('pathLength',1);
            line.style.strokeDasharray = '1';
            line.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1300});
        }
    };

    el('simulate').onclick = () => {
        configure();
        lengths = [];
        let wins = 0, losses = 0;
        function batch() {
            const until = performance.now()+10;
            do {
                const result = game(!lengths.length);
                lengths.push(result.steps);
                if (result.won) wins++;
                if (result.ruined) losses++;
            } while (lengths.length < total && performance.now() < until);
            if (lengths.length < total) {
                el('status').textContent = en ? `${number(lengths.length)} of ${number(total)} games` : number(lengths.length)+' de '+number(total)+' partidas';
                frame = requestAnimationFrame(batch);
                return;
            }
            const unfinished = total - wins - losses;
            el('status').textContent = en
                ? `${number(wins)} wins and ${number(losses)} losses.` +
                  (unfinished ? ` Round limit reached in ${number(unfinished)} games. The range covers both possible outcomes.` : '')
                : number(wins)+' partidas alcanzaron la meta y '+number(losses)+' terminaron en ruina.' +
                (unfinished ? ' Sin concluir al llegar al límite de rondas: '+number(unfinished)+'. El rango incluye ambos desenlaces posibles.' : '');
            el('summary').hidden = el('pathFigure').hidden = false;
            drawPath();
            el('pathNote').textContent = (en ? 'First game. ' : 'Primera partida. ')+el('pathNote').textContent;
            for (const [label,bar,p] of [['observed','empirical',losses/total],['expected','theory',ruin(probability)]]) {
                el(label).textContent = percent(p);
                el(bar).style.width = 100*p+'%';
            }
            if (unfinished) {
                el('observed').textContent += ' – '+percent((losses+unfinished)/total);
            }
            histogram();
            if (unfinished) el('duration').textContent += (en ? ' Unfinished games are counted up to the round limit.' : ' Las partidas inconclusas se registran hasta el límite.');
        }
        frame = requestAnimationFrame(batch);
    };
    const fields = inputs.map(slider => {
        const field = el(slider.id + 'Value');
        const error = el(slider.id + 'Error');
        function sync() {
            const valid = field.validity.valid;
            if (valid) slider.value = field.value;
            field.setAttribute('aria-invalid', String(!valid));
            const hint = slider === runs
                ? (en ? 'Use multiples of 100 from 100 to 10,000.' : 'Usa múltiplos de 100 entre 100 y 10,000.')
                : (en ? `Enter a whole number from ${slider.min} to ${slider.max}.`
                      : `Escribe un entero entre ${slider.min} y ${slider.max}.`);
            error.textContent = valid ? '' : hint;
            configure();
        }
        field.addEventListener('input', sync);
        slider.addEventListener('input', () => {
            field.value = slider.value;
            sync();
        });
        return field;
    });
    el('reset').onclick = () => {
        inputs.forEach((slider, i) => {
            fields[i].value = slider.value = slider.defaultValue;
            fields[i].removeAttribute('aria-invalid');
            el(slider.id + 'Error').textContent = '';
        });
        configure();
    };
    configure();
    new ResizeObserver(() => {
        drawCurve();
        if (!el('pathFigure').hidden) drawPath();
        if (!el('summary').hidden) histogram();
    }).observe(el('curve'));
})();
