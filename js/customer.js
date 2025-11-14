import { Customer } from "./classes.js";

var customers = [];
var orders = [];

const tableBody = $("#customer-table tbody");
const fNameInput = $("#customer_fname");
const lNameInput = $("#customer_lname");
const emailInput = $("#customer_email");
const homeAddressInput = $("#customer_homeaddress");
const idInput = $("#customer_id");

//Method that displays customers on the table
const displayCustomers = (customers) => {
  //Reset table just in case it has existing rows
  tableBody.empty();

  //Display the customers if it exists
  if (customers.length > 0) {
    //Loop through the products array
    //and display each element as a row
    //on the products table
    customers.forEach((customer) => {
      const newRow = $(`
      <tr>
        <td>${customer.firstname} ${customer.lastname}</td>
        <td>${customer.email}</td>
        <td>${customer.homeaddress}</td>
        <td>
          <div class="btn-action--group">
            <button type="button" class="btn-warn btn-edit" data-id="${customer.id}">
              <i class="fa-solid fa-pen-to-square"></i>
              <span>Edit</span>
            </button>
            <button type="button" class="btn-danger btn-delete" data-id="${customer.id}">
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
    //If there are no customers, we display a message
    const emptyRow = $(`
      <tr>
        <td colspan="4">Use the form to add a customer</td>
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
  //Check localStorage if customers and orders exist
  //If not then initialize it to an empty array
  customers = JSON.parse(localStorage.getItem("customers")) || [];
  orders = JSON.parse(localStorage.getItem("orders")) || [];

  //Hide cancel button
  $("#btn-cancel").hide();

  //Display the customers
  displayCustomers(customers);

  //Used jqueryvalidation plugin for form validation
  $("#add_customer_form").validate({
    rules: {
      customer_fname: {
        required: true,
      },
      customer_lname: {
        required: true,
      },
      customer_email: {
        required: true,
        email: true,
      },
      customer_homeaddress: {
        required: true,
      },
    },
    messages: {
      customer_fname: {
        required: "Please enter the first name",
      },
      customer_lname: {
        required: "Please enter the last name",
      },
      customer_email: {
        required: "Please enter the email",
        email: "Please enter a valid email",
      },
      customer_homeaddress: {
        required: "Please enter a home address",
      },
    },
    submitHandler: (form) => {
      //Get form values
      var idValue = parseInt(idInput.val()) || 0;
      var fNameValue = fNameInput.val();
      var lNameValue = lNameInput.val();
      var emailValue = emailInput.val();
      var homeAddressValue = homeAddressInput.val();
      var message;

      //If there is an ID of 0, it means that the product is new
      if (idValue === 0) {
        //Add an id by getting last ID of last product
        //If there is no products then we use id as 1
        const newId = customers.length ? customers.at(-1).id + 1 : 1;
        //Create new Product object by using the input values
        const newCustomer = new Customer(
          newId,
          fNameValue,
          lNameValue,
          emailValue,
          homeAddressValue
        );

        //Add new product to products
        customers.push(newCustomer);

        //Success message
        message = `${newCustomer.firstname} ${newCustomer.lastname} successfully added!`;
      } else {
        //Get the product by ID
        var editCustomer = customers.find((c) => c.id === idValue);
        if (editCustomer) {
          editCustomer.firstname = fNameValue;
          editCustomer.lastname = lNameValue;
          editCustomer.email = emailValue;
          editCustomer.homeaddress = homeAddressValue;
        }
        //Reset the id value on form to 0
        idInput.val(0);
        //Success message
        message = `${editCustomer.firstname} ${editCustomer.lastname} updated`;
      }

      //Show alert message
      $("#alert-message")
        .removeClass("alert-success alert-danger")
        .addClass("alert-success")
        .show()
        .html(`<p>${message}</p>`)
        .fadeIn(500)
        .delay(3000)
        .fadeOut(500);

      //Convert the array to string then save the new products to localStorage
      var customersString = JSON.stringify(customers);
      localStorage.setItem("customers", customersString);

      //Redisplay products table
      displayCustomers(customers);

      //Reset the form
      form.reset();

      //return false means prevent default form submission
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
      fNameInput.val("");
      lNameInput.val("");
      emailInput.val("");
      homeAddressInput.val("");
      $("#btn-cancel").hide();
    });

  const customer = customers.find((customer) => customer.id === id);
  idInput.val(customer.id);
  fNameInput.val(customer.firstname);
  lNameInput.val(customer.lastname);
  emailInput.val(customer.email);
  homeAddressInput.val(customer.homeaddress);
});

$(document).on("click", ".btn-delete", (event) => {
  const id = $(event.currentTarget).data("id");
  const customerToDelete = customers.find((customer) => customer.id === id);
  const customerName =
    customerToDelete.firstname + " " + customerToDelete.lastname;

  //Check if customer has orders
  //Customers are not allowed to be deleted if they have existing orders
  const hasOrders = orders.some((order) => order.customerID === id);
  if (hasOrders) {
    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-danger")
      .show()
      .html(
        `<p>Cannot delete ${customerName} because they have existing orders</p>`
      )
      .fadeIn(500)
      .delay(4000)
      .fadeOut(500);
    return; // Stop here, don't delete
  }

  //If they dont have orders then we can safely delete them
  var confirm = window.confirm(`Do you want to delete ${customerName}?`);
  if (confirm) {
    customers = customers.filter((customer) => customer.id !== id);

    $("#alert-message")
      .removeClass("alert-success alert-danger")
      .addClass("alert-danger")
      .show()
      .html(`<p>${customerName} has been deleted</p>`)
      .fadeIn(500)
      .delay(3000)
      .fadeOut(500);

    //Save the new products to localStorage
    var customersString = JSON.stringify(customers);
    localStorage.setItem("customers", customersString);

    //Reset the id value on form to 0
    idInput.val(0);

    //Redisplay products table
    displayCustomers(customers);
  }
});
