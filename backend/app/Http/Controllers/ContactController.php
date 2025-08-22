<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function index()
    {
        $contacts = Contact::all();
        return response()->json([
            'status' => true,
            'message' => 'Tải danh sách liên hệ thành công',
            'data' => $contacts
        ]);
    }

    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string|max:255',
        ]);

        $validatedData['created_by'] = 1;
        $validatedData['created_at'] = now();

        $contact = Contact::create($validatedData);

        return response()->json([
            'status' => true,
            'message' => 'Thêm liên hệ thành công',
            'data' => $contact
        ], 201);
    }

    public function show($id)
    {
        $contact = Contact::find($id);
        if (!$contact) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy liên hệ'
            ], 404);
        }

        return response()->json([
            'status' => true,
            'data' => $contact
        ]);
    }

    public function update(Request $request, $id)
    {
        $contact = Contact::findOrFail($id);

        $validatedData = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255',
            'phone' => 'sometimes|required|string|max:20',
            'address' => 'sometimes|required|string|max:255',
        ]);

        $validatedData['updated_by'] = 1;
        $validatedData['updated_at'] = now();

        $contact->update($validatedData);

        return response()->json([
            'status' => true,
            'message' => 'Cập nhật liên hệ thành công',
            'data' => $contact
        ]);
    }

    public function destroy($id)
    {
        $contact = Contact::find($id);
        if (!$contact) {
            return response()->json([
                'status' => false,
                'message' => 'Không tìm thấy liên hệ'
            ], 404);
        }

        $contact->delete();

        return response()->json([
            'status' => true,
            'message' => 'Xóa liên hệ thành công'
        ]);
    }
}
