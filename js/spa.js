// SPA router and cart modal utility
console.log('spa.js cargado');

// Simple router: intercept link clicks and load views into #app
function spaNavigate(url, push = true) {
    // If linking to same origin files, fetch and replace main content
    fetch(url)
        .then(res => res.text())
        .then(html => {
            // Parse returned HTML and extract the main innerHTML
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const main = doc.querySelector('main');
            if (main) {
                document.getElementById('app').innerHTML = main.innerHTML;
                // update title from fetched doc
                if (doc.title) document.title = doc.title;
                if (push) history.pushState({path: url}, '', url);
                // init view script if present
                runViewInitForPath(url);
            }
        })
        .catch(err => console.error('Error cargando vista:', err));
}

function runViewInitForPath(path) {
    const p = path.split('/').pop();
    if (p === '' || p === 'index.html') {
        if (typeof initInicio === 'function') initInicio();
    } else if (p === 'alta.html') {
        if (typeof initAlta === 'function') initAlta();
    } else if (p === 'carrito.html') {
        if (typeof initCarrito === 'function') initCarrito();
    } else if (p === 'contacto.html') {
        if (typeof initContacto === 'function') initContacto();
    }
}

// Intercept clicks on internal links
document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    // if the click is inside the cart toggle, let cart handlers run (do not navigate)
    if (e.target.closest('#boton-carrito') || e.target.closest('[data-cart-toggle]')) return;
    const href = a.getAttribute('href');
    if (!href) return;
    // Only handle local html links
    if (href.endsWith('.html') || href === './' || href === '/') {
        e.preventDefault();
        spaNavigate(href);
    }
});

// Handle back/forward
window.addEventListener('popstate', (e) => {
    const path = document.location.pathname.split('/').pop() || 'index.html';
    spaNavigate(path, false);
});

