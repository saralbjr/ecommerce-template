import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Wishlist, { IWishlistItem } from "@/models/Wishlist";
import Product from "@/models/Product";
import { authenticateUser } from "@/utils/auth";

// GET /api/wishlist - Get current user's wishlist
export async function GET(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const wishlist = await Wishlist.findOne({ user: user.userId }).populate(
    "items.product"
  );

  if (!wishlist) {
    // Create empty wishlist if it doesn't exist
    const newWishlist = await Wishlist.create({ user: user.userId, items: [] });
    return NextResponse.json({ success: true, wishlist: newWishlist });
  }

  return NextResponse.json({ success: true, wishlist });
}

// POST /api/wishlist - Add product to wishlist
export async function POST(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { productId } = await req.json();
  if (!productId) {
    return NextResponse.json(
      { success: false, error: "Product ID is required" },
      { status: 400 }
    );
  }

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    return NextResponse.json(
      { success: false, error: "Product not found" },
      { status: 404 }
    );
  }

  let wishlist = await Wishlist.findOne({ user: user.userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: user.userId, items: [] });
  }

  // Check if product is already in wishlist
  const existingItem = wishlist.items.find(
    (item: IWishlistItem) => item.product.toString() === productId
  );

  if (existingItem) {
    return NextResponse.json(
      { success: false, error: "Product already in wishlist" },
      { status: 400 }
    );
  }

  // Add product to wishlist
  wishlist.items.push({ product: product._id, addedAt: new Date() });
  await wishlist.save();

  const populatedWishlist = await Wishlist.findById(wishlist._id).populate(
    "items.product"
  );

  return NextResponse.json({
    success: true,
    wishlist: populatedWishlist,
    message: "Product added to wishlist successfully",
  });
}

// DELETE /api/wishlist - Remove product from wishlist
export async function DELETE(req: NextRequest) {
  await dbConnect();
  const user = await authenticateUser(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { productId } = await req.json();
  if (!productId) {
    return NextResponse.json(
      { success: false, error: "Product ID is required" },
      { status: 400 }
    );
  }

  const wishlist = await Wishlist.findOne({ user: user.userId });
  if (!wishlist) {
    return NextResponse.json(
      { success: false, error: "Wishlist not found" },
      { status: 404 }
    );
  }

  // Remove product from wishlist
  wishlist.items = wishlist.items.filter(
    (item: IWishlistItem) => item.product.toString() !== productId
  );

  await wishlist.save();
  const populatedWishlist = await Wishlist.findById(wishlist._id).populate(
    "items.product"
  );

  return NextResponse.json({
    success: true,
    wishlist: populatedWishlist,
    message: "Product removed from wishlist successfully",
  });
}
