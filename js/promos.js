import { Product, Promo } from "./classes.js";

var products = [];
var promos = [];

const tableBody = $("#promos-table tbody");
const idInput = $("#promo-id");
const productOptions = $("#product-list");
const discountOptions = $("#discount-list");
const promoStartDateInput = $("#promo-start-date");
const promoEndDateInput = $("#promo-end-date");

const displayPromos = (promos) => {
  //Reset table
  tableBody.empty();

  if (promos.length > 0) {
    //Sort the promo by product and then start date
    const sortedPromos = [...promos].sort((a, b) => {
      const productA = products.find((p) => p.id === a.productID).name;
      const productB = products.find((p) => p.id === b.productID).name;
      if (productA < productB) {
        return -1;
      }
      if (productA > productB) {
        return 1;
      }
      //If same product then we sort by start date
      const dateA = new Date(a.startDate);
      const dateB = new Date(b.startDate);

      return dateA - dateB;
    });

    //Loop through the sorted promos array
    //and display each element as a row
    //on the products table
    sortedPromos.forEach((promo) => {
      const product = products.find((p) => p.id === promo.productID);
      const newRow = $(`
      <tr>
        <td>${product.name}</td>
        <td>${promo.discount}%</td>
        <td>${promo.startDate}</td>
        <td>${promo.endDate}</td>
        <td>
          <div class="btn-action--group">
            <button type="button" class="btn-warn btn-edit" data-id="${promo.id}">
              <i class="fa-solid fa-pen-to-square"></i>
              <span>Edit</span>
            </button>
            <button type="button" class="btn-danger btn-delete" data-id="${promo.id}">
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
        <td colspan="5">Use the form below to add a promo</td>
      </tr>
    `);

    emptyRow.css({
      "font-size": "2.4rem",
      height: "12rem",
    });

    tableBody.append(emptyRow);
  }
};

$(document).ready(() => {
  //When we read from localStorage, the object returned is just an array of plain Javascript objects
  //So we convert each of the JavaScript object to Product
  //So now when we use map, it will now return array of Product objects
  //Need to do this so we can utilize the addPromo() on Product class
  const storedProducts = JSON.parse(localStorage.getItem("products")) || [];
  const storedPromos = JSON.parse(localStorage.getItem("promos")) || [];

  products = storedProducts.map(
    (p) => new Product(p.id, p.name, p.stock, p.price, p.promos || [])
  );

  promos = storedPromos.map(
    (p) => new Promo(p.id, p.productID, p.discount, p.startDate, p.endDate)
  );

  products.forEach((product) => {
    productOptions.append(
      $("<option>", {
        value: product.id,
        text: `${product.name}`,
      })
    );
  });

  for (let i = 5; i <= 90; i += 5) {
    discountOptions.append(`<option value="${i}">${i}%</option>`);
  }

  const today = new Date().toISOString().split("T")[0];
  promoStartDateInput.attr("min", today);
  promoStartDateInput.val(today);
  promoEndDateInput.attr("min", today);
  promoEndDateInput.val(today);

  //This will ensure that the end date is after the start date
  promoStartDateInput.on("change", function () {
    const startDate = $(this).val();
    promoEndDateInput.attr("min", startDate);

    if (promoEndDateInput.val() < startDate) {
      promoEndDateInput.val(startDate);
    }
  });

  displayPromos(promos);

  // Create a  custom validation method to check if end date is after start date
  $.validator.addMethod(
    "greaterThanStartDate",
    function (value, element, param) {
      const startDate = $(param).val();
      return !startDate || !value || new Date(value) >= new Date(startDate);
    },
    "End date must be greater than or equal to start date."
  );

  $("#add-promos-form").validate({
    rules: {
      promo_product_list: {
        required: true,
      },
      discount_list: {
        required: true,
      },
      promo_start_date: {
        required: true,
        date: true,
      },
      promo_end_date: {
        required: true,
        date: true,
        greaterThanStartDate: "#promo-start-date",
      },
    },
    messages: {
      promo_product_list: "Please select a product",
      discount_list: "Please select a discount",
      promo_start_date: "Please choose a start date",
      promo_end_date: {
        required: "Please choose an end date",
        greaterThanStartDate:
          "End date must be after or equal to the start date",
      },
    },
    submitHandler: (form) => {
      //Get form values
      var idValue = parseInt(idInput.val()) || 0;
      var productSelectValue = parseInt(productOptions.val());
      console.log(productSelectValue);
      var discountSelectValue = parseInt(discountOptions.val());
      var promoStartDateValue = promoStartDateInput.val();
      var promoEndDateValue = promoEndDateInput.val();
      var message = "";

      //Check if there is already a promo that overlaps with start/end date of promos
      const isConflict = promos.some((p) => {
        //Skip the currently promo (if editing)
        if (p.id === idValue) return false;

        //Check if there is already a product
        const sameProduct = p.productID === productSelectValue;
        //Check if start/end date overlaps
        const overlap =
          new Date(p.startDate) <= new Date(promoEndDateValue) &&
          new Date(p.endDate) >= new Date(promoStartDateValue);

        return sameProduct && overlap;
      });

      if (isConflict) {
        $("#alert-message")
          .removeClass("alert-success alert-danger")
          .addClass("alert-danger")
          .show()
          .html(
            `<p>This product already has a promo that overlaps this date range.</p>`
          )
          .fadeIn(500)
          .delay(3000)
          .fadeOut(500);

        //Cancel the add/edit
        return false;
      }

      if (idValue === 0) {
        const newId = promos.length ? promos.at(-1).id + 1 : 1;
        //Create new promo object
        const newPromo = new Promo(
          newId,
          productSelectValue,
          discountSelectValue,
          promoStartDateValue,
          promoEndDateValue
        );

        //Add new promo to array
        promos.push(newPromo);

        //Add promo to promo list on product
        const product = products.find((p) => p.id === newPromo.productID);
        console.log("Product found:", product);
        console.log("Type of addPromo:", typeof product.addPromo);
        console.log("Is promos array valid:", Array.isArray(promos));
        product.addPromo(newPromo);

        //Set success message
        message = "New promo has been added";
      } else {
        //Get the promo by ID
        var editPromo = promos.find((promo) => promo.id === idValue);
        if (editPromo) {
          editPromo.productID = productSelectValue;
          editPromo.discount = discountSelectValue;
          editPromo.startDate = promoStartDateValue;
          editPromo.endDate = promoEndDateValue;
        }

        idInput.val(0);
        message = "Promo updated!";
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
      var promosString = JSON.stringify(promos);
      localStorage.setItem("promos", promosString);
      var productsString = JSON.stringify(products);
      localStorage.setItem("products", productsString);

      //Redisplay promos
      displayPromos(promos);
      //Reset the form
      form.reset();

      return false;
    },
  });
});

$("#btn-cancel").click(() => {
  const today = new Date().toISOString().split("T")[0];
  idInput.val(0);
  productOptions.val("");
  discountOptions.val("");
  promoStartDateInput.val(today);
  promoEndDateInput.val(today);
  $("#btn-cancel").hide();
});

$(document).on("click", ".btn-edit", (event) => {
  const id = $(event.currentTarget).data("id");
  const promo = promos.find((promo) => promo.id === id);

  idInput.val(promo.id);
  productOptions.val(promo.productID);
  discountOptions.val(promo.discount);
  promoStartDateInput.val(promo.startDate);
  promoEndDateInput.val(promo.endDate);

  $("#btn-cancel").show();
});

$(document).on("click", ".btn-delete", (event) => {
  const id = $(event.currentTarget).data("id");
  const promo = promos.find((promo) => promo.id === id);
  const promoDiscount = promo.discount;
  const product = products.find((product) => product.id === promo.productID);
  const productName = product.name;

  var confirm = window.confirm(
    `Do you want to delete the ${promoDiscount}% discount for  ${productName}?`
  );
  if (confirm) {
    //Delete from promos array
    promos = promos.filter((promo) => promo.id !== id);

    //Remove from promo list of product
    product.removePromo(id);

    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-danger")
      .show()
      .html(
        `<p>${promoDiscount}% discount for  ${productName} has been deleted</p>`
      )
      .fadeIn(500)
      .delay(3000)
      .fadeOut(500);

    //Save the new products to localStorage
    var promosString = JSON.stringify(promos);
    localStorage.setItem("promos", promosString);

    //Reset the id value on form to 0
    idInput.val(0);

    //Redisplay products table
    displayPromos(promos);
  }
});
