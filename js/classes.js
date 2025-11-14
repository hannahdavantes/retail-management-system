export class Customer {
  constructor(id, firstname, lastname, email, homeaddress) {
    this.id = id;
    this.firstname = firstname;
    this.lastname = lastname;
    this.email = email;
    this.homeaddress = homeaddress;
    this.orders = [];
  }
  addOrders(order) {
    this.orders.push(order);
  }
}

export class Order {
  constructor(
    id,
    customerID,
    status = "processing",
    orderDate = new Date(),
    total = 0
  ) {
    this.id = id;
    this.customerID = customerID;
    this.status = status;
    this.orderDate = orderDate.toISOString().split("T")[0];
    this.orderItems = [];
    this.total = total;
  }

  addOrderItem(orderItem) {
    this.orderItems.push(orderItem);
  }
}

export class OrderItem {
  constructor(id, productID, quantity) {
    this.id = id;
    this.productID = productID;
    this.quantity = quantity;
  }
}

export class Product {
  constructor(id, name, price, stock, promos = []) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.stock = stock;
    this.promos = promos;
  }

  addPromo(promo) {
    this.promos.push(promo);
  }

  removePromo(id) {
    this.promos.filter((promo) => promo.id !== id);
  }
}
export class Promo {
  constructor(id, productID, discount, startDate, endDate) {
    this.id = id;
    this.productID = productID;
    this.discount = discount;
    this.startDate = startDate;
    this.endDate = endDate;
  }
}
