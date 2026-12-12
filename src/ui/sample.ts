// Fictional NDJSON, opened by the same parser as dropped files.
export const SAMPLE_LOG = String.raw`{"timestamp":"2026-10-01T09:14:02.103Z","level":"INFO","logger":"orders.Application","message":"Orders service started in 2.48 s on port 8080"}
{"timestamp":"2026-10-01T09:14:02.125Z","level":"DEBUG","logger":"db.ConnectionPool","message":"Connected to orders-db with 12 idle connections"}
{"timestamp":"2026-10-01T09:14:02.309Z","level":"INFO","logger":"events.OrderConsumer","message":"Subscribed to orders.created and orders.updated"}
{"timestamp":"2026-10-01T09:14:03.200Z","level":"INFO","logger":"http.AccessLog","message":"GET /health 200 OK (4 ms)"}
{"timestamp":"2026-10-01T09:14:05.116Z","level":"INFO","logger":"orders.OrderResource","message":"POST /api/orders  customer=C-1472","traceId":"933bc470e45b4112"}
{"timestamp":"2026-10-01T09:14:05.128Z","level":"DEBUG","logger":"orders.Inventory","message":"Reserved 2 units of SKU-1042","traceId":"933bc470e45b4112"}
{"timestamp":"2026-10-01T09:14:05.153Z","level":"INFO","logger":"orders.CheckoutService","message":"Order created: {\"orderId\":\"ORD-48215\",\"total\":64.2,\"currency\":\"EUR\"}","traceId":"933bc470e45b4112"}
{"timestamp":"2026-10-01T09:14:06.958Z","level":"WARN","logger":"payment.PaymentClient","message":"Slow response from payment provider (1805 ms)","traceId":"933bc470e45b4112","durationMs":1805}
{"timestamp":"2026-10-01T09:14:06.960Z","level":"INFO","logger":"events.OrderProducer","message":"Published OrderPaid event for ORD-48215","traceId":"933bc470e45b4112"}
{"timestamp":"2026-10-01T09:14:06.961Z","level":"INFO","logger":"http.AccessLog","message":"POST /api/orders 201 Created (1845 ms)","traceId":"933bc470e45b4112"}
{"timestamp":"2026-10-01T09:14:09.028Z","level":"DEBUG","logger":"cache.ProductCache","message":"Refreshed 214 product entries (38 ms)"}
{"timestamp":"2026-10-01T09:14:10.310Z","level":"INFO","logger":"orders.OrderResource","message":"POST /api/orders  customer=C-1628","traceId":"cd08b8371c0c4e86"}
{"timestamp":"2026-10-01T09:14:10.312Z","level":"INFO","logger":"orders.CheckoutService","message":"Order created: {\"orderId\":\"ORD-48216\",\"total\":118.5,\"currency\":\"EUR\"}","traceId":"cd08b8371c0c4e86"}
{"timestamp":"2026-10-01T09:14:10.429Z","level":"ERROR","logger":"orders.CheckoutService","message":"Checkout failed for ORD-48216: payment declined","traceId":"cd08b8371c0c4e86","orderId":"ORD-48216","stack_trace":"payment.PaymentDeclinedException: Payment required (402)\n\tat payment.PaymentClient.charge(PaymentClient.java:88)\n\tat orders.CheckoutService.checkout(CheckoutService.java:142)\n\tat orders.OrderResource.placeOrder(OrderResource.java:61)"}
{"timestamp":"2026-10-01T09:14:10.431Z","level":"INFO","logger":"orders.Inventory","message":"Released reservation for ORD-48216","traceId":"cd08b8371c0c4e86"}
{"timestamp":"2026-10-01T09:14:10.433Z","level":"INFO","logger":"http.AccessLog","message":"POST /api/orders 402 Payment Required (123 ms)","traceId":"cd08b8371c0c4e86"}
{"timestamp":"2026-10-01T09:14:11.008Z","level":"WARN","logger":"events.OrderConsumer","message":"Consumer lag reached 120 messages on partition 3","partition":3,"lag":120}
{"timestamp":"2026-10-01T09:14:11.298Z","level":"DEBUG","logger":"events.OrderConsumer","message":"Committed offset 89342 on partition 3"}
{"timestamp":"2026-10-01T09:14:12.212Z","level":"INFO","logger":"http.AccessLog","message":"GET /api/orders/ORD-48215 200 OK (23 ms)"}
{"timestamp":"2026-10-01T09:14:13.201Z","level":"INFO","logger":"http.AccessLog","message":"GET /health 200 OK (5 ms)"}`;
