import { expect, it, vi } from "vitest";
import { POST } from "../src/app/shop/checkout/route";
import { flutterwave } from "@/features/payments/flutterwave";
vi.mock("@/features/payments/flutterwave", () => ({ flutterwave: vi.fn() }));

function checkout(method: string) {
  const body = new URLSearchParams({
    name: "Test", email: "test@example.com", phone: "08000000000",
    address: "1 Sample Road", city: "Abuja", state: "FCT",
    quantity: "2", deliveryArea: "Kubwa", method,
  });
  return POST(new Request("https://example.com/shop/checkout", {
    method: "POST", body, headers: { origin: "https://example.com" },
  }));
}

it("rejects payment on delivery", async () => {
  expect((await checkout("delivery")).status).toBe(400);
  expect(flutterwave).not.toHaveBeenCalled();
});

it("starts online payment for the bundle and delivery fee", async () => {
  const link = "https://checkout.flutterwave.com/v3/hosted/pay/example";
  vi.mocked(flutterwave).mockResolvedValue({ link });
  const response = await checkout("online");
  expect(await response.json()).toEqual({ url: link });
  expect(flutterwave).toHaveBeenCalledWith("/payments", expect.objectContaining({ amount: 20000 }));
});
