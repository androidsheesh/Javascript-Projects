
document.addEventListener('DOMContentLoaded', () => {

    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggle-btn');

    const savedSidebarState = localStorage.getItem('sidebarState');
    if (savedSidebarState === 'collapsed') {
        sidebar.classList.add('collapsed');
    }

    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');

            if (sidebar.classList.contains('collapsed')) {
                localStorage.setItem('sidebarState', 'collapsed');
            } else {
                localStorage.setItem('sidebarState', 'expanded');
            }
        });
    }

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const spanText = link.querySelector('.link-name').innerText;
        link.setAttribute('data-title', spanText);
    });
});

const ProductManager = {
    getProducts: function () {
        const stored = localStorage.getItem('inventoryProducts');
        return stored ? JSON.parse(stored) : [];
    },

    addProduct: function (product) {
        const products = this.getProducts();

        product.id = Date.now().toString();

        product.price = parseFloat(product.price);
        product.quantity = parseInt(product.quantity, 10);

        products.push(product);
        localStorage.setItem('inventoryProducts', JSON.stringify(products));
        return product;
    }
};

function initInventoryForm() {
    const form = document.getElementById('add-product-form');
    const toast = document.getElementById('toast-message');

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const nameInput = document.getElementById('product-name').value;
        const priceInput = document.getElementById('product-price').value;
        const quantityInput = document.getElementById('product-quantity').value;

        ProductManager.addProduct({
            name: nameInput,
            price: priceInput,
            quantity: quantityInput
        });

        toast.classList.remove('hidden');

        form.reset();

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    });
}

function renderDashboardItems() {
    const tableBody = document.getElementById('dashboard-list');
    const emptyState = document.getElementById('empty-state');
    const tableContainer = document.querySelector('.table-responsive');

    const totalProductsEl = document.getElementById('total-products');
    const totalValueEl = document.getElementById('total-value');

    if (!tableBody) return;

    const products = ProductManager.getProducts();

    if (totalProductsEl) {
        totalProductsEl.innerText = products.length;
    }

    if (totalValueEl) {
        const value = products.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
        totalValueEl.innerText = `$${value.toFixed(2)}`;
    }

    if (products.length === 0) {
        tableContainer.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        tableContainer.style.display = 'block';
        emptyState.style.display = 'none';

        tableBody.innerHTML = '';

        products.forEach(product => {

            let stockStatusHtml = '';
            if (product.quantity > 5) {
                stockStatusHtml = `<span class="status-badge status-in-stock">In Stock</span>`;
            } else if (product.quantity > 0) {
                stockStatusHtml = `<span class="status-badge status-low-stock">Low Stock</span>`;
            } else {
                stockStatusHtml = `<span class="status-badge" style="background: rgba(239, 68, 68, 0.1); color: var(--danger)">Out of Stock</span>`;
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <strong>${product.name}</strong>
                    <div style="font-size: 0.8rem; color: var(--text-secondary)">ID: #${product.id.slice(-6)}</div>
                </td>
                <td>$${product.price.toFixed(2)}</td>
                <td>${product.quantity} units</td>
                <td>${stockStatusHtml}</td>
            `;
            tableBody.appendChild(tr);
        });
    }
}
