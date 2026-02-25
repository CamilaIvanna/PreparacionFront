const buscarInput = document.getElementById("name");
const intro = document.getElementById("intro");
const resultado = document.getElementById("resultados");

const urlBase = 'https://pokeapi.co/api/v2/pokemon?limit=100';

let listaPokemones = [];   // 🔥 MEMORIA LOCAL

/* =========================
   COLOR PROMEDIO
========================= */

function obtenerColorPromedio(img) {

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = img.width;
    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

    let r = 0, g = 0, b = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {

        const alpha = data[i + 3];

        if (alpha > 0) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
            count++;
        }
    }

    r = Math.floor(r / count);
    g = Math.floor(g / count);
    b = Math.floor(b / count);

    return `rgb(${r}, ${g}, ${b})`;
}

/* =========================
   CARGA INICIAL
========================= */

async function fetchPokemones() {

    try {

        const response = await fetch(urlBase);
        const data = await response.json();

        for (const poke of data.results) {

            const responsePokemon = await fetch(poke.url);
            const pokemonData = await responsePokemon.json();

            listaPokemones.push(pokemonData);
        }

        renderLista(listaPokemones);

    } catch (error) {

        resultado.innerHTML = `<p>Error cargando Pokémon</p>`;
    }
}

/* =========================
   RENDER
========================= */

function renderLista(lista) {

    resultado.innerHTML = "";

    lista.forEach(pokemon => displayPokemon(pokemon));
}

function displayPokemon(pokemon) {

    const nombre =
        pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

    const numero = String(pokemon.id).padStart(3, '0');

    const card = document.createElement("div");
    card.classList.add("card");

    card.dataset.id = pokemon.id;

    const imageUrl = pokemon.sprites.other['official-artwork'].front_default;

    card.innerHTML = `
        <img src="${imageUrl}" alt="${pokemon.name}">
        <p class="numeral"><strong>N° ${numero}</strong></p>
        <p class="nombre">${nombre}</p>
    `;

    card.addEventListener("click", () => {

        document.querySelectorAll(".card")
            .forEach(c => c.classList.remove("active"));

        card.classList.add("active");

        fetchPokemonDetail(pokemon.id);
    });

    resultado.appendChild(card);
}

/* =========================
   FILTRADO INTELIGENTE 🔥
========================= */

function filtrarPokemones(valor) {

    valor = valor.toLowerCase().trim();

    if (!valor) {
        renderLista(listaPokemones);
        return;
    }

    const resultadoFiltrado = listaPokemones.filter(pokemon => {

        const nombre = pokemon.name.toLowerCase();
        const id = String(pokemon.id);
        const idPadded = id.padStart(3, '0');

        return (
            nombre.includes(valor) ||     // 🔥 nombre parcial
            id.includes(valor) ||         // 🔥 id normal
            idPadded.includes(valor)      // 🔥 id tipo 001
        );
    });

    renderLista(resultadoFiltrado);
}

/* =========================
   DETALLE
========================= */

async function fetchPokemonDetail(id) {

    const pokemon = listaPokemones.find(p => p.id === id);

    if (pokemon) {
        displayPokemonDetail(pokemon);
    }
}

function displayPokemonDetail(pokemon) {

    intro.classList.remove("hidden");

    const nombre =
        pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);

    const numero = String(pokemon.id).padStart(3, '0');

    const peso = pokemon.weight / 10;
    const altura = pokemon.height / 10;

    const tipo = pokemon.types[0].type.name.toUpperCase();

    const statsHTML = pokemon.stats.map(stat => {

        const valorReal = stat.base_stat;
        const porcentaje = (valorReal / 255) * 100;

        return `
            <div class="stat">

                <div class="stat-header">
                    <span class="stat-name">
                        ${stat.stat.name.toUpperCase()}
                    </span>

                    <span class="stat-value">
                        ${valorReal}
                    </span>
                </div>

                <div class="bar">
                    <div class="progress" style="width:${porcentaje}%"></div>
                </div>
            </div>
        `;
    }).join("");

    const imageUrl = pokemon.sprites.other['official-artwork'].front_default;

    intro.innerHTML = `
        <h2 class="pokemon-title">#${numero} ${nombre}</h2>

        <img class="pokemon-img"
             crossorigin="anonymous"
             src="${imageUrl}">

        <div class="tipo-container">
            <div class="tipo">${tipo}</div>
        </div>

        <div class="meta">
            <span><strong>Peso:</strong> ${peso}kg</span>
            <span><strong>Altura:</strong> ${altura}m</span>
        </div>

        <h3>Estadísticas Base</h3>
        
        <div class="separador"></div>

        <div class="stats">
            ${statsHTML}
        </div>
    `;

    const img = document.querySelector(".pokemon-img");

    img.onload = () => {

        const color = obtenerColorPromedio(img);

        document.querySelector(".pokemon-title")
            .style.setProperty("color", color, "important");

        document.querySelector(".tipo")
            .style.setProperty("background", color, "important");

        document.querySelectorAll(".progress")
            .forEach(barra => {
                barra.style.setProperty("background", color, "important");
            });

        document.querySelector(".separador")
            .style.setProperty("border-bottom", `5px solid ${color}`, "important");

        document.querySelectorAll(".stat-value")
            .forEach(valor => {
                valor.style.setProperty("color", color, "important");
            });
    };
}


/* LIVE SEARCH */
buscarInput.addEventListener("input", (e) => {
    filtrarPokemones(e.target.value);
});

/* ENTER → LIMPIAR INPUT + EFECTO PRO */
buscarInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        buscarInput.value = "";  
        buscarInput.blur();       
    }
});

fetchPokemones();