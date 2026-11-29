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
  { name: "Other locations", fee: 5000 },
] as const;
