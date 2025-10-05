<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTestRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|min:3',

            'settings.timeLimit' => 'required|integer|min:1',
            'settings.maxStudents' => 'required|integer|min:1',
            'settings.randomizeQuestions' => 'required|boolean',
            'settings.blockCopyPaste' => 'required|boolean',

            'MultipleChoiceQuestions' => 'array',
            'MultipleChoiceQuestions.*.statement' => 'required|string|min:3',
            'MultipleChoiceQuestions.*.answer' => 'required|integer',
            'MultipleChoiceQuestions.*.choices' => 'required|array|min:2',
            'MultipleChoiceQuestions.*.choices.*.value' => 'required|string',

            'MultipleAnswerQuestions' => 'array',
            'MultipleAnswerQuestions.*.statement' => 'required|string|min:3',
            'MultipleAnswerQuestions.*.answer' => 'required|array|min:1',
            'MultipleAnswerQuestions.*.choices' => 'required|array|min:2',
            'MultipleAnswerQuestions.*.choices.*.value' => 'required|string',

            'CodeQuestions' => 'array',
            'CodeQuestions.*.statement' => 'required|string|min:3',

            'EssayQuestions' => 'array',
            'EssayQuestions.*.statement' => 'required|string|min:3',
        ];
    }
}
