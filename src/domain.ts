//Part 1 — Interfaces: modelling the entities

//Exercise 1.1 — Money and Product
type Currency = "USD" | "EUR" | "GBP";

interface Money {
  amountInCents: number;
  currency: Currency;
}

interface Product {
  readonly id: string;
  name: string;
  price: Money;
  description?: string;
}

const productSample: Product = {
  id: "1",
  name: "Brand X",
  price: {
    amountInCents: 10000,
    currency: "USD",
  },
};

//@ts-expect-error
productSample.id = "2";

console.log(productSample);

//Exercise 1.2 — Customer and Address

interface Address {
  street: string;
  city: string;
  country: string;
  postalCode: string;
}

interface Customer {
  readonly id: string;
  name: string;
  email: string;
  shippingAddress: Address;
}

interface PremiumCustomer extends Customer {
  loyaltyTier: number;
}

const samplePremiumCustomer: PremiumCustomer = {
  id: "2",
  name: "Jed",
  email: "jed.lordy123@gmail.com",
  shippingAddress: {
    street: "Matumbo",
    city: "Lapu-Lapu City",
    country: "Philippines",
    postalCode: "6015",
  },
  loyaltyTier: 4,
};

const sampleCustomer: Customer = {
  id: "3",
  name: "Jasmine",
  email: "jasmine.lordy123@gmail.com",
  shippingAddress: {
    street: "paknaan",
    city: "Manduae City",
    country: "Philippines",
    postalCode: "6000",
  },
};

function greet(c: Customer) {
  console.log("Hello", c);
}

function greetPremium(pC: PremiumCustomer) {
  console.log("Welcome ", pC);
}

greet(samplePremiumCustomer);

//@ts-expect-error
greetPremium(sampleCustomer);

//Exercise 1.3 — LineItem and Order

interface LineItem {
  product: Product;
  quantity: number;
}

interface Order {
  readonly id: string;
  customer: Customer;
  items: LineItem[];
  createdAt: Date;
}

function orderTotal(order: Order): Money {
  const firstItem = order.items[0];

  if (!firstItem) throw new Error("No orders, can't calculate");

  let total = 0;
  for (const item of order.items) {
    total += item.product.price.amountInCents * item.quantity;
  }

  return {
    amountInCents: total,
    currency: firstItem.product.price.currency,
  };
}

//sample order
//
const items: LineItem[] = [];

for (let i = 0; i < 5; i++) {
  items[i] = {
    product: {
      id: "i" + i,
      name: "prod-" + i,
      price: {
        amountInCents: 1000 * i,
        currency: "USD",
      },
    },
    quantity: i,
  };

  console.log("Product-", i, ":", items[i]);
}

const sampleOrder: Order = {
  id: "ord-1",
  customer: sampleCustomer,
  items: items,
  createdAt: new Date(),
};

console.log("Total Order: ", orderTotal(sampleOrder));

//Part 2 - Generics: reusable building blocks

type Result<T, E = string> = { ok: false; error: E } | { ok: true; value: T };

function ok<T>(value: T): Result<T, never> {
  return {
    ok: true,
    value,
  };
}

console.log("test ok", ok("123"));

function err<Er>(error: Er): Result<never, Er> {
  return {
    ok: false,
    error,
  };
}

function parseQuantity(input: string): Result<number> {
  const converted = Number(input);
  if (Number.isNaN(converted) || converted < 0) return err("error");
  return ok(converted);
}

const result1 = parseQuantity("123");

console.log("----Now Testing the Descriminated Union-----");

//@ts-expect-error
console.log("Test no check: ", result1.value);
//@ts-expect-error
console.log("Test 2: ", result1.error);

if (result1.ok) console.log("Its ok: ", result1.value);
else console.log("Error: ", result1.error);

const result2 = parseQuantity("x123");

if (result2.ok) console.log("Hmm its ok: ", result2.value);
else console.log("Error: ", result2.error);

//Exercise 2.2. - A Paginated Wrapper

interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
}

function getPage<T>(all: T[], page: number, pageSize: number): Paginated<T> {
  const start = (page - 1) * pageSize;
  return {
    items: all.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems: all.length,
  };
}

const arrProduct: Product[] = [];

for (let i = 0; i < 5; i++) {
  arrProduct[i] = {
    id: "prod" + i,
    name: "Product " + i,
    price: {
      amountInCents: 2000,
      currency: "USD",
    },
  };
}

console.log("--------Array of Products----------");
console.log(arrProduct);
console.log("-----End of Array------");

console.log(" ===----Print Pagenated----===");
console.log(getPage(arrProduct, 2, 2));
console.log(getPage(arrProduct, 1, 3));
console.log(getPage(arrProduct, 2, 3));
console.log(getPage(arrProduct, 1, 2).items[0]);
console.log("-===----end-------");

const firstProd = getPage(arrProduct, 1, 2).items[0];

const arrCustomer: Customer[] = [];

for (let i = 0; i < 5; i++) {
  arrCustomer[i] = {
    email: i + "gmail.com",
    id: "cus" + i,
    name: "Customer " + i,
    shippingAddress: {
      city: "City " + i,
      country: "Country " + i,
      postalCode: "p-" + i,
      street: "street " + i,
    },
  };
}

console.log("--------Array of Customer----------");
console.log(arrCustomer);
console.log("-----End of Array------");

const firstCust = getPage(arrCustomer, 1, 2).items[0];

//Exercise 2.3 - A generic Repository

interface HasId {
  id: string;
}

