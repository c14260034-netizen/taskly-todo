<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Todo;
use Illuminate\Http\Request;

class TodoApiController extends Controller
{
    public function index()
    {
        $query = Todo::query();

        if (request('search')) {
            $query->where('task', 'like', '%' . request('search') . '%');
        } else {
            $query->orderBy('task', 'asc');
        }

        if (request('status') === 'active') {
            $query->where('is_done', 0);
        } elseif (request('status') === 'done') {
            $query->where('is_done', 1);
        }

        $totalCount = Todo::count();
        $doneCount = Todo::where('is_done', 1)->count();
        $progress = $totalCount > 0 ? round(($doneCount / $totalCount) * 100) : 0;

        return response()->json([
            'data' => $query->get(),
            'totalCount' => $totalCount,
            'doneCount' => $doneCount,
            'progress' => $progress,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'task' => 'required|min:3|max:100',
            'description' => 'nullable|max:500',
            'priority' => 'required|in:low,medium,high',
            'due_date' => 'nullable|date',
        ]);

        $todo = Todo::create([
            'task' => $validated['task'],
            'description' => $validated['description'] ?? null,
            'priority' => $validated['priority'],
            'due_date' => $validated['due_date'] ?? null,
            'is_done' => 0,
        ]);

        return response()->json(['message' => 'Berhasil simpan data', 'data' => $todo], 201);
    }

    public function update(Request $request, string $id)
    {
        $todo = Todo::findOrFail($id);

        $validated = $request->validate([
            'task' => 'required|min:3|max:100',
            'description' => 'nullable|max:500',
            'priority' => 'required|in:low,medium,high',
            'due_date' => 'nullable|date',
            'is_done' => 'required|boolean',
        ]);

        $todo->update($validated);

        return response()->json(['message' => 'Berhasil menyimpan perbaikan data', 'data' => $todo]);
    }

    public function destroy(string $id)
    {
        $todo = Todo::findOrFail($id);
        $todo->delete();

        return response()->json(['message' => 'Berhasil menghapus data']);
    }
}
