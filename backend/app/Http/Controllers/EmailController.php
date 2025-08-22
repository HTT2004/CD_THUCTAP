<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class EmailController extends Controller
{
    public function sendWelcomeEmail(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'name' => 'nullable|string|max:255',
        ]);

        $email = $validated['email'];
        $name = $validated['name'] ?? 'bạn';

        // Gửi email với view
        Mail::send('emails.welcome', ['name' => $name], function ($message) use ($email, $name) {
            $message->to($email, $name)
                    ->subject('Chào mừng bạn đăng nhập thành công bằng Google');
        });

        return response()->json(['message' => 'Email đã được gửi thành công.'], 200);
    }
}
