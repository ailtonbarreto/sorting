window.addEventListener("DOMContentLoaded", async function () {
  const orderInput = document.getElementById("orderInput");
  const searchBtn = document.getElementById("searchBtn");
  const nextBtn = document.getElementById("nextBtn");
  const backBtn = document.getElementById("backBtn");
  const searchScreen = document.getElementById("searchScreen");
  const resultScreen = document.getElementById("resultScreen");
  const homeContainer = document.getElementById("homeContainer");
  const resultOrder = document.getElementById("resultOrder");
  const resultProgress = document.getElementById("resultProgress");
  const resultLocation = document.getElementById("resultLocation");
  const confirmedLocation = document.getElementById("confirmedLocation");
  const resultSku = document.getElementById("resultSku");
  const itemContainer = document.getElementById("itemContainer");

  const successPopup = document.getElementById("successPopup");
  const successPopupMessage = document.getElementById("successPopupMessage");
  const successPopupClose = document.getElementById("successPopupClose");

  const errorPopup = document.getElementById("errorPopup");
  const errorPopupMessage = document.getElementById("errorPopupMessage");
  const errorPopupClose = document.getElementById("errorPopupClose");

  const orderKey = "PEDIDO";
  const skuKey = "SKU";
  const locationKey = "LOCALIZACAO";

  let headers = [];
  let tableData = [];
  let currentOrderRows = [];
  let currentIndex = 0;
  let loaded = false;
  let locationConfirmed = false;

  orderInput.focus()

  async function getSheetUrl() {
    try {
      const response = await fetch("base.json");

      if (!response.ok) {
        throw new Error(`Erro ao carregar JSON: ${response.statusText}`);
      }

      const data = await response.json();
      return data.sheetUrl;

    } catch (error) {
      console.error(`Erro ao obter URL da planilha: ${error.message}`);
      alert("Erro ao carregar a configuração da planilha.");
      return null;
    }
  }

  function parseCsv(csvData) {
    return csvData
      .split(/\r?\n/)
      .filter((row) => row.trim() !== "")
      .map((row) =>
        row
          .split(/,(?=(?:(?:[^"]*"[^"]*")*[^"]*$))/)
          .map((cell) => cell.replace(/^"|"$/g, "").trim())
      );
  }

  async function loadExcelData() {
    try {
      const fileUrl = await getSheetUrl();

      if (!fileUrl) return;

      const response = await fetch(fileUrl);

      if (!response.ok) {
        throw new Error(`Erro ao baixar a planilha: ${response.statusText}`);
      }

      const csvData = await response.text();
      const rows = parseCsv(csvData);

      if (rows.length === 0) {
        throw new Error("O CSV está vazio ou inválido.");
      }

      headers = rows
        .shift()
        .map((header) => header.toUpperCase().trim());

      tableData = rows.map((row) =>
        Object.fromEntries(
          headers.map((header, index) => [
            header,
            row[index] || ""
          ])
        )
      );

      loaded = true;

    } catch (error) {
      console.error(`Erro ao carregar os dados: ${error.message}`);
      alert("Erro ao carregar os dados da planilha.");
      loaded = false;
    }
  }

  function normalize(value) {
    return String(value || "")
      .trim()
      .toUpperCase();
  }

  orderInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault(); // evita comportamento padrão
      searchOrder();          // executa a busca
    }
  });



  function findOrderRows(orderNumber) {
    const normalizedOrder = normalize(orderNumber);

    return tableData.filter(
      (row) => normalize(row[orderKey]) === normalizedOrder
    );
  }

  function updateResultScreen() {
    const row = currentOrderRows[currentIndex];

    resultOrder.textContent = normalize(row[orderKey]);

    resultProgress.textContent =
      `${currentIndex + 1}/${currentOrderRows.length}`;

    resultLocation.value = "";
    resultLocation.placeholder =
      row[locationKey] || "Endereço não informado";
    resultLocation.style.display = "block";
    confirmedLocation.style.display = "none";
    confirmedLocation.textContent = "";

    resultSku.value = "";
    resultSku.placeholder =
      row[skuKey] || "SKU não informado";

    itemContainer.style.display = "none";

    locationConfirmed = false;

    nextBtn.textContent = "Confirmar Localização";

    resultLocation.focus();
  }

  function showErrorPopup(message) {
    errorPopupMessage.textContent = message;

    errorPopup.classList.add("active");

    errorPopup.setAttribute("aria-hidden", "false");
  }

  function hideErrorPopup() {

    errorPopup.classList.remove("active");

    errorPopup.setAttribute("aria-hidden", "true");

    setTimeout(() => {

      // Tela de busca
      if (searchScreen.style.display !== "none") {

        orderInput.focus();
        return;
      }

      // Tela de separação
      if (!locationConfirmed) {

        resultLocation.focus();

      } else {

        resultSku.focus();
      }

    }, 50);
  }

  function showSuccessPopup(message) {
    successPopupMessage.textContent = message;

    successPopup.classList.add("active");

    successPopup.setAttribute("aria-hidden", "false");
  }

  function hideSuccessPopup() {
    successPopup.classList.remove("active");

    successPopup.setAttribute("aria-hidden", "true");

    window.location.reload();
  }

  function validateLocation() {
    const row = currentOrderRows[currentIndex];

    const enteredLocation = normalize(resultLocation.value);

    const expectedLocation = normalize(row[locationKey]);

    // if (!enteredLocation) {
    //   showErrorPopup("Preencha a localização para confirmar.");
    //   return false;
    // }

    if (enteredLocation !== expectedLocation) {

      showErrorPopup(
        "Localização incorreta. Verifique e tente novamente."
      );

      resultLocation.value = "";

      return false;
    }

    return true;
  }

  function validateItem() {
    const row = currentOrderRows[currentIndex];

    const enteredSku = normalize(resultSku.value);

    const expectedSku = normalize(row[skuKey]);

    // if (!enteredSku) {
    //   showErrorPopup("Preencha o item para confirmar.");
    //   return false;
    // }

    if (enteredSku !== expectedSku) {

      showErrorPopup(
        "Item incorreto. Verifique e tente novamente."
      );

      resultSku.value = "";

      return false;
    }

    return true;
  }

  function confirmLocation() {

    if (!validateLocation()) {
      return;
    }

    locationConfirmed = true;

    const row = currentOrderRows[currentIndex];
    confirmedLocation.textContent = row[locationKey] || "Endereço não informado";
    resultLocation.style.display = "none";
    confirmedLocation.style.display = "block";

    itemContainer.style.display = "block";

    nextBtn.textContent =
      currentIndex + 1 < currentOrderRows.length
        ? "Confirmar Item"
        : "Finalizar";

    resultSku.focus();
  }

  function confirmItem() {

    if (!validateItem()) {
      return;
    }

    if (currentIndex + 1 < currentOrderRows.length) {

      currentIndex += 1;

      updateResultScreen();

    } else {

      showSuccessPopup("Pedido separado com sucesso!");
    }
  }

  function showResultScreen(rows) {

    currentOrderRows = rows;

    currentIndex = 0;

    searchScreen.style.display = "none";

    resultScreen.style.display = "block";
    homeContainer.classList.add("result-active");

    updateResultScreen();

    resultLocation.focus();
  }

  function showSearchScreen() {

    resultScreen.style.display = "none";

    searchScreen.style.display = "block";
    homeContainer.classList.remove("result-active");

    orderInput.focus();
  }

  function searchOrder() {

    if (!loaded) {
      alert("Aguarde o carregamento dos dados antes de buscar.");
      return;
    }

    const orderNumber = orderInput.value.trim();

    if (!orderNumber) {
      alert("Digite o número do pedido.");
      return;
    }

    const rows = findOrderRows(orderNumber);

    if (rows.length === 0) {
      showErrorPopup(
        "Pedido não encontrado!"
      );
      orderInput.value = "";
      orderInput.focus();
      return;
    }

    showResultScreen(rows);
  }

  function nextItem() {

    if (!locationConfirmed) {
      confirmLocation();
      return;
    }

    confirmItem();
  }

  searchBtn.addEventListener("click", searchOrder);

  nextBtn.addEventListener("click", nextItem);

  errorPopupClose.addEventListener("click", hideErrorPopup);

  errorPopup.addEventListener("click", (event) => {

    if (event.target === errorPopup) {
      hideErrorPopup();
    }
  });

  successPopupClose.addEventListener("click", hideSuccessPopup);

  successPopup.addEventListener("click", (event) => {

    if (event.target === successPopup) {
      hideSuccessPopup();
    }
  });

  resultLocation.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !locationConfirmed) {
      confirmLocation();
    }
  });

  resultSku.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && locationConfirmed) {
      confirmItem();
    }
  });

  orderInput.focus();

  await loadExcelData();
});