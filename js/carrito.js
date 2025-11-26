// ------------------------------------------------
//             variables globales
// ------------------------------------------------

// ------------------------------------------------
//             funciones globales
// ------------------------------------------------


function initCarrito(){
    const container = document.getElementById('carrito-productos-container');
    const tablaBody = document.querySelector('#tabla-productos tbody');
    // Render using window.cart if available
    function renderProductosCarrito(){
        if (!container) return;
    const items = Object.values(window.cart || {});
        if (!items.length) { container.innerHTML = '<h2>No hay productos en el carrito</h2>'; return; }
        container.innerHTML = '';
        items.forEach(producto => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${producto.foto}" alt="${producto.nombre}">
                <div class="card-body">
                    <h3 class="card-title">${producto.nombre}</h3>
                    <p class="card-price">$${producto.precio}</p>
                    <p class="card-description">${producto['descripcion-corta'] || producto.detalles}</p>
                    <p>Cantidad: ${producto.qty}</p>
                </div>
            `;
            container.appendChild(card);
        });

        if (tablaBody) {
            tablaBody.innerHTML = items.map(p => `
                <tr>
                    <td>${p.nombre}</td>
                    <td>$${p.precio}</td>
                    <td>${p.qty}</td>
                    <td>${p.marca||''}</td>
                    <td>${p.categoria||''}</td>
                    <td>${p['descripcion-corta'] || p.detalles||''}</td>
                    <td>${p.envio ? 'Sí' : 'No'}</td>
                    <td><img src="${p.foto}" alt="${p.nombre}" style="width:40px;height:40px;object-fit:cover;"></td>
                </tr>
            `).join('');
        }
        // render summary total for view
        const summaryEl = document.getElementById('carrito-total-view');
        if (summaryEl){
            const total = items.reduce((s,it)=> s + (it.precio * it.qty), 0);
            summaryEl.innerHTML = `<h3>Total: $${total}</h3>`;
        }
    }

    renderProductosCarrito();
}

// auto-run if loaded standalone
if (document.readyState === 'complete' || document.readyState === 'interactive') initCarrito();
