import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Cart, { ICartItem } from "@/models/Cart";
import Product from "@/models/Product";
import { authenticateUser } from "@/utils/auth";

// GET /api/cart - Get current user's cart
export async function GET(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  const cart = await Cart.findOne({ user: user.userId }).populate(
    "items.product"
  );
  return NextResponse.json({ success: true, cart });
}

// POST /api/cart - Add or update item in cart
export async function POST(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  const { productId, quantity } = await req.json();
  if (!productId || !quantity || quantity < 1) {
    return NextResponse.json(
      { success: false, error: "Invalid input" },
      { status: 400 }
    );
  }
  const product = await Product.findById(productId);
  if (!product) {
    return NextResponse.json(
      { success: false, error: "Product not found" },
      { status: 404 }
    );
  }
  let cart = await Cart.findOne({ user: user.userId });
  if (!cart) {
    cart = await Cart.create({ user: user.userId, items: [] });
  }
  const itemIndex = cart.items.findIndex(
    (item: ICartItem) => item.product.toString() === productId
  );
  if (itemIndex > -1) {
    cart.items[itemIndex].quantity += quantity;
    cart.items[itemIndex].price = product.price;
  } else {
    cart.items.push({ product: product._id, quantity, price: product.price });
  }
  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.product");
  return NextResponse.json({ success: true, cart: populatedCart });
}

// PATCH /api/cart - Update quantity of a cart item
export async function PATCH(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  const { productId, quantity } = await req.json();
  if (!productId || !quantity || quantity < 1) {
    return NextResponse.json(
      { success: false, error: "Invalid input" },
      { status: 400 }
    );
  }
  const cart = await Cart.findOne({ user: user.userId });
  if (!cart) {
    return NextResponse.json(
      { success: false, error: "Cart not found" },
      { status: 404 }
    );
  }
  const itemIndex = cart.items.findIndex(
    (item: ICartItem) => item.product.toString() === productId
  );
  if (itemIndex === -1) {
    return NextResponse.json(
      { success: false, error: "Item not found in cart" },
      { status: 404 }
    );
  }
  cart.items[itemIndex].quantity = quantity;
  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.product");
  return NextResponse.json({ success: true, cart: populatedCart });
}

// DELETE /api/cart - Remove item from cart or clear entire cart
export async function DELETE(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = await req.json();
  const { productId } = body || {};

  const cart = await Cart.findOne({ user: user.userId });
  if (!cart) {
    return NextResponse.json(
      { success: false, error: "Cart not found" },
      { status: 404 }
    );
  }

  if (productId) {
    // Remove specific item from cart
    cart.items = cart.items.filter(
      (item: ICartItem) => item.product.toString() !== productId
    );
  } else {
    // Clear entire cart
    cart.items = [];
  }

  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.product");
  return NextResponse.json({ success: true, cart: populatedCart });
}
