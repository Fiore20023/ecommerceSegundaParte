// ------------------------------------------------
//             variables globales
// ------------------------------------------------

// ------------------------------------------------
//             funciones globales
// ------------------------------------------------
/*function representarCardsProductos() {
    var cards = ''

    if(productos.length) {
        for(var i=0; i<productos.length; i++) {
            var producto = productos[i]
            cards +=
                '<section>' +
                    '<h3>' + producto.nombre + '</h3>' +
                    '<img src="' + producto.foto + '" alt="foto de ' + producto.nombre + ' ' + producto.marca + '">' +
                    '<p><b>Precio: </b>$' + producto.precio + '</p>' +
                    '<p><b>Stock: </b>' + producto.stock + '</p>' +
                    '<p><b>Marca: </b>' + producto.marca + '</p>' +
                    '<p><b>Categoría: </b>' + producto.categoria + '</p>' +
                    '<p><b>Detalles: </b>' + producto.detalles + '</p>' +
                    '<br>' + 
                    '<p><b style="color:gold;">Envío: </b>' + (producto.envio? 'Si' : 'No') + '</p>' +
                '</section>'
        }
    }
    else cards += '<h2>No se encontraron productos para mostrar</h2>'

    document.querySelector('.section-cards-body').innerHTML = cards
}

function start() {
    console.warn( document.querySelector('title').innerText )

    representarCardsProductos()
}*/



//nuevo


function initInicio(){
    const cardsContainer = document.querySelector('.cards-container');
    if(!cardsContainer) return;
    cardsContainer.innerHTML = '';

    const renderProducts = (list) => {
        cardsContainer.innerHTML = '';
        list.forEach(producto => {
            const card = document.createElement('div');
            card.className = 'card';

            card.innerHTML = `
                <img src="${producto.foto}" alt="${producto.nombre}">
                <div class="card-body">
                    <h3 class="card-title">${producto.nombre}</h3>
                    <p class="card-price">$${producto.precio}</p>
                    <p class="card-description">${producto['descripcion-corta'] || ''}</p>
                    <a href="#" class="card-buy-button" data-id="${producto.id || ''}" data-name="${producto.nombre}">Comprar</a>
                </div>
            `;

            cardsContainer.appendChild(card);
        });

        // bind buy buttons
        cardsContainer.querySelectorAll('.card-buy-button').forEach(btn => {
            btn.addEventListener('click', (e)=>{
                e.preventDefault();
                const name = btn.dataset.name;
                const prod = (window.productos || []).find(p=>p.nombre===name);
                if (prod && typeof window.addToCart === 'function') window.addToCart(prod);
            });
        });
    };

    if (window.MOCKAPI_BASE) {
        fetch(window.MOCKAPI_BASE.replace(/\/+$/,'') + '/productos')
            .then(r=>r.json())
            .then(data=>{ window.productos = data; renderProducts(data); })
            .catch(()=> renderProducts(window.productos || []));
    } else {
        renderProducts(window.productos || []);
    }
}

// auto-run if loaded standalone
if (document.readyState === 'complete' || document.readyState === 'interactive') initInicio();