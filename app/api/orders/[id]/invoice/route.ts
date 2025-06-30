import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order, { IOrderItem } from "@/models/Order";
import { authenticateUser } from "@/utils/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticateUser(req);
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    // Find order
    const order = await Order.findById(params.id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check if user owns this order
    if (order.userId.toString() !== user.userId) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Generate premium HTML invoice
    const invoiceHtml = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Invoice - ${order.orderNumber}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }

            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              background: #f8fafc;
              padding: 20px;
            }

            .invoice-container {
              max-width: 800px;
              margin: 0 auto;
              background: white;
              border-radius: 12px;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
              overflow: hidden;
            }

            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 40px;
              text-align: center;
            }

            .header h1 {
              font-size: 2.5rem;
              font-weight: 700;
              margin-bottom: 8px;
              letter-spacing: -0.5px;
            }

            .header .tagline {
              font-size: 1.1rem;
              opacity: 0.9;
              font-weight: 300;
            }

            .invoice-badge {
              background: rgba(255, 255, 255, 0.2);
              padding: 8px 20px;
              border-radius: 25px;
              font-size: 0.9rem;
              font-weight: 600;
              margin-top: 15px;
              display: inline-block;
            }

            .content {
              padding: 40px;
            }

            .invoice-details {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 40px;
              margin-bottom: 40px;
              padding-bottom: 30px;
              border-bottom: 2px solid #f1f5f9;
            }

            .detail-group h3 {
              color: #64748b;
              font-size: 0.9rem;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 15px;
            }

            .detail-item {
              margin-bottom: 12px;
            }

            .detail-label {
              font-weight: 600;
              color: #475569;
              margin-bottom: 4px;
            }

            .detail-value {
              color: #1e293b;
              font-size: 1.1rem;
            }

            .status-badge {
              display: inline-block;
              padding: 6px 16px;
              border-radius: 20px;
              font-size: 0.85rem;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }

            .status-paid {
              background: #dcfce7;
              color: #166534;
            }

            .status-pending {
              background: #fef3c7;
              color: #92400e;
            }

            .items-section {
              margin-bottom: 40px;
            }

            .items-section h3 {
              color: #64748b;
              font-size: 1.1rem;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 20px;
            }

            .items-table {
              width: 100%;
              border-collapse: collapse;
              background: #f8fafc;
              border-radius: 8px;
              overflow: hidden;
            }

            .items-table th {
              background: #e2e8f0;
              padding: 16px;
              text-align: left;
              font-weight: 600;
              color: #475569;
              font-size: 0.9rem;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }

            .items-table td {
              padding: 16px;
              border-bottom: 1px solid #e2e8f0;
            }

            .items-table tr:last-child td {
              border-bottom: none;
            }

            .item-name {
              font-weight: 600;
              color: #1e293b;
            }

            .item-quantity {
              color: #64748b;
              font-size: 0.9rem;
            }

            .item-price {
              font-weight: 600;
              color: #059669;
              text-align: right;
            }

            .totals-section {
              background: #f8fafc;
              padding: 30px;
              border-radius: 8px;
              margin-bottom: 30px;
            }

            .total-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 12px;
            }

            .total-row:last-child {
              margin-bottom: 0;
              padding-top: 15px;
              border-top: 2px solid #e2e8f0;
              font-size: 1.2rem;
              font-weight: 700;
              color: #1e293b;
            }

            .total-label {
              color: #64748b;
              font-weight: 500;
            }

            .total-value {
              font-weight: 600;
              color: #1e293b;
            }

            .footer {
              text-align: center;
              padding: 30px;
              background: #f8fafc;
              border-top: 1px solid #e2e8f0;
            }

            .footer h4 {
              color: #64748b;
              font-size: 1.1rem;
              margin-bottom: 8px;
            }

            .footer p {
              color: #94a3b8;
              font-size: 0.9rem;
              line-height: 1.5;
            }

            .print-button {
              position: fixed;
              top: 20px;
              right: 20px;
              background: #667eea;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              font-weight: 600;
              cursor: pointer;
              box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
              transition: all 0.3s ease;
            }

            .print-button:hover {
              background: #5a67d8;
              transform: translateY(-2px);
              box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
            }

            @media print {
              body {
                background: white;
                padding: 0;
              }

              .invoice-container {
                box-shadow: none;
                border-radius: 0;
              }

              .print-button {
                display: none;
              }
            }

            @media (max-width: 768px) {
              .invoice-details {
                grid-template-columns: 1fr;
                gap: 20px;
              }

              .content {
                padding: 20px;
              }

              .header {
                padding: 30px 20px;
              }

              .header h1 {
                font-size: 2rem;
              }
            }
          </style>
        </head>
        <body>
          <button class="print-button" onclick="window.print()">🖨️ Print Invoice</button>

          <div class="invoice-container">
            <div class="header">
              <h1>Caress&Flawless</h1>
              <div class="tagline">Your Beauty Partner</div>
              <div class="invoice-badge">INVOICE</div>
            </div>

            <div class="content">
              <div class="invoice-details">
                <div class="detail-group">
                  <h3>Invoice Details</h3>
                  <div class="detail-item">
                    <div class="detail-label">Invoice Number</div>
                    <div class="detail-value">${order.orderNumber}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Date</div>
                    <div class="detail-value">${new Date(
                      order.createdAt
                    ).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}</div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Payment Method</div>
                    <div class="detail-value">${order.paymentMethod.toUpperCase()}</div>
                  </div>
                </div>

                <div class="detail-group">
                  <h3>Payment Status</h3>
                  <div class="detail-item">
                    <div class="detail-label">Status</div>
                    <div class="detail-value">
                      <span class="status-badge ${
                        order.paymentStatus === "paid"
                          ? "status-paid"
                          : "status-pending"
                      }">
                        ${order.paymentStatus}
                      </span>
                    </div>
                  </div>
                  <div class="detail-item">
                    <div class="detail-label">Order Status</div>
                    <div class="detail-value">${
                      order.orderStatus.charAt(0).toUpperCase() +
                      order.orderStatus.slice(1)
                    }</div>
                  </div>
                </div>
              </div>

              <div class="items-section">
                <h3>Order Items</h3>
                <table class="items-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th style="text-align: right;">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${order.items
                      .map(
                        (item: IOrderItem) => `
                      <tr>
                        <td>
                          <div class="item-name">${item.name}</div>
                        </td>
                        <td>
                          <div class="item-quantity">${item.quantity}</div>
                        </td>
                        <td>
                          <div class="item-price">Rs.${(
                            item.price * item.quantity
                          ).toFixed(2)}</div>
                        </td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>

              <div class="totals-section">
                <div class="total-row">
                  <span class="total-label">Subtotal</span>
                  <span class="total-value">Rs.${order.subtotal.toFixed(
                    2
                  )}</span>
                </div>
                <div class="total-row">
                  <span class="total-label">Tax (18% GST)</span>
                  <span class="total-value">Rs.${order.tax.toFixed(2)}</span>
                </div>
                <div class="total-row">
                  <span class="total-label">Shipping</span>
                  <span class="total-value">${
                    order.shipping === 0
                      ? "Free"
                      : `Rs.${order.shipping.toFixed(2)}`
                  }</span>
                </div>
                <div class="total-row">
                  <span class="total-label">Total</span>
                  <span class="total-value">Rs.${order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div class="footer">
              <h4>Thank you for your purchase!</h4>
              <p>We appreciate your business and hope you enjoy your products.</p>
              <p>For any questions or support, please contact us at support@caressflawless.com</p>
            </div>
          </div>
        </body>
      </html>
    `;

    // Return HTML for viewing in browser
    return new NextResponse(invoiceHtml, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (error) {
    console.error("Invoice generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate invoice" },
      { status: 500 }
    );
  }
}
