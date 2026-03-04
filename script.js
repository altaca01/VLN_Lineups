let appData = null;
let currentSide = "Atac";
let currentFilteredList = [];
let currentIndex = 0;

async function init() {
    // ELIMINEM el LocalStorage per evitar que s'obri la Viper per error
    localStorage.clear(); 
    
    try {
        // Carreguem sempre el fitxer fresc
        const resp = await fetch('data.json?v=' + Date.now()); 
        const data = await resp.json();
        appData = data.agents;
        
        setupFilters();
        renderPlatform();
    } catch (e) { 
        console.error("Error carregar dades. Revisa el format del JSON.", e); 
    }
}

function setupFilters() {
    const agentSelect = document.getElementById('agentSelect');
    const mapSelect = document.getElementById('mapSelect');
    const mapsFound = new Set();

    // Netegem selectors abans d'omplir-los
    agentSelect.innerHTML = '<option value="all">Tots els Agents</option>';
    mapSelect.innerHTML = '<option value="all">Tots els Mapes</option>';

    Object.keys(appData).forEach(agent => {
        const opt = document.createElement('option');
        opt.value = agent; opt.textContent = agent;
        agentSelect.appendChild(opt);
        appData[agent].forEach(l => mapsFound.add(l.mapa));
    });

    mapsFound.forEach(map => {
        const opt = document.createElement('option');
        opt.value = map; opt.textContent = map;
        mapSelect.appendChild(opt);
    });
}

function setSide(side) {
    currentSide = side;
    document.getElementById('btnAtac').classList.toggle('active', side === 'Atac');
    document.getElementById('btnDefensa').classList.toggle('active', side === 'Defensa');
    renderPlatform();
}

function renderPlatform() {
    const agentSel = document.getElementById('agentSelect').value;
    const mapSel = document.getElementById('mapSelect').value;
    const container = document.getElementById('mainContent');
    
    container.innerHTML = "";
    currentFilteredList = []; // REINICIEM la llista per evitar creuaments

    for (const agent in appData) {
        if (agentSel === "all" || agent === agentSel) {
            const lineups = appData[agent].filter(l => {
                return l.categoria === currentSide && (mapSel === "all" || l.mapa === mapSel);
            });

            lineups.forEach(l => {
                const lineupObj = { ...l, agentNom: agent };
                currentFilteredList.push(lineupObj);
                
                const indexActual = currentFilteredList.length - 1;

                const item = document.createElement('div');
                item.className = 'lineup-item';
                item.innerHTML = `
                    <div class="thumb" style="background-image: url('${l.miniatura}')">
                        <div class="map-tag">${l.mapa}</div>
                    </div>
                    <div class="info">
                        <h3>${l.titol}</h3>
                        <small>${agent} - ${l.categoria}</small>
                    </div>
                `;
                item.onclick = () => openPlayer(indexActual);
                container.appendChild(item);
            });
        }
    }
}

function openPlayer(index) {
    currentIndex = index;
    const l = currentFilteredList[currentIndex];
    
    // Omplim la informació del modal segons el wireframe [cite: 7, 9]
    document.getElementById('viewTitol').innerText = l.titol;
    document.getElementById('viewCat').innerText = `${l.agentNom} - ${l.categoria}`;
    document.getElementById('viewDesc').innerText = l.descripcio;
    document.getElementById('viewMiniatura').src = l.miniatura;
    
    const v = document.getElementById('hiddenVideo');
    v.src = l.url_video;
    v.load(); // Forcem la càrrega del nou vídeo

    document.getElementById('playerModal').style.display = "block";
    document.body.style.overflow = "hidden";
}

function startFullVideo() {
    const v = document.getElementById('hiddenVideo');
    v.controls = true;
    
    // Reproducció i pantalla completa 
    if (v.requestFullscreen) v.requestFullscreen();
    else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
    
    v.play();
}

function closePlayer() {
    const v = document.getElementById('hiddenVideo');
    v.pause();
    document.getElementById('playerModal').style.display = "none";
    document.body.style.overflow = "auto";
}

init();