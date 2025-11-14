var orders = [];
var customers = [];
var products = [];
var promos = [];

var container = $(".order-details-container");
var orderHeader = $("#order-header");
var orderSubHeader = $("#order-subheader");
var orderDetailsTableBody = $("#order-details-table");
var totalCell = $("#total");

$(document).ready(() => {
  //Get orders from localStorage
  orders = JSON.parse(localStorage.getItem("orders")) || [];
  customers = JSON.parse(localStorage.getItem("customers")) || [];
  products = JSON.parse(localStorage.getItem("products")) || [];
  promos = JSON.parse(localStorage.getItem("promos")) || [];

  //Get url parameters
  var urlParams = new URLSearchParams(document.location.search);
  var orderID = parseInt(urlParams.get("id"));

  //Show order not found when user try to access the page without the id param
  //And when the parameter used is not a number
  if (!orderID || isNaN(orderID)) {
    container.empty();
    container.append(`
        <h1 class="header">Order not found</h1>`);
    return;
  }

  if (orderID) {
    //Get order object
    const order = orders.find((p) => p.id === orderID);

    //Show order not found when an invalid order id is givin in the parameter
    if (!order) {
      container.empty();
      container.append(`
        <h1 class="header">Order not found</h1>`);
      return;
    }
    const { id, customerID, status, orderDate, orderItems } = order;

    const customer = customers.find((c) => c.id === customerID);

    const { firstname, lastname } = customer;

    orderHeader.text(`Order #${id} for ${firstname} ${lastname}`);
    orderSubHeader.text(
      `was placed on ${orderDate} and is currently in ${status} status`
    );

    orderItems.forEach((item) => {
      let product = products.find((product) => product.id === item.productID);
      const today = new Date();
      const activePromo = promos.find((p) => {
        const start = new Date(p.startDate);
        const end = new Date(p.endDate);
        return p.productID === product.id && start <= today && end >= today;
      });

      var currentPrice = activePromo
        ? product.price * (1 - activePromo.discount / 100)
        : product.price;

      const priceCol = activePromo
        ? `<span><s>$${product.price}</s> $${currentPrice.toFixed(2)}</span>`
        : `$${currentPrice}`;

      const newRow = $(`
        <tr data-id="${item.id}">
          <td>${product.name}</td>
          <td>${priceCol}</td>
          <td>${item.quantity}</td>
          <td>$${(currentPrice * item.quantity).toFixed(2)}</td>
        </tr>
        `);

      orderDetailsTableBody.append(newRow);
    });
    totalCell.text(`$${order.total.toFixed(2)}`);
  } else {
  }
});
