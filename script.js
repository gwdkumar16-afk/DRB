document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('receiveForm');
    const tableBody = document.getElementById('tableBody');
    const searchInput = document.getElementById('searchInput');
    const itemCount = document.getElementById('itemCount');
    const noItems = document.getElementById('noItems');
    const totalsList = document.getElementById('totalsList');
    const exportBtn = document.getElementById('exportBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const dateInput = document.getElementById('date');
    const themeToggle = document.getElementById('themeToggle');
    
    let receipts = JSON.parse(localStorage.getItem('drbReceipts')) || [];
    let filteredReceipts = [...receipts];

    // Auto-set current date
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // Theme toggle
    const currentTheme = localStorage.getItem('drbTheme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    themeToggle.innerHTML = currentTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    
    themeToggle.addEventListener('click', () => {
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('drbTheme', newTheme);
        themeToggle.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // Form submission with validation
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const material = document.getElementById('material').value.trim();
        const quantity = parseInt(document.getElementById('quantity').value);
        const unit = document.getElementById('unit').value.trim();
        const date = document.getElementById('date').value;
        
        if (!material || quantity < 1 || !unit || !date) {
            alert('Please fill all fields correctly.');
            return;
        }
        
        const receipt = {
            id: Date.now(),
            material,
            quantity,
            unit,
            date
        };
        
        receipts.push(receipt);
        localStorage.setItem('drbReceipts', JSON.stringify(receipts));
        form.reset();
        dateInput.value = today;
        renderReceipts();
    });

    // Search/filter
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        filteredReceipts = receipts.filter(r => 
            r.material.toLowerCase().includes(query) || r.date.includes(query)
        );
        renderReceipts();
    });

    // Export to CSV
    exportBtn.addEventListener('click', () => {
        if (receipts.length === 0) return;
        
        const csv = [
            ['Material', 'Quantity', 'Unit', 'Date'],
            ...receipts.map(r => [r.material, r.quantity, r.unit, r.date])
        ].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `drb-receipts-${today}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });

    // Clear all
    clearAllBtn.addEventListener('click', () => {
        if (confirm('Clear all receipts? This cannot be undone.')) {
            receipts = [];
            localStorage.removeItem('drbReceipts');
            renderReceipts();
        }
    });

    function renderReceipts() {
        tableBody.innerHTML = '';
        const displayReceipts = filteredReceipts.length > 0 ? filteredReceipts : receipts;
        
        displayReceipts.forEach(receipt => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${receipt.material}</td>
                <td>${receipt.quantity}</td>
                <td>${receipt.unit}</td>
                <td>${receipt.date}</td>
                <td><button class="delete-btn" onclick="deleteReceipt(${receipt.id})"><i class="fas fa-trash"></i> Delete</button></td>
            `;
            tableBody.appendChild(row);
        });
        
        itemCount.textContent = receipts.length;
        noItems.style.display = receipts.length === 0 ? 'block' : 'none';
        renderTotals();
    }

    function renderTotals() {
        const totals = {};
        receipts.forEach(r => {
            totals[r.material] = (totals[r.material] || 0) + r.quantity;
        });
        
        totalsList.innerHTML = Object.entries(totals).map(([mat, qty]) => 
            `<div class="total-item"><strong>${mat}:</strong> ${qty} units</div>`
        ).join('');
        
        if (Object.keys(totals).length === 0) {
            totalsList.innerHTML = '<p>No totals yet.</p>';
        }
    }

    // Global delete function
    window.deleteReceipt = function(id) {
        if (confirm('Delete this receipt?')) {
            receipts = receipts.filter(receipt => receipt.id !== id);
            localStorage.setItem('drbReceipts', JSON.stringify(receipts));
            renderReceipts();
        }
    };

    // Initial render
    renderReceipts();
});