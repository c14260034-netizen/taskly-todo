<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>To-Do List</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #FAF8F5; }
    </style>
</head>
<body class="text-stone-800 antialiased min-h-screen">

    <!-- 00. Navbar -->
    <nav class="bg-white/80 backdrop-blur-md border-b border-stone-200/70 sticky top-0 z-30">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-xl bg-stone-900 text-white flex items-center justify-center font-bold text-sm">
                    ✓
                </div>
                <span class="font-bold text-lg tracking-tight text-stone-900">Taskly<span class="text-rose-400">.</span></span>
            </div>
            <span class="text-xs font-medium px-3 py-1 rounded-full bg-stone-100 text-stone-600">
                To-Do List
            </span>
        </div>
    </nav>

    <main class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <!-- 01. Content-->
        @if (session('success'))
            <div class="mb-6 px-4 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center justify-between">
                <span>{{ session('success') }}</span>
                <button onclick="this.parentElement.remove()" class="text-emerald-500 hover:text-emerald-800 font-bold">&times;</button>
            </div>
        @endif

        @if ($errors->any())
            <div class="mb-6 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                <ul class="list-disc list-inside space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">

            <div class="lg:col-span-4 space-y-6">
                <div class="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/60">
                    <div class="flex items-end justify-between mb-3">
                        <div>
                            <p class="text-xs uppercase tracking-wider font-semibold text-stone-400">Progress Kamu</p>
                            <h2 class="text-2xl font-bold text-stone-900 mt-0.5">{{ $progress }}%</h2>
                        </div>
                        <p class="text-xs font-medium text-stone-500">{{ $doneCount }} dari {{ $totalCount }} selesai</p>
                    </div>
                    <div class="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                        <div class="h-full bg-stone-900 rounded-full transition-all duration-500" style="width: {{ $progress }}%"></div>
                    </div>
                </div>

                <div class="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/60">
                    <h3 class="font-semibold text-stone-900 mb-4">Tambah Todo Baru</h3>
                    <!-- 02. Form input data -->
                    <form action="{{ route('todo.post') }}" method="POST" class="space-y-4">
                        @csrf
                        <div>
                            <label class="block text-xs font-medium text-stone-500 mb-1.5">Nama Todo *</label>
                            <input type="text" name="task" value="{{ old('task') }}" required
                                placeholder="Contoh: Siapkan presentasi"
                                class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-stone-500 mb-1.5">Deskripsi</label>
                            <textarea name="description" rows="3" placeholder="Tulis detail singkat tugas..."
                                class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400 transition resize-none">{{ old('description') }}</textarea>
                        </div>
                        <div class="grid grid-cols-2 gap-3">
                            <div>
                                <label class="block text-xs font-medium text-stone-500 mb-1.5">Prioritas</label>
                                <select name="priority"
                                    class="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400">
                                    <option value="high">High</option>
                                    <option value="medium" selected>Medium</option>
                                    <option value="low">Low</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-medium text-stone-500 mb-1.5">Tenggat</label>
                                <input type="date" name="due_date" value="{{ old('due_date') }}"
                                    class="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-400">
                            </div>
                        </div>
                        <button type="submit"
                            class="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium transition shadow-sm">
                            + Tambahkan Todo
                        </button>
                    </form>
                </div>
            </div>

            <div class="lg:col-span-8 space-y-5">
                <div class="bg-white rounded-3xl p-4 shadow-sm border border-stone-200/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <!-- 03. Searching -->
                    <form action="{{ route('todo') }}" method="GET" class="flex-1 flex gap-2">
                        @if(request('status'))
                            <input type="hidden" name="status" value="{{ request('status') }}">
                        @endif
                        <input type="text" name="search" value="{{ request('search') }}"
                            placeholder="Cari nama todo..."
                            class="w-full px-4 py-2 rounded-xl bg-stone-50 border border-stone-200/80 text-sm focus:outline-none focus:ring-2 focus:ring-stone-900/10">
                        <button type="submit" class="px-4 py-2 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition">
                            Cari
                        </button>
                    </form>

                    <div class="flex gap-1.5 text-xs font-medium bg-stone-100 p-1 rounded-xl">
                        <a href="{{ route('todo', ['search' => request('search')]) }}"
                        class="px-3 py-1.5 rounded-lg transition {{ !request('status') ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800' }}">Semua</a>
                        <a href="{{ route('todo', ['status' => 'active', 'search' => request('search')]) }}"
                        class="px-3 py-1.5 rounded-lg transition {{ request('status') === 'active' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800' }}">Aktif</a>
                        <a href="{{ route('todo', ['status' => 'done', 'search' => request('search')]) }}"
                        class="px-3 py-1.5 rounded-lg transition {{ request('status') === 'done' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800' }}">Selesai</a>
                    </div>
                </div>

                <div class="space-y-3">
                    @forelse ($data as $item)
                        @php
                            $badge = match($item->priority) {
                                'high' => 'bg-rose-50 text-rose-600 border-rose-200/70',
                                'low' => 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
                                default => 'bg-amber-50 text-amber-600 border-amber-200/70',
                            };
                            $isOverdue = $item->due_date && !$item->is_done && \Carbon\Carbon::parse($item->due_date)->isPast() && !\Carbon\Carbon::parse($item->due_date)->isToday();
                        @endphp

                        <!-- 04. Display Data -->
                        <div class="bg-white rounded-2xl p-5 shadow-sm border border-stone-200/60 transition hover:border-stone-300 {{ $item->is_done ? 'opacity-70' : '' }}">
                            <div class="flex items-start justify-between gap-4">
                                <div class="space-y-1.5 flex-1">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <h4 class="font-semibold text-stone-900 {{ $item->is_done ? 'line-through text-stone-400' : '' }}">
                                            {{ $item->task }}
                                        </h4>
                                        <span class="text-[11px] font-medium px-2 py-0.5 rounded-full border {{ $badge }}">
                                            {{ ucfirst($item->priority) }}
                                        </span>
                                        @if ($item->due_date)
                                            <span class="text-[11px] font-medium px-2 py-0.5 rounded-full border {{ $isOverdue ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-stone-50 text-stone-500 border-stone-200' }}">
                                                {{ \Carbon\Carbon::parse($item->due_date)->format('d M Y') }}{{ $isOverdue ? ' · Terlewat' : '' }}
                                            </span>
                                        @endif
                                    </div>
                                    @if ($item->description)
                                        <p class="text-sm text-stone-500 leading-relaxed {{ $item->is_done ? 'line-through' : '' }}">
                                            {{ $item->description }}
                                        </p>
                                    @endif
                                </div>

                                <div class="flex items-center gap-2">
                                    <button onclick="document.getElementById('edit-{{ $item->id }}').classList.toggle('hidden')"
                                        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-100 text-stone-600 hover:bg-stone-200 transition">
                                        Edit
                                    </button>
                                    <button type="button"
                                        onclick="openDeleteModal('{{ route('todo.delete', ['id' => $item->id]) }}', '{{ addslashes($item->task) }}')"
                                        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-600 hover:bg-rose-100 transition">
                                        Hapus
                                    </button>
                                </div>
                            </div>

                            <!-- 05. Update Data -->
                            <div id="edit-{{ $item->id }}" class="hidden mt-4 pt-4 border-t border-stone-100">
                                <form action="{{ route('todo.update', ['id' => $item->id]) }}" method="POST" class="space-y-3">
                                    @csrf
                                    @method('put')
                                    <input type="text" name="task" value="{{ $item->task }}" required
                                        class="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm">
                                    <textarea name="description" rows="2"
                                        class="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm resize-none">{{ $item->description }}</textarea>
                                    <div class="flex flex-wrap items-center justify-between gap-3">
                                        <div class="flex flex-wrap items-center gap-3 text-xs font-medium text-stone-600">
                                            <select name="priority" class="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white">
                                                <option value="high" {{ $item->priority === 'high' ? 'selected' : '' }}>High</option>
                                                <option value="medium" {{ $item->priority === 'medium' ? 'selected' : '' }}>Medium</option>
                                                <option value="low" {{ $item->priority === 'low' ? 'selected' : '' }}>Low</option>
                                            </select>
                                            <input type="date" name="due_date" value="{{ $item->due_date }}"
                                                class="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white">
                                            <label class="flex items-center gap-1.5 cursor-pointer">
                                                <input type="radio" name="is_done" value="0" {{ !$item->is_done ? 'checked' : '' }}> Belum
                                            </label>
                                            <label class="flex items-center gap-1.5 cursor-pointer">
                                                <input type="radio" name="is_done" value="1" {{ $item->is_done ? 'checked' : '' }}> Selesai
                                            </label>
                                        </div>
                                        <button type="submit"
                                            class="px-4 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 transition">
                                            Simpan Perubahan
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    @empty
                        <div class="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300">
                            <p class="text-stone-400 text-sm">Belum ada todo yang cocok. Yuk tambahkan tugas pertamamu!</p>
                        </div>
                    @endforelse
                </div>

                <div class="pt-2">
                    {{ $data->links() }}
                </div>
            </div>
        </div>
    </main>

    <div id="deleteModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-sm px-4">
        <div class="bg-white rounded-3xl p-6 max-w-sm w-full shadow-xl border border-stone-200/70 space-y-4">
            <div>
                <h3 class="text-base font-bold text-stone-900">Hapus Todo?</h3>
                <p class="text-sm text-stone-500 mt-1">
                    Yakin ingin menghapus <span id="deleteTaskName" class="font-semibold text-stone-800"></span>? Tindakan ini tidak bisa dibatalkan.
                </p>
            </div>
            <div class="flex items-center justify-end gap-2 pt-2">
                <button type="button" onclick="closeDeleteModal()"
                    class="px-4 py-2 rounded-xl text-xs font-medium bg-stone-100 text-stone-600 hover:bg-stone-200 transition">
                    Batal
                </button>
                <form id="deleteForm" method="POST">
                    @csrf
                    @method('delete')
                    <button type="submit"
                        class="px-4 py-2 rounded-xl text-xs font-medium bg-rose-600 text-white hover:bg-rose-700 transition">
                        Ya, Hapus
                    </button>
                </form>
            </div>
        </div>
    </div>

    <script>
        function openDeleteModal(actionUrl, taskName) {
            document.getElementById('deleteForm').action = actionUrl;
            document.getElementById('deleteTaskName').textContent = '"' + taskName + '"';
            document.getElementById('deleteModal').classList.remove('hidden');
        }

        function closeDeleteModal() {
            document.getElementById('deleteModal').classList.add('hidden');
        }
    </script>

</body>
</html>
