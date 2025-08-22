<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderDetail;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function getRevenueReport(Request $request)
    {
        $fromDate = $request->input('from_date', now()->toDateString());
        $toDate = $request->input('to_date', now()->toDateString());

        try {
            $fromDate = date('Y-m-d', strtotime($fromDate));
            $toDate = date('Y-m-d', strtotime($toDate));
        } catch (\Exception $e) {
            return response()->json(['error' => 'Định dạng ngày không hợp lệ'], 400);
        }

        $revenue = $this->calculateCustomRevenue($fromDate, $toDate);
        $soldProducts = $this->getSoldProducts($fromDate, $toDate);

        return response()->json([
            'doanh_thu' => $revenue,
            'tu_ngay' => $fromDate,
            'den_ngay' => $toDate,
            'san_pham_da_ban' => $soldProducts // Thêm danh sách sản phẩm đã bán
        ]);
    }

    private function calculateCustomRevenue($fromDate, $toDate)
    {
        return OrderDetail::join('orders', 'orderdetails.order_id', '=', 'orders.id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.order_date', [$fromDate, $toDate])
            ->sum(DB::raw('orderdetails.price * orderdetails.quantity'));
    }

    private function getSoldProducts($fromDate, $toDate)
    {
        return OrderDetail::select(
                'products.id as product_id',
                'products.name as product_name',
                DB::raw('SUM(orderdetails.quantity) as total_quantity'),
                DB::raw('SUM(orderdetails.price * orderdetails.quantity) as product_revenue')
            )
            ->join('orders', 'orderdetails.order_id', '=', 'orders.id')
            ->join('products', 'orderdetails.product_id', '=', 'products.id')
            ->where('orders.status', 'completed')
            ->whereBetween('orders.order_date', [$fromDate, $toDate])
            ->groupBy('products.id', 'products.name')
            ->get();
    }
}
