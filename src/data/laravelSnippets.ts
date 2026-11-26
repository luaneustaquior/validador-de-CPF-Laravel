export interface LaravelCodeSnippet {
  id: string;
  title: string;
  filePath: string;
  description: string;
  language: string;
  code: string;
  badge: string;
}

export const LARAVEL_SNIPPETS: LaravelCodeSnippet[] = [
  {
    id: 'rule',
    title: '1. Regra de Validação (CpfRule)',
    filePath: 'app/Rules/CpfRule.php',
    description: 'Regra desacoplada e reutilizável compatível com Laravel 9, 10, 11 e 12 (Invokable ValidationRule). Remove máscaras e valida o algoritmo Módulo 11 da Receita Federal.',
    language: 'php',
    badge: 'Core Rule',
    code: `<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class CpfRule implements ValidationRule
{
    /**
     * Executa a regra de validação do CPF.
     *
     * @param  string  $attribute  Nome do campo sendo validado
     * @param  mixed   $value      Valor recebido do formulário
     * @param  Closure $fail       Callback acionado se a validação falhar
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        // 1. Remove qualquer caractere não numérico (pontos, traços e espaços)
        $cpf = preg_replace('/\\D/', '', (string) $value);

        // 2. Verifica se possui exatamente 11 dígitos
        if (strlen($cpf) !== 11) {
            $fail("O campo :attribute deve conter exatamente 11 dígitos numéricos.");
            return;
        }

        // 3. Rejeita sequências com todos os dígitos iguais (ex: 111.111.111-11, 000.000.000-00)
        // Essas sequências passariam matematicamente pelo Módulo 11, mas são inválidas na Receita
        if (preg_match('/(\\d)\\1{10}/', $cpf)) {
            $fail("O campo :attribute informado é inválido (dígitos repetidos não permitidos).");
            return;
        }

        // 4. Validação dos dois dígitos verificadores (Módulo 11)
        for ($t = 9; $t < 11; $t++) {
            $d = 0;
            for ($c = 0; $c < $t; $c++) {
                $d += (int) $cpf[$c] * (($t + 1) - $c);
            }

            $d = ((10 * $d) % 11) % 10;

            if ((int) $cpf[$t] !== $d) {
                $fail("O campo :attribute informado possui dígito verificador inválido.");
                return;
            }
        }
    }
}
`,
  },
  {
    id: 'request',
    title: '2. Form Request Especializado',
    filePath: 'app/Http/Requests/ValidaCpfRequest.php',
    description: 'Centraliza a validação, customiza as mensagens de erro em português e sanitiza o valor do CPF antes de validar via prepareForValidation().',
    language: 'php',
    badge: 'FormRequest',
    code: `<?php

namespace App\Http\Requests;

use App\Rules\CpfRule;
use Illuminate\Foundation\Http\FormRequest;

class ValidaCpfRequest extends FormRequest
{
    /**
     * Determina se o usuário está autorizado a fazer esta requisição.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Sanitiza a entrada antes da validação caso queira salvar limpo.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('cpf')) {
            $this->merge([
                'cpf_limpo' => preg_replace('/\\D/', '', (string) $this->cpf),
            ]);
        }
    }

    /**
     * Regras de validação da requisição.
     *
     * @return array<string, \\Illuminate\\Contracts\\Validation\\ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'cpf' => ['required', 'string', new CpfRule()],
            'nome' => ['nullable', 'string', 'max:120'],
        ];
    }

    /**
     * Mensagens de erro personalizadas.
     */
    public function messages(): array
    {
        return [
            'cpf.required' => 'O preenchimento do CPF é obrigatório.',
            'cpf.string' => 'O formato do CPF é inválido.',
        ];
    }
}
`,
  },
  {
    id: 'controller',
    title: '3. Controller (Web & API)',
    filePath: 'app/Http/Controllers/CpfController.php',
    description: 'Controlador pronto para responder tanto requisições tradicionais de Blade quanto chamadas AJAX/API REST com JSON.',
    language: 'php',
    badge: 'Controller',
    code: `<?php

namespace App\Http\Controllers;

use App\Http\Requests\ValidaCpfRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class CpfController extends Controller
{
    /**
     * Exibe a página com o formulário de validação.
     */
    public function index(): View
    {
        return view('valida-cpf');
    }

    /**
     * Processa a validação web (Blade com Flash Session).
     */
    public function validar(ValidaCpfRequest $request): RedirectResponse
    {
        // Se a validação falhar, o Laravel redireciona automaticamente com os erros.
        // Se passou, executamos o fluxo de sucesso:
        $cpfFormatado = $this->formatarCpf($request->input('cpf'));

        return back()
            ->withInput()
            ->with('success', "O CPF {$cpfFormatado} é autêntico e válido!");
    }

    /**
     * Endpoint API para validação assíncrona (JSON).
     */
    public function validarApi(ValidaCpfRequest $request): JsonResponse
    {
        $limpo = preg_replace('/\\D/', '', $request->input('cpf'));

        return response()->json([
            'status' => 'success',
            'valido' => true,
            'cpf' => $limpo,
            'cpf_formatado' => $this->formatarCpf($limpo),
            'mensagem' => 'CPF válido pelo algoritmo Módulo 11 da Receita Federal.',
        ], 200);
    }

    /**
     * Auxiliar para formatar CPF 000.000.000-00
     */
    private function formatarCpf(string $cpf): string
    {
        $digits = preg_replace('/\\D/', '', $cpf);
        if (strlen($digits) !== 11) {
            return $cpf;
        }

        return preg_replace(
            '/(\\d{3})(\\d{3})(\\d{3})(\\d{2})/',
            '$1.$2.$3-$4',
            $digits
        );
    }
}
`,
  },
  {
    id: 'blade',
    title: '4. View Blade com Tailwind CSS & Máscara',
    filePath: 'resources/views/valida-cpf.blade.php',
    description: 'Interface elegante em Blade com feedback visual, alerta de sucesso, listagem de erros @error e máscara de digitação em JavaScript vanilla.',
    language: 'blade',
    badge: 'Blade View',
    code: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Validador de CPF - Laravel</title>
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>body { font-family: 'Plus Jakarta Sans', sans-serif; }</style>
</head>
<body class="bg-slate-100 min-h-screen flex items-center justify-center p-4">

    <div class="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200/80 p-8">
        
        <!-- Cabeçalho -->
        <div class="text-center mb-6">
            <div class="w-14 h-14 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
                <svg class="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            </div>
            <h1 class="text-2xl font-bold text-slate-800">Validador de CPF</h1>
            <p class="text-sm text-slate-500 mt-1">Aplicação Laravel com validação Módulo 11</p>
        </div>

        {{-- Alerta de Sucesso --}}
        @if (session('success'))
            <div class="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-3 shadow-sm">
                <svg class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
                <div class="text-sm">
                    <p class="font-semibold">Sucesso!</p>
                    <p>{{ session('success') }}</p>
                </div>
            </div>
        @endif

        {{-- Formulário --}}
        <form action="{{ route('cpf.validar') }}" method="POST" class="space-y-5">
            @csrf

            <div>
                <label for="cpf" class="block text-sm font-semibold text-slate-700 mb-1.5">
                    Número do CPF
                </label>
                <div class="relative">
                    <input 
                        type="text" 
                        name="cpf" 
                        id="cpf" 
                        maxlength="14"
                        placeholder="000.000.000-00" 
                        value="{{ old('cpf') }}"
                        autocomplete="off"
                        class="w-full px-4 py-3 rounded-xl border {{ $errors->has('cpf') ? 'border-rose-400 bg-rose-50/30 ring-2 ring-rose-200' : 'border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100' }} transition outline-none font-mono text-slate-800 text-lg placeholder:text-slate-400 shadow-sm"
                    >
                </div>

                {{-- Exibição de Erro do Laravel --}}
                @error('cpf')
                    <div class="mt-2 text-rose-600 text-sm flex items-center gap-1.5 font-medium">
                        <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                        <span>{{ $message }}</span>
                    </div>
                @enderror
            </div>

            <button 
                type="submit" 
                class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/25 transition active:scale-[0.98] cursor-pointer"
            >
                Validar CPF no Laravel
            </button>
        </form>

        <div class="mt-6 pt-5 border-t border-slate-100 text-center">
            <span class="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                Protegido por CSRF Token & Algoritmo Módulo 11
            </span>
        </div>

    </div>

    <!-- Script de Máscara de CPF em Vanilla JS -->
    <script>
        const input = document.getElementById('cpf');
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\\D/g, '');
            if (value.length > 11) value = value.slice(0, 11);
            
            // Aplica máscara progressiva
            if (value.length > 9) {
                value = value.replace(/(\\d{3})(\\d{3})(\\d{3})(\\d{1,2})/, '$1.$2.$3-$4');
            } else if (value.length > 6) {
                value = value.replace(/(\\d{3})(\\d{3})(\\d{1,3})/, '$1.$2.$3');
            } else if (value.length > 3) {
                value = value.replace(/(\\d{3})(\\d{1,3})/, '$1.$2');
            }
            e.target.value = value;
        });
    </script>
