import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import { authenticateUser } from "@/utils/auth";
import { z } from "zod";
import Product from "@/models/Product";

const orderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      price: z.number(),
      quantity: z.number(),
      image: z.string().optional(),
    })
  ),
  shippingAddress: z.object({
    name: z.string(),
    email: z.string().email(),
    phone: z.string(),
    address: z.string(),
    city: z.string(),
    postalCode: z.string(),
    country: z.string(),
  }),
  paymentMethod: z.enum(["stripe", "cod"]),
  subtotal: z.number(),
  tax: z.number().optional().default(0),
  shipping: z.number().optional().default(0),
  total: z.number(),
  stripePaymentIntentId: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    console.log("Orders API: Starting order creation...");
    await dbConnect();

    // Authenticate user
    const user = await authenticateUser(req);
    console.log(
      "Orders API: Authentication result:",
      user ? "Success" : "Failed"
    );

    if (!user) {
      console.log("Orders API: Authentication failed - no user found");
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    console.log("Orders API: User authenticated:", user.userId);

    const body = await req.json();
    console.log("Orders API: Request body received:", body);

    // Validate input
    const validation = orderSchema.safeParse(body);
    if (!validation.success) {
      console.log("Orders API: Validation failed:", validation.error.errors);
      return NextResponse.json(
        { error: "Invalid order data", details: validation.error.errors },
        { status: 400 }
      );
    }

    const orderData = validation.data;
    console.log("Orders API: Validated order data:", orderData);

    // Check stock for all products before creating the order
    for (const item of orderData.items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product not found: ${item.name}` },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for product: ${product.name}` },
          { status: 400 }
        );
      }
    }

    // Decrement stock for all products
    for (const item of orderData.items) {
      const product = await Product.findById(item.productId);
      product.stock -= item.quantity;
      await product.save();
    }

    // Generate order number with better error handling
    let orderNumber;
    try {
      const orderCount = await Order.countDocuments();
      orderNumber = `ORD-${Date.now()}-${orderCount + 1}`;
      console.log("Orders API: Generated order number:", orderNumber);
    } catch (error) {
      console.error("Orders API: Error generating order number:", error);
      // Fallback order number
      orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      console.log("Orders API: Using fallback order number:", orderNumber);
    }

    console.log("Orders API: Creating order with data:", {
      userId: user.userId,
      orderNumber,
      paymentMethod: orderData.paymentMethod,
      itemCount: orderData.items.length,
    });

    // Create order
    const order = await Order.create({
      userId: user.userId,
      ...orderData,
      orderNumber,
      tax: orderData.tax || 0,
      shipping: orderData.shipping || 0,
      paymentStatus: orderData.paymentMethod === "cod" ? "pending" : "paid",
      orderStatus: "pending",
    });

    console.log("Orders API: Order created successfully:", order._id);

    return NextResponse.json(
      {
        success: true,
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          items: order.items,
          shippingAddress: order.shippingAddress,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          orderStatus: order.orderStatus,
          subtotal: order.subtotal,
          tax: order.tax,
          shipping: order.shipping,
          total: order.total,
          createdAt: order.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Orders API: Order creation error:", error);

    // More detailed error logging
    if (error instanceof Error) {
      console.error("Orders API: Error message:", error.message);
      console.error("Orders API: Error stack:", error.stack);
    }

    return NextResponse.json(
      {
        error: "Failed to create order",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Get user's orders
    const orders = await Order.find({ userId: user.userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("items.productId", "name image");

    const total = await Order.countDocuments({ userId: user.userId });

    return NextResponse.json({
      success: true,
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Orders fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
