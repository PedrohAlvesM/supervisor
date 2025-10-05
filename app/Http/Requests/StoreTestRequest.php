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

            'multipleChoiceQuestions' => 'array',
            'multipleChoiceQuestions.*.statement' => 'required|string|min:3',
            'multipleChoiceQuestions.*.answer' => 'required|integer',
            'multipleChoiceQuestions.*.choices' => 'required|array|min:2',
            'multipleChoiceQuestions.*.choices.*.text' => 'required|string',

            'multipleAnswerQuestions' => 'array',
            'multipleAnswerQuestions.*.statement' => 'required|string|min:3',
            'multipleAnswerQuestions.*.answer' => 'required|array|min:1',
            'multipleAnswerQuestions.*.choices' => 'required|array|min:2',
            'multipleAnswerQuestions.*.choices.*.text' => 'required|string',

            'codeQuestions' => 'array',
            'codeQuestions.*.statement' => 'required|string|min:3',

            'essayQuestions' => 'array',
            'essayQuestions.*.statement' => 'required|string|min:3',
        ];
    }
}
