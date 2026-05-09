<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('notes', function (Blueprint $table) {
            $table->id();

            // titre de la note
            $table->string('title', 100);

            // contenu optionnel
            $table->text('content')->nullable();

            // priorité de la note
            $table->enum('priority', ['Basse', 'Moyenne', 'Haute'])->default('Moyenne');

            // lien avec l'utilisateur (clé étrangère)
            $table->foreignId('user_id')
                  ->constrained()
                  ->onDelete('cascade');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notes');
    }
};