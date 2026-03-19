<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'category_id' => 'required|exists:categories,id',
            'name'        => 'required|string|max:150',
            'description' => 'nullable|string',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
            'status'      => 'sometimes|in:active,inactive',
            'image'       => 'nullable|file|mimes:jpg,jpeg,png,webp,gif|max:5120',
        ];
    }

    public function messages()
    {
        return [
            'category_id.required' => 'La categoría es obligatoria.',
            'category_id.exists'   => 'La categoría no existe.',
            'name.required'        => 'El nombre es obligatorio.',
            'price.required'       => 'El precio es obligatorio.',
            'price.numeric'        => 'El precio debe ser un número.',
            'stock.required'       => 'El stock es obligatorio.',
            'stock.integer'        => 'El stock debe ser un número entero.',
            'image.file'           => 'El archivo no es válido.',
            'image.mimes'          => 'La imagen debe ser jpg, jpeg, png o webp.',
            'image.max'            => 'La imagen no debe pesar más de 2MB.',
        ];
    }

    protected function prepareForValidation()
    {
        if ($this->has('name')) {
            $this->merge(['name' => trim($this->input('name'))]);
        }
    }
}