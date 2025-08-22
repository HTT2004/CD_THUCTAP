<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Xác nhận đơn hàng</title>
</head>
<body>
    <h2>Chào {{ $order->name }},</h2>
    <p>Cảm ơn bạn đã đặt hàng tại cửa hàng chúng tôi!</p>

    <p><strong>Mã đơn hàng:</strong> #{{ $order->id }}</p>
    <p><strong>Người nhận:</strong> {{ $order->name }}</p>
    <p><strong>Điện thoại:</strong> {{ $order->phone }}</p>
    <p><strong>Địa chỉ:</strong> {{ $order->address }}</p>

    <h3>Chi tiết sản phẩm:</h3>
    <table border="1" cellpadding="10" cellspacing="0" style="border-collapse: collapse; width: 100%;">
        <thead>
            <tr>
                <th>Sản phẩm</th>
                <th>Giá</th>
                <th>Số lượng</th>
                <th>Tổng</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($order->orderDetails as $detail)
    @php
        // Lấy giá sale từ quan hệ productSale nếu tồn tại và > 0, ngược lại lấy giá gốc
        $salePrice = $detail->product->productSale->pricesale ?? 0;
        $price = $salePrice > 0 ? $salePrice : $detail->product->price;
    @endphp
    <tr>
        <td>{{ $detail->product->name ?? 'Sản phẩm' }}</td>
        <td>{{ number_format($price ?? 0, 0, ',', '.') }}đ</td>
        <td>{{ $detail->quantity }}</td>
        <td>{{ number_format(($price ?? 0) * $detail->quantity, 0, ',', '.') }}đ</td>
    </tr>
@endforeach

@php
    $total = $order->orderDetails->sum(function ($detail) {
        $salePrice = $detail->product->productSale->pricesale ?? 0;
        $price = $salePrice > 0 ? $salePrice : $detail->product->price;
        return ($price ?? 0) * $detail->quantity;
    });
@endphp

        </tbody>
    </table>
@php
    $total = $order->orderDetails->sum(function ($detail) {
        $salePrice = $detail->product->productSale->pricesale ?? 0;
        $price = $salePrice > 0 ? $salePrice : $detail->product->price;
        return ($price ?? 0) * $detail->quantity;
    });
@endphp


    <p><strong>Tổng tiền đơn hàng:</strong> {{ number_format($total, 0, ',', '.') }}đ</p>

    <p>Chúng tôi sẽ liên hệ với bạn sớm để xác nhận đơn hàng.</p>
    <p>Trân trọng,<br>THẮNG STORE</p>
</body>
</html>
