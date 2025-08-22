<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Chào mừng!</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 20px;">
    <div style="max-width: 600px; margin: auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <h2 style="color: #2c3e50;">Xin chào {{ $name ?? 'bạn' }}!</h2>
        <p>Chúng tôi rất vui khi bạn đăng nhập thành công bằng Google.</p>
        <p>Chúc bạn một ngày tuyệt vời! 🎉</p>
        <hr>
        <p style="font-size: 12px; color: #888;">Đây là email tự động. Vui lòng không trả lời email này.</p>
    </div>
</body>
</html>
