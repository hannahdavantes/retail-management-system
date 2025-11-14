import { Product } from "./classes.js";

var products = [];
var orders = [];
var promos = [];

const LOW_STOCK_NUMBER = 5;

const tableBody = $("#product-table tbody");
const nameInput = $("#product_name");
const priceInput = $("#product_price");
const stockInput = $("#product_stock");
const idInput = $("#product_id");

const displayProducts = (products) => {
  //Reset table
  tableBody.empty();

  console.log(products);

  if (products.length > 0) {
    //Loop through the products array
    //and display each element as a row
    //on the products table
    products.forEach((product) => {
      //Get active promo for the product that is valid for today's date
      const today = new Date();
      const activePromo = promos.find((p) => {
        const start = new Date(p.startDate);
        const end = new Date(p.endDate);
        return p.productID === product.id && start <= today && end >= today;
      });
      //Determines what to display on discount column
      const discountCol = activePromo
        ? `${activePromo.discount}% (until ${activePromo.endDate})`
        : "No active promos";

      const newRow = $(`
      <tr>
        <td>${product.name}</td>
        <td>${product.stock}</td>
        <td>$${product.price.toFixed(2)}</td>
        <td>${discountCol}</td>
        <td>
        <div class="btn-action--group">
          <button type="button" class="btn-warn btn-edit" data-id="${
            product.id
          }">
            <i class="fa-solid fa-pen-to-square"></i>
            <span>Edit</span>
          </button>
          <button type="button" class="btn-danger btn-delete" data-id="${
            product.id
          }">
            <i class="fa-solid fa-trash"></i>
            <span>Delete</span>
          </button>
          </div>
        </td>
      </tr>
    `);
      tableBody.append(newRow);
    });
  } else {
    const emptyRow = $(`
      <tr>
        <td colspan="5">Use the form to add a product</td>
      </tr>
    `);

    emptyRow.css({
      "font-size": "2.4rem",
      height: "12rem",
    });

    tableBody.append(emptyRow);
  }

  //Notify if product has low quantity
  const lowStockProducts = products.filter(
    (product) => product.stock <= LOW_STOCK_NUMBER
  );
  if (lowStockProducts.length > 0) {
    const productNames = lowStockProducts.map((p) => p.name).join("<br>");
    $("#low-stock-message")
      .removeClass("alert-success alert-danger alert-warn")
      .addClass("alert-warn")
      .show()
      .html(`<p>Please restock the following items:<br>${productNames}</p>`)
      .fadeIn(500)
      .delay(4000)
      .fadeOut(500);
  }
};

$(document).ready(() => {
  products = JSON.parse(localStorage.getItem("products")) || [];
  promos = JSON.parse(localStorage.getItem("promos")) || [];
  orders = JSON.parse(localStorage.getItem("orders")) || [];

  //Hide cancel button
  $("#btn-cancel").hide();

  //Display products
  displayProducts(products);

  //Used jqueryvalidation plugin for form validation
  $("#add_product_form").validate({
    rules: {
      product_name: {
        required: true,
      },
      product_price: {
        required: true,
        number: true,
        min: 0,
      },
      product_stock: {
        required: true,
        digits: true,
        min: 1,
      },
    },
    messages: {
      product_name: {
        required: "Please enter a product name",
      },
      product_price: {
        required: "Please enter a price",
        number: "Price must be a number",
        min: "Price should be greater than 0",
      },
      product_stock: {
        required: "Please enter stock quantity",
        digits: "Stock must be a whole number",
        min: "Stock should be greater than 0",
      },
    },
    submitHandler: (form) => {
      //Get form values
      var idValue = parseInt(idInput.val()) || 0;
      var nameValue = nameInput.val();
      var priceValue = parseFloat(priceInput.val());
      var stockValue = parseInt(stockInput.val());
      var message;

      //If there is an ID of 0, it means that the product is new
      if (idValue === 0) {
        //Add an id by getting last ID of last product
        //If there is no products then we use id as 1
        const newId = products.length ? products.at(-1).id + 1 : 1;
        //Create new Product object by using the input values
        const newProduct = new Product(
          newId,
          nameValue,
          priceValue,
          stockValue
        );

        //Add new product to products
        products.push(newProduct);
        //Success message
        message = `${newProduct.name} successfully added!`;
      } else {
        //Get the product by ID
        var editProduct = products.find((product) => product.id === idValue);
        if (editProduct) {
          editProduct.name = nameValue;
          editProduct.price = priceValue;
          editProduct.stock = stockValue;
        }
        //Reset the id value on form to 0
        idInput.val(0);
        //Success message
        message = `${editProduct.name} updated`;
      }
      $("#alert-message")
        .removeClass("alert-success alert-danger")
        .addClass("alert-success")
        .show()
        .html(`<p>${message}</p>`)
        .fadeIn(500)
        .delay(3000)
        .fadeOut(500);

      //Convert the array to string then save the new products to localStorage
      var productsString = JSON.stringify(products);
      localStorage.setItem("products", productsString);

      //Redisplay products table
      displayProducts(products);

      //Reset the form
      form.reset();

      return false;
    },
  });
});

$(document).on("click", ".btn-edit", (event) => {
  const id = $(event.currentTarget).data("id");
  $("#btn-cancel")
    .off("click")
    .show()
    .click(() => {
      idInput.val(0);
      nameInput.val("");
      stockInput.val("");
      priceInput.val("");
      $("#btn-cancel").hide();
    });

  const product = products.find((product) => product.id === id);
  idInput.val(product.id);
  nameInput.val(product.name);
  stockInput.val(product.stock);
  priceInput.val(product.price);
});

$(document).on("click", ".btn-delete", (event) => {
  const id = $(event.currentTarget).data("id");
  const productName = products.find((product) => product.id === id).name;

  //Check if product is in orders
  //Product is not allowed to be deleted if it is included in orders
  const isInOrders = orders.some((order) =>
    order.orderItems?.some((item) => item.productID === id)
  );

  //We also check if there is a promo linked to product
  //Product is also not allowed to be deleted if it is included in promos
  const now = new Date();
  const isInPromos = promos.some(
    (promo) => promo.productID === id && new Date(promo.endDate) >= now
  );

  //Show error message
  if (isInOrders || isInPromos) {
    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-danger")
      .show()
      .html(
        `<p>Cannot delete ${productName} because it is linked to either orders or promos</p>`
      )
      .fadeIn(500)
      .delay(4000)
      .fadeOut(500);
    return;
  }

  var confirm = window.confirm(`Do you want to delete ${productName}?`);
  if (confirm) {
    products = products.filter((product) => product.id !== id);

    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-danger")
      .show()
      .html(`<p>${productName} has been deleted</p>`)
      .fadeIn(500)
      .delay(3000)
      .fadeOut(500);

    //Save the new products to localStorage
    var productsString = JSON.stringify(products);
    localStorage.setItem("products", productsString);

    //Reset the id value on form to 0
    idInput.val(0);

    //Redisplay products table
    displayProducts(products);
  }
});
