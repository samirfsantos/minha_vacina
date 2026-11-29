# Teste manual do fluxo principal da API (a API precisa estar rodando: pnpm dev:api)
# Uso: powershell -ExecutionPolicy Bypass -File .\scripts\testar-api.ps1

$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3333'
$json = 'application/json'

function Corpo($dados) { return ($dados | ConvertTo-Json) }

Write-Host "`n1. Cadastro de usuario (e-mail novo a cada execucao)" -ForegroundColor Cyan
$email = "teste$(Get-Random)@Exemplo.com"
$auth = Invoke-RestMethod -Method Post -Uri "$base/auth/cadastro" -ContentType $json `
  -Body (Corpo @{ nome = 'Teste'; email = $email; senha = 'senha12345'; aceiteTermos = $true })
Write-Host "   OK - e-mail gravado como: $($auth.usuario.email) (deve estar em minusculas)"
$cabecalho = @{ Authorization = "Bearer $($auth.token)" }

Write-Host "`n2. Cadastro de crianca (nascida ha 5 meses)" -ForegroundColor Cyan
$nascimento = (Get-Date).AddMonths(-5).ToString('yyyy-MM-dd')
$crianca = Invoke-RestMethod -Method Post -Uri "$base/criancas" -Headers $cabecalho -ContentType $json `
  -Body (Corpo @{ nome = 'Maria'; dataNascimento = $nascimento; sexo = 'F' })
Write-Host "   OK - id: $($crianca.id) | idade: $($crianca.idade.meses) meses e $($crianca.idade.dias) dias"

Write-Host "`n3. Caderneta" -ForegroundColor Cyan
$caderneta = Invoke-RestMethod -Uri "$base/criancas/$($crianca.id)/caderneta" -Headers $cabecalho
$caderneta.doses | Select-Object vacina, dose, dataRecomendada, status | Format-Table -AutoSize
Write-Host "   Resumo:"
$caderneta.resumo | Format-List

Write-Host "4. Registro da aplicacao da BCG" -ForegroundColor Cyan
$bcg = $caderneta.doses | Where-Object { $_.vacina -eq 'BCG' }
$corpoAplicacao = Corpo @{ doseVacinaId = $bcg.doseVacinaId; dataAplicacao = $nascimento; lote = 'ABC123' }
Invoke-RestMethod -Method Post -Uri "$base/criancas/$($crianca.id)/aplicacoes" -Headers $cabecalho `
  -ContentType $json -Body $corpoAplicacao | Out-Null
$depois = Invoke-RestMethod -Uri "$base/criancas/$($crianca.id)/caderneta" -Headers $cabecalho
$statusBcg = ($depois.doses | Where-Object { $_.vacina -eq 'BCG' }).status
Write-Host "   Status da BCG agora: $statusBcg (esperado: APLICADA)"

Write-Host "`n5. Registro repetido da mesma dose (esperado: erro 409)" -ForegroundColor Cyan
try {
  Invoke-RestMethod -Method Post -Uri "$base/criancas/$($crianca.id)/aplicacoes" -Headers $cabecalho `
    -ContentType $json -Body $corpoAplicacao | Out-Null
  Write-Host "   FALHOU - o registro repetido foi aceito" -ForegroundColor Red
} catch {
  Write-Host "   OK - $($_.Exception.Response.StatusCode.value__): $($_.ErrorDetails.Message)"
}

Write-Host "`n6. Acesso sem token (esperado: erro 401)" -ForegroundColor Cyan
try {
  Invoke-RestMethod -Uri "$base/criancas" | Out-Null
  Write-Host "   FALHOU - a rota respondeu sem token" -ForegroundColor Red
} catch {
  Write-Host "   OK - $($_.Exception.Response.StatusCode.value__): $($_.ErrorDetails.Message)"
}

Write-Host "`nFim do teste.`n" -ForegroundColor Green
