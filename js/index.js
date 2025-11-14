import { Product, Customer, Order, OrderItem, Promo } from "./classes.js";

var products = [];
var orders = [];
var promos = [];

const initialProducts = [
  new Product(1, "Wireless Mouse", 25.99, 40),
  new Product(2, "Mechanical Keyboard", 89.5, 25),
  new Product(3, "27-inch Monitor", 229.99, 15),
  new Product(4, "USB-C Hub", 34.99, 50),
  new Product(5, "External Hard Drive 1TB", 74.99, 30),
  new Product(6, "Bluetooth Headphones", 59.99, 20),
  new Product(7, "Webcam 1080p", 49.99, 18),
  new Product(8, "Gaming Chair", 199.99, 5),
  new Product(9, "LED Desk Lamp", 39.99, 5),
  new Product(10, "Portable Speaker", 69.99, 20),
];

const initialCustomers = [
  new Customer(
    1,
    "Aria",
    "Bennett",
    "aria.bennett@example.com",
    "245 Sunset Blvd, Toronto, ON M4C 1A1"
  ),
  new Customer(
    2,
    "Liam",
    "Chen",
    "liam.chen@example.com",
    "45 Oakwood Ave, Vancouver, BC V5K 2N4"
  ),
  new Customer(
    3,
    "Sophia",
    "Martinez",
    "sophia.m@example.com",
    "78 Pine Blvd, Calgary, AB T2P 3G6"
  ),
  new Customer(
    4,
    "Noah",
    "Patel",
    "noah.patel@example.com",
    "90 Elm Crescent, Winnipeg, MB R3C 4T9"
  ),
  new Customer(
    5,
    "Ava",
    "Nguyen",
    "ava.nguyen@example.com",
    "12 Birch Road, Ottawa, ON K1P 5G3"
  ),
  new Customer(
    6,
    "Ethan",
    "Lopez",
    "ethan.lopez@example.com",
    "67 Willow Lane, Edmonton, AB T5J 2Z2"
  ),
  new Customer(
    7,
    "Mia",
    "Johnson",
    "mia.johnson@example.com",
    "33 Cedar Way, Halifax, NS B3H 1Y7"
  ),
  new Customer(
    8,
    "Oliver",
    "Khan",
    "oliver.khan@example.com",
    "8 Spruce Drive, Saskatoon, SK S7K 3J9"
  ),
  new Customer(
    9,
    "Isabella",
    "Smith",
    "isabella.smith@example.com",
    "50 Redwood Court, Montreal, QC H2X 4E8"
  ),
  new Customer(
    10,
    "Lucas",
    "Garcia",
    "lucas.garcia@example.com",
    "22 Aspen Street, St. John’s, NL A1C 2L5"
  ),
];

const date = new Date();
const today = date.toISOString().split("T")[0];
date.setDate(date.getDate() + 5);
const fiveDaysLater = date.toISOString().split("T")[0];
date.setDate(date.getDate() + 7);
const twelveDaysLater = date.toISOString().split("T")[0];
date.setDate(date.getDate() + 15);
const twentySevenDaysLater = date.toISOString().split("T")[0];

const promo1 = new Promo(1, 1, 10, today, fiveDaysLater);
const promo2 = new Promo(2, 2, 25, twelveDaysLater, twentySevenDaysLater);

initialProducts[0].addPromo(promo1);
initialProducts[1].addPromo(promo2);

const initialPromos = [promo1, promo2];

const order1 = new Order(1, 1);
order1.addOrderItem(new OrderItem(1, 3, 1));
order1.addOrderItem(new OrderItem(2, 4, 1));
order1.addOrderItem(new OrderItem(3, 5, 1));
order1.total = 339.97;

const order2 = new Order(2, 2);
order2.addOrderItem(new OrderItem(1, 6, 1));
order2.addOrderItem(new OrderItem(2, 7, 1));
order2.addOrderItem(new OrderItem(3, 8, 1));
order2.total = 184.97;

const initialOrders = [order1, order2];

const loadInitialData = () => {
  //Load promos
  var storedPromos = localStorage.getItem("promos");
  if (!storedPromos) {
    var promosString = JSON.stringify(initialPromos);
    localStorage.setItem("promos", promosString);
  }

  //Load products
  var storedProducts = localStorage.getItem("products");
  //If "products" is not saved in localStorage,
  //We use initialProducts and store it in localStorage
  if (!storedProducts) {
    var productsString = JSON.stringify(initialProducts);
    localStorage.setItem("products", productsString);
  }
  //Load customers
  //Check localStorage if customers is stored
  var storedCustomers = localStorage.getItem("customers");
  //If "customers" is not saved in localStorage,
  //We use initialCustomers and store it in localStorage
  if (!storedCustomers) {
    var customersString = JSON.stringify(initialCustomers);
    localStorage.setItem("customers", customersString);
  }

  var storedOrders = localStorage.getItem("orders");
  if (!storedOrders) {
    var ordersString = JSON.stringify(initialOrders);
    localStorage.setItem("orders", ordersString);
  }
};

$(document).ready(() => {
  //Load initial data
  loadInitialData();

  //Check localStorage if products, promos and orders exists
  products = JSON.parse(localStorage.getItem("products")) || [];
  promos = JSON.parse(localStorage.getItem("promos")) || [];
  orders = JSON.parse(localStorage.getItem("orders")) || [];

  //Get product count
  $("#product-count").text(products.length);

  //Get low stock products
  const LOW_STOCK_NUMBER = 5;
  //Get all products with less than 5 stock
  const lowStockProducts = products
    .filter((product) => product.stock <= LOW_STOCK_NUMBER)
    .sort((a, b) => a.stock - b.stock);

  //Get the 3
  const top3LowProducts = lowStockProducts.slice(0, 3);

  const ul = $("#low-stock");
  if (top3LowProducts.length > 0) {
    top3LowProducts.map((product) => {
      ul.append(`<li>${product.name}</li>`);
    });
  } else {
    ul.append("All products have sufficient stock levels");
  }

  //Count total quantity per product
  //productCountTally has the product ID as the key and quantity as the value
  const productCountTally = {};

  //Loop through each orders
  orders.forEach((order) => {
    //Each order has a list of orderItems which contains the product and quantity ordered
    order.orderItems.forEach((item) => {
      //product ID as key
      //quantity as value
      //we update the tally by adding each order items's quantity
      productCountTally[item.productID] =
        (productCountTally[item.productID] || 0) + item.quantity;
    });
  });

  //Convert the object to array so we can use Object.entries
  //The array would look like this: ["1", 5]
  //index 0 is ID then index 1 is quantity
  //So we sort by index 1
  const sortedProductsByQuantity = Object.entries(productCountTally).sort(
    (a, b) => b[1] - a[1]
  );

  //Take only the top 3
  const top3Products = sortedProductsByQuantity.slice(0, 3);

  //Display the top 3
  top3Products.forEach(([id]) => {
    const product = products.find((p) => p.id == id);
    if (product) {
      $("#hottest-products").append(`<li>${product.name}</li>`);
    }
  });

  //Get total sales
  const totalOrderAmount = orders.reduce((sum, order) => sum + order.total, 0);
  $("#total-sales").text(`$${totalOrderAmount.toFixed(2)}`);
});
