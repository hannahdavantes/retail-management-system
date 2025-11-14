var orders = [];
var customers = [];
var products = [];

const tableBody = $("#order-table tbody");

const displayOrders = (orders) => {
  //Reset table
  tableBody.empty();

  if (orders.length > 0) {
    //Loop through the products array
    //and display each element as a row
    //on the products table
    orders.forEach((order) => {
      const customer = customers.find((c) => c.id === order.customerID);
      const customerName = customer
        ? `${customer.firstname} ${customer.lastname}`
        : "Unknown Customer";
      const newRow = $(`
      <tr>
        <td>${order.id}</td>
        <td>${customerName}</td>
        <td>${order.status}</td>
        <td>
        <div class="btn-action--group">
            <button type="button" class="btn-warn btn-view" data-id="${
              order.id
            }">
              <i class="fa-solid fa-eye"></i>
              <span>View Order</span>
            </button>
            ${
              order.status === "shipped"
                ? `<button type="button" class="btn-danger btn-delete" data-id="${order.id}">
                    <i class="fa-solid fa-trash"></i>
                    <span>Delete</span>
                  </button>`
                : `<button type="button" class="btn-danger btn-mark-ship" data-id="${order.id}">
                    <i class="fa-solid fa-paper-plane"></i>
                    <span>Mark as shipped</span>
                  </button>`
            }
          </div>
        </td>
      </tr>
    `);

      tableBody.append(newRow);
    });
  } else {
    const emptyRow = $(`
      <tr>
        <td colspan="4">Click button below to add an order</td>
      </tr>
    `);

    emptyRow.css({
      "font-size": "2.4rem",
      height: "12rem",
    });

    tableBody.append(emptyRow);
  }
};

//add click handler on view order button
$(document).on("click", ".btn-view", (e) => {
  const id = $(e.currentTarget).data("id");
  window.location.href = `viewOrder.html?id=${id}`;
});

$(document).on("click", ".btn-mark-ship", (e) => {
  const id = $(e.currentTarget).data("id");

  //Change order status to shipped
  const order = orders.find((o) => o.id === id);
  order.status = "shipped";
  localStorage.setItem("orders", JSON.stringify(orders));

  //Redisplay orders
  displayOrders(orders);

  //Success message
  $("#alert-message")
    .removeClass("alert-success alert-danger")
    .addClass("alert-success")
    .show()
    .html(`<p>Order #${id} marked as shipped</p>`)
    .fadeIn(500)
    .delay(2000)
    .fadeOut(500);
});

$(document).on("click", ".btn-delete", (e) => {
  const id = $(e.currentTarget).data("id");

  if (confirm(`Are you sure you want to delete Order #${id}?`)) {
    // Remove from array and localStorage
    orders = orders.filter((o) => o.id !== id);
    localStorage.setItem("orders", JSON.stringify(orders));

    //Redisplay orders
    displayOrders(orders);

    $("#alert-message")
      .removeClass("alert-success")
      .addClass("alert-danger")
      .show()
      .html(`<p>Order #${id} deleted</p>`)
      .fadeIn(500)
      .delay(2000)
      .fadeOut(500);
  }
});

$(document).ready(() => {
  orders = JSON.parse(localStorage.getItem("orders")) || [];
  customers = JSON.parse(localStorage.getItem("customers")) || [];

  //Get query parameters
  const urlParams = new URLSearchParams(window.location.search);
  var message = urlParams.get("message");

  if (message) {
    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-success")
      .show()
      .html(`<p>${message}</p>`)
      .fadeIn(500)
      .delay(3000)
      .fadeOut(500);
  }
  //Display products
  displayOrders(orders);
});
