import { Order, OrderItem } from "./classes.js";

var orders = [];
var products = [];
var promos = [];
var customers = [];
var unselectedProducts = [];
var orderItems = [];
var totalAmount = 0;

const customerOptions = $("#customer-list");
const productsTable = $("#product-list tbody");
const orderItemsTable = $("#orderitems-list tbody");
const customerSelect = $("#customer-list");
const totalDisplay = $("#total");

const displayProductList = (products) => {
  productsTable.empty();

  if (unselectedProducts.length === 0) {
    const emptyRow = $(`
      <tr>
        <td colspan="3" class="empty-list">
          All available products are already selected.
        </td>
      </tr>
    `);
    productsTable.append(emptyRow);
  } else {
    unselectedProducts.forEach((product) => {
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
      <tr data-id="${product.id}">
        <td>${product.name}</td>
        <td>${priceCol}</td>
        <td>
          <button class="btn-icon">
            <i class="fa-solid fa-plus"></i>
          </button>
        </td>
      </tr>
      `);

      //Add onclick listener to add button
      //So when user clicks it, it adds it to the order list
      //Then it gets removed from the unselected product
      newRow.find("button").on("click", () => {
        addToOrderItemsList(product.id);
      });

      productsTable.append(newRow);
    });
  }
};

const displayOrderItemsList = (orderItems) => {
  orderItemsTable.empty();

  if (orderItems.length === 0) {
    const emptyRow = $(`
      <tr>
        <td colspan="3" class="empty-list">
          Select products to add to order.
        </td>
      </tr>
    `);
    orderItemsTable.append(emptyRow);
  } else {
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

      const isMaxQuantity = item.quantity >= product.stock;
      const isOneQuantity = item.quantity === 1;

      const newRow = $(`
        <tr data-id="${item.id}">
          <td>${product.name}</td>
          <td>${priceCol}</td>
          <td>
            <div class="quantity-action-container">
              <button class="btn-icon" id="btn-minus">
                <i class="fa-solid ${
                  isOneQuantity ? "fa-trash" : "fa-minus"
                }"></i>
              </button>
                  <span>${item.quantity}</span>
              <button class="btn-icon" id="btn-plus" ${
                isMaxQuantity ? "disabled" : ""
              }>
                <i class="fa-solid fa-plus" ></i>
              </button>
            </div>
          </td>
        </tr>
        `);

      newRow.find("#btn-minus").on("click", () => {
        decreaseQuantity(item.id);
      });

      newRow.find("#btn-plus").on("click", () => {
        increaseQuantity(item.id);
      });

      orderItemsTable.append(newRow);
    });
  }
};

const increaseQuantity = (itemID) => {
  //Get the order item
  const orderItem = orderItems.find((i) => i.id === itemID);
  //Get the product
  const product = products.find((p) => p.id === orderItem.productID);
  const stock = product.stock;
  //Increase
  if (orderItem.quantity < stock) {
    orderItem.quantity++;
  }
  displayProductList(unselectedProducts);
  displayOrderItemsList(orderItems);
  displayTotalOrderAmount();
};

const decreaseQuantity = (itemID) => {
  //Get the order item
  const orderItem = orderItems.find((i) => i.id === itemID);
  //Get the product
  const product = products.find((p) => p.id === orderItem.productID);
  //Increase
  if (orderItem.quantity > 1) {
    orderItem.quantity--;
  } else {
    //Remove from order list
    orderItems = orderItems.filter((i) => i.id !== itemID);
    //Add to unselectedProducts
    unselectedProducts.push(product);
  }
  displayProductList(unselectedProducts);
  displayOrderItemsList(orderItems);
  displayTotalOrderAmount();
};

const addToOrderItemsList = (productID) => {
  const orderItem = orderItems.find((p) => p.productID === productID);

  //If product id is the same as the id on the parameter,
  //It means that item is already in the order list
  //We just increase quantity then
  if (orderItem) {
    //Update the order quantity
    orderItem.quantity++;
  } else {
    const newId = orderItems.length ? orderItems.at(-1).id + 1 : 1;
    const newOrderItem = new OrderItem(newId, productID, 1);
    orderItems.push(newOrderItem);
    unselectedProducts = unselectedProducts.filter((p) => p.id != productID);
  }

  displayProductList(unselectedProducts);
  displayOrderItemsList(orderItems);
  displayTotalOrderAmount();
};

const displayTotalOrderAmount = () => {
  if (orderItems.length === 0) {
    $(".amount").hide();
  } else {
    $(".amount").show();
    const total = orderItems.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productID);
      const today = new Date();
      const activePromo = promos.find((p) => {
        const start = new Date(p.startDate);
        const end = new Date(p.endDate);
        return p.productID === product.id && start <= today && end >= today;
      });
      var currentPrice = activePromo
        ? (product.price * (1 - activePromo.discount / 100)).toFixed(2)
        : product.price.toFixed(2);
      return sum + currentPrice * item.quantity;
    }, 0);
    totalDisplay.text(`$${total.toFixed(2)}`);
    totalAmount = total;
  }
};

$(document).ready(() => {
  products = JSON.parse(localStorage.getItem("products")) || [];
  unselectedProducts = [...products];
  customers = JSON.parse(localStorage.getItem("customers")) || [];
  promos = JSON.parse(localStorage.getItem("promos")) || [];

  customers.forEach((customer) => {
    customerOptions.append(
      $("<option>", {
        value: customer.id,
        text: `${customer.firstname} ${customer.lastname}`,
      })
    );
  });

  displayProductList(unselectedProducts);
  displayOrderItemsList(orderItems);
  displayTotalOrderAmount();

  $("#add-order").submit((event) => {
    event.preventDefault();

    //Check if there are any items ordered
    //We can't add orders that doesn't have any product
    if (orderItems.length === 0) {
      $("#alert-message")
        .removeClass("alert-success alert-danger")
        .addClass("alert-danger")
        .show()
        .html(
          `<p>Cannot add order with no products. Please select a product from the list</p>`
        )
        .fadeIn(500)
        .delay(4000)
        .fadeOut(500);
      return;
    }

    //Get orders from localStorage
    orders = JSON.parse(localStorage.getItem("orders")) || [];

    //Create new Order object
    var customerID = parseInt(customerSelect.val());
    const newId = orders.length ? orders.at(-1).id + 1 : 1;
    const newOrder = new Order(newId, customerID);
    newOrder.total = totalAmount;
    orderItems.forEach((item) => newOrder.addOrderItem(item));

    //Update the product stock
    orderItems.forEach((oi) => {
      const productID = oi.productID;
      const product = products.find((p) => p.id === productID);
      product.stock -= oi.quantity;
    });

    orders.push(newOrder);

    var productsString = JSON.stringify(products);
    localStorage.setItem("products", productsString);

    var ordersString = JSON.stringify(orders);
    localStorage.setItem("orders", ordersString);

    var successMessage = "New order added!";
    window.location.href =
      "orders.html?message=" + encodeURIComponent(successMessage);
  });
});
