window.addEventListener("DOMContentLoaded", async function () {
  const orderList = document.getElementById("orderList");
  const ordersStatus = document.getElementById("ordersStatus");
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
  const loadingOverlay = document.getElementById("loadingOverlay");

  const successPopup = document.getElementById("successPopup");
  const successPopupMessage = document.getElementById("successPopupMessage");
  const successPopupClose = document.getElementById("successPopupClose");

  const errorPopup = document.getElementById("errorPopup");
  const errorPopupMessage = document.getElementById("errorPopupMessage");
  const errorPopupClose = document.getElementById("errorPopupClose");

  const orderKey = "PEDIDO";
  const skuKey = "SKU";
  const quantityKey = "QTD";
  const locationKey = "LOCALIZACAO";

  let tableData = [];
  let apiUrl = "";
  let currentOrderRows = [];
  let currentIndex = 0;
  let currentRowCompletedQuantity = 0;
  let totalOrderQuantity = 0;
  let completedQuantity = 0;
  let locationConfirmed = false;
  let orderReadyToComplete = false;
  let isUpdatingOrder = false;

  async function loadApiData() {
    try {
      const configResponse = await fetch("base.json");

      if (!configResponse.ok) {
        throw new Error(`Erro ao carregar a configuração da API: ${configResponse.statusText}`);
      }

      const config = await configResponse.json();
      if (typeof config.apiUrl !== "string" || !config.apiUrl.trim()) {
        throw new Error("A URL da API não está configurada em base.json.");
      }

      apiUrl = config.apiUrl;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        throw new Error(`Erro ao consultar a API: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("A resposta da API deve ser um array JSON.");
      }

      tableData = data;
      renderOrderCards();

    } catch (error) {
      console.error("Erro ao carregar os dados da API:", error);
      alert("Erro ao carregar os dados da API.");
      ordersStatus.textContent = "Não foi possível carregar os pedidos.";
    }
  }

  function normalize(value) {
    return String(value || "")
      .trim()
      .toUpperCase();
  }

  function findOrderRows(orderNumber) {
    const normalizedOrder = normalize(orderNumber);
    const orderRows = tableData.filter(
      (row) => normalize(row[orderKey]) === normalizedOrder
    );

    if (orderRows.some((row) =>
      row[quantityKey] === null ||
      row[quantityKey] === undefined ||
      String(row[quantityKey]).trim() === "" ||
      !Number.isInteger(Number(row[quantityKey])) ||
      Number(row[quantityKey]) < 1
    )) {
      throw new Error("A quantidade dos itens deve ser um número inteiro maior que zero.");
    }

    return orderRows;
  }

  function updateResultScreen() {
    const row = currentOrderRows[currentIndex];

    resultOrder.textContent = normalize(row[orderKey]);

    resultProgress.textContent =
      `${completedQuantity}/${totalOrderQuantity}`;

    resultLocation.value = "";
    resultLocation.placeholder =
      row[locationKey] || "Endereço não informado";
    resultLocation.style.display = "block";
    confirmedLocation.style.display = "none";
    confirmedLocation.textContent = "";

    resultSku.value = "";
    resultSku.placeholder =
      row[skuKey] || "SKU não informado";
    currentRowCompletedQuantity = 0;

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
        const firstOrderCard = orderList.querySelector(".order-card");
        (firstOrderCard || ordersStatus).focus();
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
      "Confirmar Unidade";

    resultSku.focus();
  }

  async function markOrderAsSeparated() {
    if (isUpdatingOrder) {
      return;
    }

    isUpdatingOrder = true;
    nextBtn.disabled = true;
    resultSku.disabled = true;
    loadingOverlay.classList.add("active");
    loadingOverlay.setAttribute("aria-hidden", "false");

    try {
      const orderNumber = currentOrderRows[0][orderKey];
      const statusUrl = new URL(
        `/pedido/${encodeURIComponent(orderNumber)}/separado`,
        apiUrl
      );
      const response = await fetch(statusUrl, { method: "PATCH" });

      if (!response.ok) {
        throw new Error(
          `Erro ao atualizar o status do pedido: ${response.status} ${response.statusText}`
        );
      }

      loadingOverlay.classList.remove("active");
      loadingOverlay.setAttribute("aria-hidden", "true");
      showSuccessPopup("Pedido separado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar o status do pedido:", error);
      loadingOverlay.classList.remove("active");
      loadingOverlay.setAttribute("aria-hidden", "true");
      nextBtn.textContent = "Tentar novamente";
      showErrorPopup(error.message);
    } finally {
      loadingOverlay.classList.remove("active");
      loadingOverlay.setAttribute("aria-hidden", "true");
      isUpdatingOrder = false;
      nextBtn.disabled = false;
      resultSku.disabled = false;
    }
  }

  async function confirmItem() {
    if (orderReadyToComplete) {
      await markOrderAsSeparated();
      return;
    }

    if (!validateItem()) {
      return;
    }

    const row = currentOrderRows[currentIndex];
    currentRowCompletedQuantity += 1;
    completedQuantity += 1;
    resultProgress.textContent =
      `${completedQuantity}/${totalOrderQuantity} un.`;

    if (currentRowCompletedQuantity < Number(row[quantityKey])) {
      resultSku.value = "";
      resultSku.focus();
      return;
    }

    if (currentIndex + 1 < currentOrderRows.length) {

      currentIndex += 1;

      updateResultScreen();

    } else {

      orderReadyToComplete = true;
      await markOrderAsSeparated();
    }
  }

  function showResultScreen(rows) {

    currentOrderRows = rows;

    currentIndex = 0;
    currentRowCompletedQuantity = 0;
    totalOrderQuantity = rows.reduce(
      (total, row) => total + Number(row[quantityKey]),
      0
    );
    completedQuantity = 0;
    orderReadyToComplete = false;

    searchScreen.style.display = "none";

    resultScreen.style.display = "block";
    homeContainer.classList.add("result-active");

    updateResultScreen();

    resultLocation.focus();
  }

  function showOrderListScreen() {

    resultScreen.style.display = "none";

    searchScreen.style.display = "block";
    homeContainer.classList.remove("result-active");

    const firstOrderCard = orderList.querySelector(".order-card");
    (firstOrderCard || ordersStatus).focus();
  }

  function renderOrderCards() {
    const orders = new Map();

    tableData.forEach((row) => {
      const orderNumber = normalize(row[orderKey]);
      if (!orderNumber) {
        return;
      }

      if (!orders.has(orderNumber)) {
        orders.set(orderNumber, []);
      }
      orders.get(orderNumber).push(row);
    });

    orderList.replaceChildren();

    if (orders.size === 0) {
      ordersStatus.textContent = "Não há pedidos para separar.";
      return;
    }

    ordersStatus.textContent = "";

    orders.forEach((rows, orderNumber) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "order-card";
      card.setAttribute("aria-label", `Separar pedido ${orderNumber}`);

      const title = document.createElement("span");
      title.className = "order-card-number";
      title.textContent = `Pedido ${orderNumber}`;

      const details = document.createElement("span");
      details.className = "order-card-details";
      details.textContent = `${rows.length} ${rows.length === 1 ? "item" : "itens"} para separar`;

      card.append(title, details);
      card.addEventListener("click", () => {
        try {
          showResultScreen(findOrderRows(orderNumber));
        } catch (error) {
          showErrorPopup(error.message);
        }
      });

      orderList.append(card);
    });
  }

  async function nextItem() {

    if (!locationConfirmed) {
      confirmLocation();
      return;
    }

    await confirmItem();
  }

  nextBtn.addEventListener("click", nextItem);
  backBtn.addEventListener("click", showOrderListScreen);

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

  await loadApiData();
});