interface Repository<T extends HasId> {
  getById(id: string): T | undefined;
  getAll(): T[];
  save(entity: T): void;
  remove(id: string): boolean;
}

const newMap = new Map<string, number>([
  ["1", 1],
  ["2", 2],
]);

class InMemoryRepository<T extends HasId> implements Repository<T> {
  private store = new Map<string, T>();

  getById(id: string): T | undefined {
    return this.store.get(id);
  }

  getAll(): T[] {
    return Array.from(this.store.values());
  }

  save(entity: T): void {
    this.store.set(entity.id, entity);
  }

  remove(id: string): boolean {
    return this.store.delete(id);
  }
}

const newProdRepo = new InMemoryRepository<Product>();

const anotherProd1: Product = {
  id: "1234",
  name: "Product 1",
  price: {
    amountInCents: 20000,
    currency: "USD",
  },
};

const anotherProd2: Product = {
  id: "12345",
  name: "Product 2",
  price: {
    amountInCents: 70000,
    currency: "USD",
  },
};

newProdRepo.save(anotherProd1);
newProdRepo.save(anotherProd2);

console.log("fetched Product repo: ", newProdRepo.getById("123456"));

console.log("----fetch all product repo----");
console.log(newProdRepo.getAll());

console.log("remove one product: ", newProdRepo.remove("12345"));
console.log("----after removing-----");
console.log(newProdRepo.getAll());

//@ts-expect-error
new InMemoryRepository<Money>();

//stretch

class ExtendedInMemoryRepository<
  T extends HasId,
> extends InMemoryRepository<T> {
  update(id: string, patch: Partial<T>): T | undefined {
    const toBeUpdated = this.getById(id);

    if (!toBeUpdated) return undefined;

    for (const key of Object.keys(patch) as Array<keyof T>) {
      toBeUpdated[key] = patch[key] as T[typeof key];
    }

    return toBeUpdated;
  }
}

//Exercise 3.1 - PaymentMethod

type PaymentMethod =
  | { kind: "card"; last4: string; expiry: string }
  | { kind: "paypal"; email: string }
  | { kind: "cash" };

function describePayment(p: PaymentMethod): string {
  switch (p.kind) {
    case "card":
      return "Cash received from card ending in " + p.last4;
    case "paypal":
      return "Cash received from " + p.email;
    case "cash":
      return "Cash Payment Received";
  }
}

type OrderState =
  | { status: "draft" }
  | { status: "placed"; placedAt: Date }
  | { status: "shipped"; trackingNumber: string }
  | { status: "delivered"; deliveredAt: Date }
  | { status: "cancelled"; reason: string };

function canCancel(state: OrderState): boolean {
  if (state.status === "draft" || state.status === "placed") return true;

  return false;
}

function ship(state: OrderState, trackingNumber: string): OrderState {
  if (state.status === "placed")
    return { ...state, status: "shipped", trackingNumber: trackingNumber };
  return state;
}
console.log("-----Can Cancel ------");
console.log("draft: ", canCancel({ status: "draft" }));
console.log("placed: ", canCancel({ status: "placed", placedAt: new Date() }));
console.log(
  "shipped: ",
  canCancel({ status: "shipped", trackingNumber: "sdjsdf13" }),
);
console.log(
  "delivered: ",
  canCancel({ status: "delivered", deliveredAt: new Date() }),
);
console.log(
  "cancelled: ",
  canCancel({ status: "cancelled", reason: "Found cheaper Alternative" }),
);

console.log("------- Ship --------");
console.log("draft: ", ship({ status: "draft" }, "123sfsdfsdf"));
console.log(
  "placed: ",
  ship({ status: "placed", placedAt: new Date() }, "1234sdfsdf"),
);
console.log(
  "shipped: ",
  ship({ status: "shipped", trackingNumber: "sdjsdf13" }, "123sdasd"),
);
console.log(
  "delivered: ",
  ship({ status: "delivered", deliveredAt: new Date() }, "1312sdfsdf"),
);
console.log(
  "cancelled: ",
  ship(
    { status: "cancelled", reason: "Found cheaper Alternative" },
    "1313fsdfsg",
  ),
);

//Exercise 3.3 - Exhaustiveness with assertNever

function assertNever(x: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(x)}`);
}

function statusLabel(state: OrderState): string {
  switch (state.status) {
    case "draft":
      return "Please finalize your order";

    case "placed":
      return "The seller will ship your order in 1-2 business days";

    case "shipped":
      return "You item will arrive within this week";

    case "delivered":
      return "Please rate the item";

    case "cancelled":
      return "Order has been cancelled";

    default:
      return assertNever(state);
  }
}

//Part 4 - Capstone: wirte it all together

function checkout(
  order: Order,
  payment: PaymentMethod,
): Result<OrderState, string> {
  if (order.items.length <= 0) return err("Order is empty");

  if (orderTotal(order).amountInCents === 0) return err("Order total is zero");

  return ok({
    status: "placed",
    placedAt: new Date(),
  });
}

const myPaymentMethod: PaymentMethod = {
  kind: "card",
  expiry: "12/29",
  last4: "3007",
};

const placedOrderRepo = new ExtendedInMemoryRepository<Order>();

console.log("My payment method: ", describePayment(myPaymentMethod));

const orderResult = checkout(sampleOrder, myPaymentMethod);

if (orderResult.ok) {
  console.log("Order Status: ", orderResult.value.status);
  placedOrderRepo.save(sampleOrder);
} else
  console.log(
    "An error occured while checking out you order: ",
    orderResult.error,
  );
