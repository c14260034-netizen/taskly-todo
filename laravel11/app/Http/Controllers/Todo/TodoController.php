<?php

namespace App\Http\Controllers\Todo;

use App\Http\Controllers\Controller;
use App\Models\Todo;
use Illuminate\Http\Request;

class TodoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $max_data = 5;

        if(request('search')){
            $data = Todo::where('task','like','%'.request('search').'%');
        }else{
            $data = Todo::orderBy('task','asc');
        }

        if(request('status') === 'active'){
            $data->where('is_done', 0);
        }elseif(request('status') === 'done'){
            $data->where('is_done', 1);
        }

        $data = $data->paginate($max_data)->withQueryString();

        $totalCount = Todo::count();
        $doneCount = Todo::where('is_done', 1)->count();
        $progress = $totalCount > 0 ? round(($doneCount / $totalCount) * 100) : 0;

        return view('todo.app', compact('data', 'totalCount', 'doneCount', 'progress'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'task' => 'required|min:3|max:25',
            'description' => 'nullable|max:500',
            'priority' => 'required|in:low,medium,high',
            'due_date' => 'nullable|date',
        ],[
            'task.required'=>'Isian task wajib diisikan',
            'task.min'=>'Minimal isian untuk task adalah 3 karakter',
            'task.max'=>'Maksimum isian untuk task adalah 25 karakter',
        ]);

        $data = [
            'task'=>$request->input('task'),
            'description' => $request->input('description'),
            'priority' => $request->input('priority', 'medium'),
            'is_done' => 0,
            'due_date'=>$request->input('due_date'),
        ];

        Todo::create($data);
        return redirect()->route('todo')->with('success','Berhasil simpan data');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'task' => 'required|min:2|max:100',
            'description' => 'nullable|max:500',
            'priority' => 'required|in:low,medium,high',
            'due_date' => 'nullable|date',
        ], [
            'task.required' => 'Nama todo wajib diisi',
            'task.min' => 'Minimal isian untuk nama todo adalah 2 karakter',
            'task.max' => 'Maksimum isian untuk nama todo adalah 100 karakter',
        ]);

        $data = [
            'task' => $request->input('task'),
            'description' => $request->input('description'),
            'priority' => $request->input('priority'),
            'is_done' => $request->input('is_done', 0),
            'due_date'=>$request->input('due_date'),
        ];

        Todo::where('id',$id)->update($data);
        return redirect()->route('todo')->with('success','Berhasil menyimpan perbaikan data');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        Todo::where('id',$id)->delete();
        return redirect()->route('todo')->with('success','Berhasil menghapus data');

    }
}