</body>
</html>
`,
  },
  {
    id: 'routes',
    title: '5. Rotas Web e API',
    filePath: 'routes/web.php & routes/api.php',
    description: 'Declaração das rotas no padrão moderno do Laravel usando Tuplas de Controlador [Controller::class, method].',
    language: 'php',
    badge: 'Routing',
    code: `<?php

use App\Http\Controllers\CpfController;
use Illuminate\Support\Facades\Route;

// ==========================================
// routes/web.php (Páginas Blade)
// ==========================================
Route::get('/validar-cpf', [CpfController::class, 'index'])->name('cpf.index');
Route::post('/validar-cpf', [CpfController::class, 'validar'])->name('cpf.validar');

// ==========================================
// routes/api.php (Endpoints JSON REST)
// ==========================================
Route::prefix('v1')->group(function () {
    Route::post('/cpf/validar', [CpfController::class, 'validarApi'])->name('api.cpf.validar');
});
`,
  },
  {
    id: 'tests',
    title: '6. Testes Automatizados (Pest & PHPUnit)',
    filePath: 'tests/Unit/CpfRuleTest.php',
    description: 'Testes de unidade para cobrir casos válidos, inválidos, sequências repetidas e entradas mascaradas com 100% de confiabilidade.',
    language: 'php',
    badge: 'Tests (Pest / PHPUnit)',
    code: `<?php

