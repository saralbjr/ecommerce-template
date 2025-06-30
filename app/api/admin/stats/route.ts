import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { authenticateUser, isAdmin } from "@/utils/auth";

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Authenticate user
    const user = await authenticateUser(req);
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Authentication required",
        },
        { status: 401 }
      );
    }

    // Check if user has admin access
    if (!isAdmin(user)) {
      return NextResponse.json(
        {
          success: false,
          error: "Admin access required",
        },
        { status: 403 }
      );
    }

    // Get date ranges for analytics
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Basic counts
    const [totalUsers, totalProducts, totalOrders] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
    ]);

    // Revenue calculation
    const revenueResult = await Order.aggregate([
      {
        $match: {
          orderStatus: { $in: ["delivered", "shipped"] },
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total" },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Monthly sales data for the last 6 months
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthlySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          orderStatus: { $in: ["delivered", "shipped"] },
          paymentStatus: "paid",
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          revenue: { $sum: "$total" },
          orders: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // Monthly users data for the last 6 months
    const monthlyUsers = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          isActive: true,
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // Monthly products data for the last 6 months
    const monthlyProducts = await Product.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          isActive: true,
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // Monthly orders data for the last 6 months
    const monthlyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    // Format monthly data for all charts
    const salesMonths: string[] = [];
    const salesData: number[] = [];
    const usersData: number[] = [];
    const productsData: number[] = [];
    const ordersData: number[] = [];
    const revenueData: number[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString("en-US", { month: "short" });
      salesMonths.push(monthName);

      // Sales data
      const monthSales = monthlySales.find(
        (item) =>
          item._id.year === date.getFullYear() &&
          item._id.month === date.getMonth() + 1
      );
      salesData.push(monthSales?.revenue || 0);
      revenueData.push(monthSales?.revenue || 0);

      // Users data
      const monthUsers = monthlyUsers.find(
        (item) =>
          item._id.year === date.getFullYear() &&
          item._id.month === date.getMonth() + 1
      );
      usersData.push(monthUsers?.count || 0);

      // Products data
      const monthProducts = monthlyProducts.find(
        (item) =>
          item._id.year === date.getFullYear() &&
          item._id.month === date.getMonth() + 1
      );
      productsData.push(monthProducts?.count || 0);

      // Orders data
      const monthOrders = monthlyOrders.find(
        (item) =>
          item._id.year === date.getFullYear() &&
          item._id.month === date.getMonth() + 1
      );
      ordersData.push(monthOrders?.count || 0);
    }

    // Generate sample data if no real data exists (for demonstration)
    const hasRealData =
      salesData.some((value) => value > 0) ||
      usersData.some((value) => value > 0) ||
      productsData.some((value) => value > 0) ||
      ordersData.some((value) => value > 0);

    if (!hasRealData) {
      // Generate realistic sample data
      for (let i = 0; i < 6; i++) {
        salesData[i] = Math.floor(Math.random() * 50000) + 10000; // 10k-60k revenue
        revenueData[i] = salesData[i];
        usersData[i] = Math.floor(Math.random() * 20) + 5; // 5-25 new users
        productsData[i] = Math.floor(Math.random() * 10) + 2; // 2-12 new products
        ordersData[i] = Math.floor(Math.random() * 50) + 10; // 10-60 new orders
      }
    }

    // Order status distribution
    const orderStatusData = await Order.aggregate([
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryData = await Product.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
    ]);

    const categoryLabels = categoryData.map((item) => item._id);
    const categoryCounts = categoryData.map((item) => item.count);

    // Generate sample category data if no real data exists
    if (
      categoryCounts.length === 0 ||
      categoryCounts.every((count) => count === 0)
    ) {
      categoryLabels.length = 0;
      categoryCounts.length = 0;

      const sampleCategories = [
        "sunscreen",
        "foundation",
        "moisturizer",
        "serum",
        "cleanser",
      ];
      const sampleCounts = [15, 12, 18, 8, 10];

      categoryLabels.push(...sampleCategories);
      categoryCounts.push(...sampleCounts);
    }

    const orderStatusLabels = orderStatusData.map((item) => item._id);
    const orderStatusCounts = orderStatusData.map((item) => item.count);

    // Generate sample order status data if no real data exists
    if (
      orderStatusCounts.length === 0 ||
      orderStatusCounts.every((count) => count === 0)
    ) {
      orderStatusLabels.length = 0;
      orderStatusCounts.length = 0;

      const sampleStatuses = [
        "pending",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ];
      const sampleCounts = [8, 12, 15, 25, 3];

      orderStatusLabels.push(...sampleStatuses);
      orderStatusCounts.push(...sampleCounts);
    }

    // Recent orders
    const recentOrders = await Order.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("orderNumber userId total orderStatus createdAt");

    // Low stock products
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    })
      .sort({ stock: 1 })
      .limit(5)
      .select("name sku stock lowStockThreshold");

    // Growth metrics (compared to previous month)
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [currentMonthOrders, previousMonthOrders] = await Promise.all([
      Order.countDocuments({
        createdAt: { $gte: currentMonthStart },
      }),
      Order.countDocuments({
        createdAt: { $gte: previousMonth, $lt: currentMonthStart },
      }),
    ]);

    const [currentMonthRevenue, previousMonthRevenue] = await Promise.all([
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: currentMonthStart },
            orderStatus: { $in: ["delivered", "shipped"] },
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" },
          },
        },
      ]),
      Order.aggregate([
        {
          $match: {
            createdAt: { $gte: previousMonth, $lt: currentMonthStart },
            orderStatus: { $in: ["delivered", "shipped"] },
            paymentStatus: "paid",
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$total" },
          },
        },
      ]),
    ]);

    const currentRevenue = currentMonthRevenue[0]?.total || 0;
    const prevRevenue = previousMonthRevenue[0]?.total || 0;

    const orderGrowth =
      previousMonthOrders > 0
        ? ((currentMonthOrders - previousMonthOrders) / previousMonthOrders) *
          100
        : 0;

    const revenueGrowth =
      prevRevenue > 0
        ? ((currentRevenue - prevRevenue) / prevRevenue) * 100
        : 0;

    return NextResponse.json({
      success: true,
      stats: {
        // Basic metrics
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,

        // Growth metrics
        orderGrowth: Math.round(orderGrowth * 100) / 100,
        revenueGrowth: Math.round(revenueGrowth * 100) / 100,

        // Chart data
        salesMonths,
        salesData,
        usersData,
        productsData,
        ordersData,
        revenueData,
        categoryLabels,
        categoryData: categoryCounts,
        orderStatusLabels,
        orderStatusData: orderStatusCounts,

        // Recent data
        recentOrders: recentOrders.map((order) => ({
          id: order.orderNumber,
          customer: order.userId?.name || "Unknown",
          date: order.createdAt.toISOString().split("T")[0],
          status: order.orderStatus,
          total: order.total,
        })),

        lowStockProducts: lowStockProducts.map((product) => ({
          id: product._id,
          name: product.name,
          sku: product.sku,
          stock: product.stock,
          threshold: product.lowStockThreshold,
        })),
      },
    });
  } catch (error) {
    console.error("Get admin stats error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch admin statistics",
      },
      { status: 500 }
    );
  }
}
