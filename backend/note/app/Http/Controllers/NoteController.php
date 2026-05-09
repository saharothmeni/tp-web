<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Note;

class NoteController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            Note::where('user_id', $request->user()->id)
                ->orderBy('created_at', 'desc')
                ->get()
        );
    }

    public function store(Request $request)
    {
        $request->validate([
            'title'    => 'required|max:100',
            'content'  => 'nullable|string',
            'priority' => 'required|in:basse,moyenne,haute',
        ]);

        $note = Note::create([
            'title'    => $request->title,
            'content'  => $request->content,
            'priority' => $request->priority,
            'user_id'  => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Note ajoutée ✔',
            'note'    => $note
        ]);
    }

    public function update(Request $request, $id)
    {
        $note = Note::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$note) {
            return response()->json(['message' => 'Note introuvable'], 404);
        }

        $request->validate([
            'title'    => 'required|max:100',
            'content'  => 'nullable|string',
            'priority' => 'required|in:basse,moyenne,haute',
        ]);

        $note->update([
            'title'    => $request->title,
            'content'  => $request->content,
            'priority' => $request->priority,
        ]);

        return response()->json([
            'message' => 'Note modifiée ✔',
            'note'    => $note
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $note = Note::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->first();

        if (!$note) {
            return response()->json(['message' => 'Note introuvable'], 404);
        }

        $note->delete();

        return response()->json(['message' => 'Note supprimée ✔']);
    }
}