// Basic cart modal implementation
(function(){
    const body = document.body;
    // create modal elements
    const modal = document.createElement('div');
    modal.id = 'cart-modal';
    modal.className = 'cart-modal hidden';
    modal.innerHTML = `
        <div class="cart-modal-backdrop"></div>
        <div class="cart-modal-content">
            <button class="cart-close">×</button>
            <h2>Carrito</h2>
            <div id="cart-items"></div>
            <div id="cart-summary"></div>
            <div id="cart-actions">
                <button id="cart-empty">Vaciar carrito</button>
                <button id="cart-checkout">Confirmar pedido</button>
            </div>
        </div>
    `;
    body.appendChild(modal);

    function openCart() {
        modal.classList.remove('hidden');
        renderCart();
    }
    function closeCart() {
        modal.classList.add('hidden');
    }

    // Toggle from header button
    document.addEventListener('click', (e) => {
        if (e.target.closest('#boton-carrito') || e.target.closest('[data-cart-toggle]')) {
            e.preventDefault();
            if (modal.classList.contains('hidden')) openCart(); else closeCart();
        }
    });

    // close on backdrop or close button
    modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('cart-modal-backdrop') || e.target.classList.contains('cart-close')) {
            closeCart();
        }
    });

    // close on Esc
    document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') closeCart(); });

    // Simple cart state in localStorage
    window.cart = JSON.parse(localStorage.getItem('cart')||'{}');

    function saveCart(){ localStorage.setItem('cart', JSON.stringify(window.cart)); }

    window.addToCart = function(product){
        console.log('addToCart called for', product);
        const key = product.id || product.nombre;
        // store a copy with safe precio numeric
        const precioNum = Number(product.precio) || 0;
        if (!window.cart[key]) window.cart[key] = {...product, qty:0, precio: precioNum};
        window.cart[key].qty += 1;
        saveCart();
        renderCart();
        showToast(`${product.nombre} agregado al carrito`);
        // abrir el modal para confirmar visualmente
        try { openCart(); } catch(e){/* ignore */}
    }

    // Global delegation: handle clicks on buy buttons in any view
    document.addEventListener('click', (e)=>{
        const buy = e.target.closest('.card-buy-button');
        if (!buy) return;
        e.preventDefault();
        const id = buy.dataset.id;
        const name = buy.dataset.name;
        let prod;
        if (id) prod = (window.productos || []).find(p=> String(p.id) === String(id));
        if (!prod && name) prod = (window.productos || []).find(p=> p.nombre === name || p.name === name);
        if (prod) window.addToCart(prod);
    });

    // update cart by key (id or name key used internally)
    window.updateCartQty = function(key, qty){
        if (!window.cart[key]) return;
        window.cart[key].qty = qty;
        if (window.cart[key].qty <= 0) delete window.cart[key];
        saveCart();
        renderCart();
    }

    window.removeCartItem = function(key){
        delete window.cart[key];
        saveCart();
        renderCart();
    }

    function renderCart(){
        const container = document.getElementById('cart-items');
        if (!container) return;
        const items = Object.values(window.cart);
        if (!items.length) { container.innerHTML = '<p>El carrito está vacío</p>'; return; }
        // render using entries so we keep the internal key
        container.innerHTML = Object.entries(window.cart).map(([key,it]) => `
            <div class="cart-item">
                <img src="${it.foto}" alt="${it.nombre}" width="60">
                <div class="cart-item-info">
                    <strong>${it.nombre}</strong>
                    <div>$${Number(it.precio) || 0} x <input type="number" min="1" value="${it.qty}" data-key="${key}" class="cart-qty"></div>
                    <div>Subtotal: $${(Number(it.precio) || 0) * it.qty}</div>
                </div>
                <div class="cart-item-actions">
                    <button class="cart-decr" data-key="${key}">-</button>
                    <button class="cart-incr" data-key="${key}">+</button>
                    <button class="cart-remove" data-key="${key}">Eliminar</button>
                </div>
            </div>
        `).join('');
        // summary
        const summary = document.getElementById('cart-summary');
        if (summary){
        const total = items.reduce((s,it)=> s + ((Number(it.precio) || 0) * it.qty), 0);
            summary.innerHTML = `<p>Total: <strong>$${total}</strong></p>`;
        }
        // bind qty inputs and remove
        container.querySelectorAll('.cart-qty').forEach(input => {
            input.addEventListener('change', (ev)=>{
                const n = ev.target.valueAsNumber || 1;
                updateCartQty(ev.target.dataset.key, n);
            });
        });
        container.querySelectorAll('.cart-remove').forEach(btn => {
            btn.addEventListener('click', ()=> removeCartItem(btn.dataset.key));
        });
        container.querySelectorAll('.cart-incr').forEach(btn => {
            btn.addEventListener('click', ()=>{
                const k = btn.dataset.key; const cur = window.cart[k] ? window.cart[k].qty : 0; updateCartQty(k, cur + 1);
            });
        });
        container.querySelectorAll('.cart-decr').forEach(btn => {
            btn.addEventListener('click', ()=>{
                const k = btn.dataset.key; const cur = window.cart[k] ? window.cart[k].qty : 0; updateCartQty(k, cur - 1);
            });
        });
    }

    // Checkout: POST cart to mock endpoint if set (placeholder)
    document.addEventListener('click', (e)=>{
        if (e.target && e.target.id === 'cart-checkout'){
            const payload = { items: Object.values(window.cart), createdAt: new Date().toISOString() };
            const base = window.MOCKAPI_BASE || '';
            if (!base) { showToast('Configure window.MOCKAPI_BASE con la URL base de mockapi para enviar pedidos'); return; }
            const url = base.replace(/\/+$/,'') + '/carrito';
            fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) })
                .then(r=>{
                    if (r.ok) {
                        window.cart = {}; saveCart(); renderCart(); showToast('Pedido enviado');
                    } else showToast('No se pudo enviar el pedido (endpoint devolvió error)');
                }).catch(()=> showToast('No se pudo enviar el pedido (sin conexión)'));
        }
        if (e.target && e.target.id === 'cart-empty'){
            window.cart = {}; saveCart(); renderCart(); showToast('Carrito vaciado');
        }
    });

    // basic toast
    function showToast(msg){
        let t = document.getElementById('spa-toast');
        if (!t){ t = document.createElement('div'); t.id='spa-toast'; t.className='spa-toast'; document.body.appendChild(t); }
        t.innerText = msg; t.classList.add('show'); setTimeout(()=> t.classList.remove('show'), 2500);
    }
    // expose toast globally so other scripts inside SPA can call it
    window.showToast = showToast;
    // expose openCart so other scripts can open modal
    window.openCart = openCart;
})();
