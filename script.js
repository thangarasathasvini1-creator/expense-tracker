const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const date = document.getElementById('date');
const category = document.getElementById('category');

const list = document.getElementById('list');
const balance = document.getElementById('balance');
const income = document.getElementById('income');
const expense = document.getElementById('expense');
const error = document.getElementById('error');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let editId = null;

//  POPUP //
function showPopup(msg) {
  const popup = document.getElementById("popup");
  const text = document.getElementById("popupText");

  text.innerText = msg;
  popup.classList.remove("hidden");

  setTimeout(() => {
    popup.classList.add("hidden");
  }, 2000);
}

// LIVE VALIDATION //
amount.addEventListener('input', () => {
  error.innerText = "";

  if (amount.value !== "" && isNaN(amount.value)) {
    error.innerText = "⚠️ Only numbers allowed";
    amount.style.border = "2px solid red";
  } else {
    amount.style.border = "1px solid #ccc";
  }
});

// SUBMIT //
form.addEventListener('submit', function(e) {
  e.preventDefault();

  error.innerText = "";

  if (text.value.trim() === "") {
    error.innerText = "⚠️ Enter description";
    return;
  }

  if (amount.value === "" || isNaN(amount.value)) {
    error.innerText = "⚠️ Enter valid number";
    return;
  }

  if (date.value === "") {
    error.innerText = "⚠️ Select date";
    return;
  }

  if (editId) {
    transactions = transactions.map(t =>
      t.id === editId
        ? {
            ...t,
            text: text.value,
            amount: +amount.value,
            date: date.value,
            category: category.value
          }
        : t
    );

    showPopup("Transaction Updated ✏️");
    editId = null;

  } else {
    transactions.push({
      id: Date.now(),
      text: text.value,
      amount: +amount.value,
      date: date.value,
      category: category.value
    });

    showPopup("Transaction Added ✅");
  }

  updateUI();
  updateLocalStorage();
  form.reset();
});

// UI //
function updateUI() {
  list.innerHTML = '';

  let total = 0;
  let incomeTotal = 0;
  let expenseTotal = 0;

  transactions.forEach(t => {
    total += t.amount;

    if (t.amount > 0) incomeTotal += t.amount;
    else expenseTotal += t.amount;

    const li = document.createElement('li');
    li.classList.add(t.amount > 0 ? 'plus' : 'minus');

    const left = document.createElement('div');
    left.innerHTML = `
      ${t.category} - ${t.text} <br>
      Rs.${t.amount} | ${t.date}
    `;

    const right = document.createElement('div');

    const editBtn = document.createElement('button');
    editBtn.innerText = "Edit";
    editBtn.classList.add("edit");
    editBtn.onclick = () => editTransaction(t.id);

    const delBtn = document.createElement('button');
    delBtn.innerText = "X";
    delBtn.classList.add("delete");
    delBtn.onclick = () => deleteTransaction(t.id);

    right.appendChild(editBtn);
    right.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(right);

    list.appendChild(li);
  });

  balance.innerText = total;
  income.innerText = incomeTotal;
  expense.innerText = expenseTotal;
}

// EDIT //
function editTransaction(id) {
  const t = transactions.find(t => t.id === id);

  text.value = t.text;
  amount.value = t.amount;
  date.value = t.date;
  category.value = t.category;

  editId = id;
}

// DELETE //
function deleteTransaction(id) {
  let ok = confirm("Are you sure to delete?");
  if (!ok) return;

  transactions = transactions.filter(t => t.id !== id);

  showPopup("Deleted ❌");
  updateUI();
  updateLocalStorage();
}

// CLEAR ALL //
function clearAll() {
  transactions = [];
  showPopup("All Cleared 🧹");
  updateUI();
  updateLocalStorage();
}

// SAVE //
function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// LOAD //
updateUI();