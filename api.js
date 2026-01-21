const API_URL = 'api.php';

// DOM Elements
const form = document.getElementById('recordForm');
const recordIdInput = document.getElementById('recordId');
const diaInput = document.getElementById('dia');
const mesInput = document.getElementById('mes');
const anoInput = document.getElementById('ano');
const descricaoInput = document.getElementById('descricao');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const tableBody = document.querySelector('#recordsTable tbody');
const noRecordsMsg = document.getElementById('noRecords');
const formTitle = document.getElementById('form-title');
const toast = document.getElementById('toast');

// Event Listeners
document.addEventListener('DOMContentLoaded', loadRecords);

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleFormSubmit();
});

cancelBtn.addEventListener('click', resetForm);

// Functions

async function loadRecords() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Erro ao carregar dados');
        const data = await response.json();
        renderTable(data);
    } catch (error) {
        console.error('Error:', error);
        showToast('Erro ao conectar com a API', true);
    }
}

function renderTable(data) {
    tableBody.innerHTML = '';

    if (data.length === 0) {
        noRecordsMsg.style.display = 'block';
        return;
    }

    noRecordsMsg.style.display = 'none';

    data.forEach(item => {
        const row = document.createElement('tr');
        const dateStr = `${pad(item.dia)}/${pad(item.mes)}/${item.ano}`;

        row.innerHTML = `
            <td>${dateStr}</td>
            <td>${item.descricao}</td>
            <td class="actions-cell">
                <button class="edit-btn" onclick="startEdit(${item.id})">Editar</button>
                <button class="delete-btn" onclick="deleteRecord(${item.id})">Excluir</button>
            </td>
        `;
        // Store item data in the row for easy access during edit
        row.dataset.item = JSON.stringify(item);
        tableBody.appendChild(row);
    });
}

function pad(num) {
    return num.toString().padStart(2, '0');
}

async function handleFormSubmit() {
    const id = recordIdInput.value;
    const isEdit = !!id;

    const payload = {
        dia: diaInput.value,
        mes: mesInput.value,
        ano: anoInput.value,
        descricao: descricaoInput.value
    };

    // Client-side validation
    const validationError = validateDateInput(payload.dia, payload.mes, payload.ano);
    if (validationError) {
        showToast(validationError, true);
        return;
    }

    if (isEdit) {
        payload.id = id;
    }

    const method = isEdit ? 'PUT' : 'POST';

    try {
        const response = await fetch(API_URL, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok) {
            showToast(isEdit ? 'Registro atualizado!' : 'Registro criado!');
            resetForm();
            loadRecords();
        } else {
            showToast(result.message || 'Erro na operação', true);
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Erro de conexão', true);
    }
}

/* 
 * IMPORTANT: Because onclick="startEdit()" is defined in the HTML string,
 * we need to make sure these functions are available in the global scope 
 * or attach event listeners dynamically. simpler to put in global scope for this size.
 */

window.startEdit = function (id) {
    // Find the data from the DOM or fetch it. 
    // Since we stored it in data-item:
    const rows = Array.from(tableBody.querySelectorAll('tr'));
    const row = rows.find(r => {
        const item = JSON.parse(r.dataset.item);
        return item.id == id;
    });

    if (row) {
        const item = JSON.parse(row.dataset.item);
        fillForm(item);
    }
};

window.deleteRecord = async function (id) {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return;

    try {
        // According to requirements, sending ID in body is preferred for uniformity 
        // but typically DELETE uses query params or path. 
        // The api.php supports both body and query param. using body for consistency with others.
        const response = await fetch(API_URL, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        });

        if (response.ok) {
            showToast('Registro excluído');
            loadRecords();
        } else {
            showToast('Erro ao excluir', true);
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Erro de conexão', true);
    }
};

function fillForm(item) {
    recordIdInput.value = item.id;
    diaInput.value = item.dia;
    mesInput.value = item.mes;
    anoInput.value = item.ano;
    descricaoInput.value = item.descricao;

    submitBtn.textContent = 'Atualizar Registro';
    formTitle.textContent = 'Editar Registro';
    cancelBtn.style.display = 'inline-block';

    // Scroll to form
    form.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
    form.reset();
    recordIdInput.value = '';
    submitBtn.textContent = 'Salvar Registro';
    formTitle.textContent = 'Novo Registro';
    cancelBtn.style.display = 'none';
}

function showToast(message, isError = false) {
    toast.textContent = message;
    toast.style.backgroundColor = isError ? '#ef4444' : '#333';
    toast.className = 'show';
    setTimeout(function () { toast.className = toast.className.replace('show', ''); }, 3000);
}

function validateDateInput(day, month, year) {
    const d = parseInt(day);
    const m = parseInt(month);
    const y = parseInt(year);

    if (isNaN(d) || isNaN(m) || isNaN(y)) return "Data incompleta";
    if (m < 1 || m > 12) return "Mês inválido (1-12)";

    // Get total days in the specific month/year
    const daysInMonth = new Date(y, m, 0).getDate();

    if (d < 1 || d > daysInMonth) {
        return `Data inválida: Mês ${m} do ano ${y} tem apenas ${daysInMonth} dias.`;
    }
    return null;
}
