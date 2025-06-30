import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { authenticateUser } from "@/utils/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticateUser(req);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    // Find order by ID
    const order = await Order.findById(params.id);

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    // Check if user owns this order
    if (order.userId.toString() !== user.userId) {
      return NextResponse.json(
        { success: false, error: "You can only cancel your own orders" },
        { status: 403 }
      );
    }

    // Check if order can be cancelled
    if (!["pending", "processing"].includes(order.orderStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Order cannot be cancelled. Current status: ${order.orderStatus}`,
        },
        { status: 400 }
      );
    }

    // Update order status to cancelled
    order.orderStatus = "cancelled";
    order.notes = order.notes
      ? `${
          order.notes
        }\n\n[CANCELLED BY USER] Order cancelled by user on ${new Date().toISOString()}`
      : `[CANCELLED BY USER] Order cancelled by user on ${new Date().toISOString()}`;

    await order.save();

    // Populate the updated order
    const updatedOrder = await Order.findById(params.id)
      .populate("userId", "name email")
      .populate("items.productId", "name image");

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to cancel order" },
      { status: 500 }
    );
  }
}
