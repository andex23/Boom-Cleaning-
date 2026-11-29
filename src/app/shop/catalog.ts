export const bundles = [
  { quantity: 1, price: 10000 },
  { quantity: 2, price: 18000 },
  { quantity: 3, price: 26000 },
] as const;

export const formatPrice = (price: number) => "₦" + price.toLocaleString("en-NG");

export const deliveryPaymentNote = "Pay for the paste and delivery together, online or when your order arrives.";

export const deliveryAreas = [
  { name: "Kubwa", fee: 2000 },
  { name: "Gwarinpa", fee: 3500 },
  ...[
    "Abaji", "Apo", "Asokoro", "Asokoro Extension", "Bwari", "Central Business District",
    "Chika", "Dakibiyu", "Dakwo", "Dape", "Dei-Dei", "Duboyi", "Durumi", "Dutse",
    "Gaduwa", "Galadimawa", "Garki 1", "Garki 2", "Gishiri", "Gudu", "Guzape",
    "Gwagwalada", "Idu", "Jabi", "Jahi", "Jikwoyi", "Kabusa", "Kado", "Kafe",
    "Karmo", "Karu", "Katampe", "Katampe Extension", "Kaura",
    "Kuje", "Kwali", "Life Camp", "Lokogoma", "Lugbe", "Mabushi", "Maitama",
    "Maitama Extension", "Mbora", "Mpape", "Nyanya", "Piwoyi", "Utako", "Wumba",
    "Wuse 1", "Wuse 2", "Wuye",
  ].map(name => ({ name, fee: 5000 })),
  { name: "Other locations", fee: 5000 },
] as const;
