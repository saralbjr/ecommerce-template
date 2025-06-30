import { Bar, Pie, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AdminDashboardChartStats {
  salesMonths?: string[];
  salesData?: number[];
  categoryLabels?: string[];
  categoryData?: number[];
  orderStatusLabels?: string[];
  orderStatusData?: number[];
  usersData?: number[];
  productsData?: number[];
  ordersData?: number[];
  revenueData?: number[];
}

export default function AdminDashboardChart({
  stats,
}: {
  stats: AdminDashboardChartStats;
}) {
  // Dynamic chart data from stats
  const barData = {
    labels: stats.salesMonths || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Sales Revenue",
        data: stats.salesData || [0, 0, 0, 0, 0, 0],
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  const usersData = {
    labels: stats.salesMonths || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "New Users",
        data: stats.usersData || [0, 0, 0, 0, 0, 0],
        backgroundColor: "rgba(16, 185, 129, 0.8)",
        borderColor: "rgba(16, 185, 129, 1)",
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  const productsData = {
    labels: stats.salesMonths || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "New Products",
        data: stats.productsData || [0, 0, 0, 0, 0, 0],
        backgroundColor: "rgba(251, 191, 36, 0.8)",
        borderColor: "rgba(251, 191, 36, 1)",
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  const ordersData = {
    labels: stats.salesMonths || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "New Orders",
        data: stats.ordersData || [0, 0, 0, 0, 0, 0],
        backgroundColor: "rgba(239, 68, 68, 0.8)",
        borderColor: "rgba(239, 68, 68, 1)",
        borderWidth: 2,
        borderRadius: 4,
      },
    ],
  };

  const revenueData = {
    labels: stats.salesMonths || ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Revenue",
        data: stats.revenueData || [0, 0, 0, 0, 0, 0],
        backgroundColor: "rgba(99, 102, 241, 0.5)",
      },
    ],
  };

  const pieData = {
    labels: stats.categoryLabels || [
      "Sunscreen",
      "Foundation",
      "Moisturizer",
      "Serum",
      "Cleanser",
    ],
    datasets: [
      {
        label: "Product Categories",
        data: stats.categoryData || [0, 0, 0, 0, 0],
        backgroundColor: [
          "rgba(59, 130, 246, 0.8)",
          "rgba(16, 185, 129, 0.8)",
          "rgba(251, 191, 36, 0.8)",
          "rgba(239, 68, 68, 0.8)",
          "rgba(139, 92, 246, 0.8)",
        ],
        borderColor: [
          "rgba(59, 130, 246, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(251, 191, 36, 1)",
          "rgba(239, 68, 68, 1)",
          "rgba(139, 92, 246, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const doughnutData = {
    labels: stats.orderStatusLabels || [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ],
    datasets: [
      {
        label: "Order Status",
        data: stats.orderStatusData || [0, 0, 0, 0, 0],
        backgroundColor: [
          "rgba(251, 191, 36, 0.8)",
          "rgba(59, 130, 246, 0.8)",
          "rgba(139, 92, 246, 0.8)",
          "rgba(16, 185, 129, 0.8)",
          "rgba(239, 68, 68, 0.8)",
        ],
        borderColor: [
          "rgba(251, 191, 36, 1)",
          "rgba(59, 130, 246, 1)",
          "rgba(139, 92, 246, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(239, 68, 68, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
      },
      title: {
        display: false,
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Main Charts - Sales and Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">
            Monthly Sales Revenue
          </h3>
          <Bar
            data={barData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">Monthly Orders</h3>
          <Bar
            data={ordersData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
      </div>

      {/* Secondary Charts - Users and Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">Monthly New Users</h3>
          <Bar
            data={usersData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">
            Monthly New Products
          </h3>
          <Bar
            data={productsData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
      </div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">Product Categories</h3>
          <Pie
            data={pieData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="font-semibold mb-4 text-center">
            Order Status Distribution
          </h3>
          <Doughnut
            data={doughnutData}
            options={{
              ...chartOptions,
              plugins: {
                ...chartOptions.plugins,
                title: { display: false },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
