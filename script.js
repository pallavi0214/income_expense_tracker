// 1. Get HTML elements
const form = document.getElementById("transaction-form");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expenses");
const balanceDisplay = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const errorMessage = document.getElementById("error-message");


// 2. Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];


// 3. Set today's date
function setTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}

setTodayDate();


// 4. Format amount into Indian currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// 5. Save transactions in browser
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}


// 6. Calculate total income, expenses and balance
function updateSummary() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatCurrency(totalIncome);

    expenseDisplay.textContent = formatCurrency(totalExpenses);

    balanceDisplay.textContent = formatCurrency(balance);
}


// 7. Display all transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        transactionList.textContent =
            "No transactions yet. Add your first transaction!";

        return;
    }

    transactions.forEach(transaction => {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent =
            `${transaction.category} | ${transaction.date}`;

        details.appendChild(title);
        details.appendChild(info);

        const amount = document.createElement("span");

        amount.className = transaction.type;

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(deleteButton);

        transactionList.appendChild(item);
    });
}


// 8. Add new transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate user input
    if (
        description === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date
    ) {
        errorMessage.textContent =
            "Please enter valid transaction details.";

        return;
    }

    errorMessage.textContent = "";

    // Create transaction object
    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    // Add transaction to array
    transactions.push(transaction);

    // Save and update website
    saveTransactions();

    updateSummary();

    displayTransactions();

    // Clear form
    form.reset();

    setTodayDate();
});


// 9. Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();

    updateSummary();

    displayTransactions();
}


// 10. Show saved data when page opens
updateSummary();

displayTransactions();