namespace Tests\\Unit;

use App\\Rules\\CpfRule;
use Illuminate\\Support\\Facades\\Validator;
use Tests\\TestCase;

class CpfRuleTest extends TestCase
{
    /**
     * Valida CPFs válidos conhecidos.
     */
    public function test_aceita_cpf_valido_com_ou_sem_mascara(): void
    {
        // Exemplo de CPF matematicamente válido
        $cpfsValidos = [
            '52998224725',
            '529.982.247-25',
            '11144477735',
            '111.444.777-35'
        ];

        foreach ($cpfsValidos as $cpf) {
            $validator = Validator::make(
                ['cpf' => $cpf],
                ['cpf' => [new CpfRule()]]
            );

            $this->assertTrue($validator->passes(), "O CPF {$cpf} deveria ser aceito.");
        }
    }

    /**
     * Rejeita sequências repetidas.
     */
    public function test_rejeita_sequencias_de_digitos_repetidos(): void
    {
        $sequencias = [
            '000.000.000-00',
            '111.111.111-11',
            '222.222.222-22',
            '999.999.999-99',
        ];

        foreach ($sequencias as $cpf) {
            $validator = Validator::make(
                ['cpf' => $cpf],
                ['cpf' => [new CpfRule()]]
            );

            $this->assertFalse($validator->passes(), "A sequência {$cpf} deveria ser rejeitada.");
        }
    }

    /**
     * Rejeita CPFs com dígitos verificadores alterados.
     */
    public function test_rejeita_cpf_com_digito_verificador_errado(): void
    {
        $validator = Validator::make(
            ['cpf' => '529.982.247-99'], // DVs trocados de 25 para 99
            ['cpf' => [new CpfRule()]]
        );

        $this->assertFalse($validator->passes());
    }
}
`,
  },
  {
    id: 'commands',
    title: '7. Comandos Artisan Úteis',
    filePath: 'Terminal / CLI',
    description: 'Comandos do artisan para gerar a estrutura no seu projeto Laravel existente.',
    language: 'bash',
    badge: 'Artisan CLI',
    code: `# 1. Gerar a Regra de Validação personalizada
php artisan make:rule CpfRule

# 2. Gerar o Form Request para isolar a validação
php artisan make:request ValidaCpfRequest

# 3. Gerar o Controller
php artisan make:controller CpfController

# 4. Criar o arquivo de teste unitário
php artisan make:test CpfRuleTest --unit

# 5. Executar os testes
php artisan test --filter=CpfRuleTest
`,
  },
];
